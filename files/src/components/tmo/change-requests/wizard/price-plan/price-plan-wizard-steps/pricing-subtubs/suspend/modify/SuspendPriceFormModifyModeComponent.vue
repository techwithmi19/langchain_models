<template>
	<tmo-price-type-wrapper
		create-entity-dialog-configuration="formNewPricePlanRateAccessSuspend"
		:heading="$t('app.pricing.tmo.SUSPEND')"
		:items="chipsItems"
		:loading="chipsLoading"
		:selected-item-id="selectedEntity && selectedEntity.fakeId"
		:show-duplicate-action="showDuplicateAction"
		:tab-restriction="TAB_RESTRICTION_SUSPEND"
		:show-delete-action="showDeleteAction"
		:show-reset-action="showResetAction"
		@entityCreated="onEntityCreated"
		@chipGroupChange="onChipGroupChange"
		@duplicate="onDuplicate"
		@delete="onDelete"
		@reset="onReset"
	>
		<template v-if="!dataLoading">
			<template v-if="selectedEntity">
				<entity-form
					v-if="selectedEntity"
					ref="entityForm"
					:details-fields-name="detailsFieldsName"
					:input-entity="selectedEntity"
					:action-override="actionOverride"
					:tab-restriction="TAB_RESTRICTION_SUSPEND"
					disable-controls
					:dynamic-disable-function="dynamicDisableFunction"
					:dynamic-disabled-config="dynamicDisabledConfig"
					@input="handleInputEntity"
				/>
			</template>

			<div v-else class="pa-3 text-center blue-grey--text text--darken-1">
				{{ $t('app.label.NO_DATA') }}
			</div>
		</template>

		<template v-else>
			<tmo-loader :loading="dataLoading" />
		</template>
	</tmo-price-type-wrapper>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import { cloneDeep, isEmpty } from 'lodash-es';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper';
import {
	MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE,
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_TYPE,
	PRICE_PLAN_TYPE_MAPPING_TO_API,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { mapGetters } from 'vuex';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import Formatters from '@/utils/Formatters';
import { EventBus } from '@/plugins/event-bus';
import {
	mergeBriefObjectsArrayToObjectsArray,
	transformToNormalizedRecord,
} from '@/utils/helpers/transform.helper';
import { compareStrings } from '@/utils/helpers/compare.helper';
import moment from 'moment';
import store from '@/store/store';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { v4 as uuid } from 'uuid';
import TmoLoader from '@/components/commons/tmo/TmoLoader';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

const CODE_TAX_CATEGORY_DEFAULT_VALUE = { id: '10039', name: '8|9  -  NO TAX|NO TAX' };
const CATEGORY_DEFAULT_VALUE = { id: 'Dormancy Charge', name: 'Dormancy Charge' };

export default {
	name: 'SuspendPriceFormModifyModeComponent',
	components: {
		EntityForm,
		TmoPriceTypeWrapper,
		TmoLoader,
	},
	props: {
		inputEntity: {
			type: Object,
		},
		detailsFieldsName: {
			type: String,
		},
		pricePlanId: {
			type: String,
		},
	},
	data() {
		return {
			payload: null,
			chipsItems: [],
			chipsLoading: false,
			TAB_RESTRICTION_SUSPEND: TAB_RESTRICTION_KEYS.SUSPEND,
			dataLoading: false,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeSetPayloadByActionAndId',
			'getChangeSetPayloadByAction',
			'getCurrentPartner',
		]),
		...mapGetters('pricing', [
			'getPricePlanSelectedItem',
			'getPricePlanActiveItemId',
			'getRatingAccountNum',
			'getRatingAccountTariffID',
		]),
		...mapGetters('pricePlans', ['getPenaltyFee']),
		dynamicDisabledConfig() {
			return {
				validFrom: () => false,
			};
		},
		actionOverride() {
			const selectedEntityStatus = this.selectedEntity?.status?.toUpperCase();

			return selectedEntityStatus && MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE[selectedEntityStatus];
		},
		selectedEntity() {
			return this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.SUSPEND);
		},
		showActions() {
			return !this.chipsLoading && !this.dataLoading && this.selectedEntity?.fakeId;
		},
		showDuplicateAction() {
			return this.showActions && this.selectedEntity?.status !== PRICE_PLAN_STATUSES.DELETED;
		},
		showDeleteAction() {
			const status = this.selectedEntity?.status;
			// return status === PRICE_PLAN_STATUSES.NEW || status === PRICE_PLAN_STATUSES.FUTURE;
			// TODO: delete FUTURE will be part of CD3.2.
			return this.showActions && PRICE_PLAN_STATUSES.NEW === status;
		},
		showResetAction() {
			return this.showActions && this.selectedEntity?.status === PRICE_PLAN_STATUSES.DELETED;
		},
		computedDeletedSuspendPricePlanById() {
			return this.getChangeSetPayloadByActionAndId(
				this.pricePlanId,
				WIZARD_ACTIONS.DELETE_PRICE_PLAN_SUSPEND_RATE
			);
		},
	},
	watch: {
		selectedEntity(selectedEntity) {
			this.chipsItems = this.chipsItems.map((chip) => {
				if (chip.id === selectedEntity.fakeId) {
					return {
						...chip,
						heading: selectedEntity.validFrom,
						statuses: [{ value: selectedEntity.status, text: selectedEntity.status }],
					};
				}

				return { ...chip };
			});

			this.updateRateData(selectedEntity);
		},
	},
	created() {
		this.initPricePlanConfiguration();
	},
	beforeDestroy() {
		this.$store.dispatch('pricing/removePricePlanItemsData', PRICE_PLAN_TYPE.SUSPEND);
	},
	methods: {
		async fetchTimeline() {
			try {
				this.chipsLoading = true;

				const { data: timelineData } = await RepositoryFactory.get(
					'repoPricePlanList'
				).getPricePlanTimeline(
					this.getCurrentPartner.id,
					this.getRatingAccountNum,
					this.getRatingAccountTariffID,
					PRICE_PLAN_TYPE_MAPPING_TO_API.SUSPEND,
					false,
					this.getPenaltyFee
				);

				return timelineData.timelineList;
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				this.chipsLoading = false;
			}
		},
		async updateRateData(entity) {
			// if data already has been fetched => return
			if (entity.isDataFetched !== false) {
				return;
			}

			const rate = await this.fetchRateDataFromPartner(entity);

			const updatedEntity = { ...entity, ...rate, isDataFetched: true };
			this.dispatchUpdateItemData({
				...updatedEntity,
				fakeId: updatedEntity.fakeId,
				validFrom: entity.validFrom,
			});
		},
		async fetchRateDataFromPartner(entity) {
			try {
				this.dataLoading = true;

				const { data: rate } = await RepositoryFactory.get('repoPricePlanList').getPricePlanRates(
					'Suspend',
					this.pricePlanId,
					entity.validFrom,
					this.getPenaltyFee
				);

				return rate[0];
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				this.dataLoading = false;
			}
		},
		async initPricePlanConfiguration() {
			try {
				const [partnerRates, changeSetRates] = await Promise.all([
					this.fetchTimeline(),
					this.getPricePlanFromChangeSet(),
				]);

				this.setConfiguration(partnerRates, changeSetRates);
			} catch (e) {
				EventBus.$emit('global-error', e);
			}
		},
		getPreparedTimeline(timeline) {
			// Need to add statuses, fakeId
			const sortedRates = timeline.sort((a, b) =>
				compareStrings(
					moment(a.validFrom).format(Formatters.DATE_FORMAT),
					moment(b.validFrom).format(Formatters.DATE_FORMAT)
				)
			);

			const today = moment().format(Formatters.DATE_FORMAT);

			return sortedRates.map((rate, index, rates) => {
				const currentValidFromMomentDate = moment(rate.validFrom).format(Formatters.DATE_FORMAT);
				const nextValidFromMomentDate =
					rates[index + 1] && moment(rates[index + 1].validFrom).format(Formatters.DATE_FORMAT);

				const currentIsBefore = moment(currentValidFromMomentDate).isSameOrBefore(today);
				const nextIsBefore =
					nextValidFromMomentDate && moment(nextValidFromMomentDate).isBefore(today);

				let status;

				if (currentIsBefore && nextIsBefore) {
					status = PRICE_PLAN_STATUSES.EXPIRED;
				} else if (currentIsBefore && !nextIsBefore) {
					status = PRICE_PLAN_STATUSES.ACTIVE;
				} else {
					status = PRICE_PLAN_STATUSES.FUTURE;
				}

				return {
					...rate,
					status,
					fakeId: uuid(),
					isDataFetched: false,
				};
			});
		},
		setConfiguration(partnerRates, changeSetRates) {
			const preparedTimeline = partnerRates ? this.getPreparedTimeline(partnerRates) : [];
			const changeSetRatesWithStatuses = changeSetRates.map((rate) => {
				return rate.status
					? { ...rate, fakeId: rate.id }
					: { ...rate, fakeId: rate.id, status: PRICE_PLAN_STATUSES.NEW };
			});

			const allRates = mergeBriefObjectsArrayToObjectsArray(
				changeSetRatesWithStatuses,
				preparedTimeline,
				'validFrom'
			);

			const activeRateId =
				allRates.filter((rate) => rate.status === PRICE_PLAN_STATUSES.ACTIVE)[0]?.fakeId ??
				allRates[0]?.fakeId;

			this.dispatchUpdateItemsData(transformToNormalizedRecord(allRates, 'fakeId'));
			this.dispatchAddSelectedItemId(activeRateId);

			const chips = allRates.map((rate) => {
				return {
					id: rate.fakeId,
					heading: rate.validFrom,
					statuses: [{ value: rate.status, text: rate.status }],
				};
			});

			this.setChipsItems(chips);
		},
		async getPricePlanFromChangeSet() {
			const upsertPricePlan = this.getChangeSetPayloadByActionAndId(
				this.pricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_SUSPEND_RATE
			);

			const deletedPricePlan = this.getChangeSetPayloadByActionAndId(
				this.pricePlanId,
				WIZARD_ACTIONS.DELETE_PRICE_PLAN_SUSPEND_RATE
			);

			const deletedRatesFromChangeSet =
				deletedPricePlan?.suspend?.map((rate) => {
					const id = rate.rateId ?? uuid();
					return { fakeId: id, id, status: PRICE_PLAN_STATUSES.DELETED, validFrom: rate.validFrom };
				}) ?? [];
			const upsertRatesFromChangeSet = cloneDeep(upsertPricePlan?.suspend) ?? [];

			return [...upsertRatesFromChangeSet, ...deletedRatesFromChangeSet];
		},
		setChipsItems(newItems) {
			this.chipsItems = [...this.chipsItems, ...newItems];
		},
		async onEntityCreated(entity) {
			try {
				const id = await generateUniqueId();

				const newChipsItem = {
					heading: moment(entity.validFrom).format(Formatters.DATE_FORMAT),
					id,
					statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
				};

				const newEntity = {
					...entity,
					codeTaxCategory: { ...CODE_TAX_CATEGORY_DEFAULT_VALUE },
					category: { ...CATEGORY_DEFAULT_VALUE },
				};

				this.dispatchAddItemData(newEntity, id, PRICE_PLAN_STATUSES.NEW);
				this.dispatchAddSelectedItemId(id);

				this.setChipsItems([newChipsItem]);
			} catch (e) {
				EventBus.$emit('global-error', e);
			}
		},
		async onDuplicate(entity) {
			const id = await generateUniqueId();

			const newChipsItem = {
				heading: entity.validFrom,
				id,
				statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
			};

			const selectedEntity = { ...cloneDeep(this.selectedEntity) };
			this.dispatchAddItemData(
				{ ...selectedEntity, validFrom: entity.validFrom },
				id,
				PRICE_PLAN_STATUSES.NEW
			);
			this.dispatchAddSelectedItemId(id);

			this.setChipsItems([newChipsItem]);
		},
		onDelete() {
			if (this.selectedEntity.status === PRICE_PLAN_STATUSES.NEW) {
				const selectedEntityId = this.selectedEntity.fakeId;

				this.dispatchAddSelectedItemId(this.getPricePlanActiveItemId(PRICE_PLAN_TYPE.SUSPEND));
				store.dispatch('pricing/removePricePlanItemData', {
					type: PRICE_PLAN_TYPE.SUSPEND,
					id: selectedEntityId,
				});

				const oldChips = cloneDeep(this.chipsItems);
				this.chipsItems = oldChips.filter((chip) => chip.id !== selectedEntityId);
				const newChipsExist = this.chipsItems?.filter(
					(item) => item?.statuses?.[0]?.text === PRICE_PLAN_STATUSES.NEW
				).length;
				if (!newChipsExist) {
					this.$store.dispatch('changeRequest/deleteChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN_SUSPEND_RATE,
						id: this.pricePlanId,
					});
				}
			} else {
				// for 'future'
				const statusPayload = {
					id: this.selectedEntity.fakeId,
					status: PRICE_PLAN_STATUSES.DELETED,
				};
				this.dispatchUpdateItemStatus(statusPayload);
			}
		},
		onReset() {
			const statusPayload = { id: this.selectedEntity.fakeId, status: PRICE_PLAN_STATUSES.FUTURE };
			this.dispatchUpdateItemStatus(statusPayload);

			if (!this.computedDeletedSuspendPricePlanById.suspend) {
				return;
			}

			const restDeletedItemsInChangeSet = this.computedDeletedSuspendPricePlanById.suspend.filter(
				(item) => item.rateId !== this.selectedEntity.id
			);

			if (isEmpty(restDeletedItemsInChangeSet)) {
				this.$store.dispatch('changeRequest/deleteChangeSetAction', {
					action: WIZARD_ACTIONS.DELETE_PRICE_PLAN_SUSPEND_RATE,
					id: this.computedDeletedSuspendPricePlanById.id,
				});
			} else {
				this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.DELETE_PRICE_PLAN_SUSPEND_RATE,
					payload: [...restDeletedItemsInChangeSet],
				});
			}
		},
		handleInputEntity(entity) {
			this.dispatchUpdateItemData({ ...entity, fakeId: this.selectedEntity.fakeId });
		},
		dynamicDisableFunction() {
			return this.selectedEntity.status === PRICE_PLAN_STATUSES.DELETED;
		},
		onChipGroupChange(selectedId) {
			this.dispatchAddSelectedItemId(selectedId);
		},
		dispatchUpdateItemStatus(statusPayload) {
			store.dispatch('pricing/updatePricePlanItemStatus', {
				type: PRICE_PLAN_TYPE.SUSPEND,
				payload: statusPayload,
			});
		},
		dispatchUpdateItemData(item) {
			store.dispatch('pricing/updatePricePlanItemData', {
				type: PRICE_PLAN_TYPE.SUSPEND,
				payload: item,
			});
		},
		dispatchAddSelectedItemId(id) {
			store.dispatch('pricing/addPricePlanSelectedItemId', { type: PRICE_PLAN_TYPE.SUSPEND, id });
		},
		dispatchAddItemData(entity, id, status) {
			store.dispatch('pricing/addPricePlanItemData', {
				type: PRICE_PLAN_TYPE.SUSPEND,
				payload: {
					...entity,
					id,
					fakeId: id,
					status,
				},
			});
		},
		dispatchUpdateItemsData(items) {
			store.dispatch('pricing/updatePricePlanItemsData', {
				type: PRICE_PLAN_TYPE.SUSPEND,
				payload: items,
			});
		},
	},
};
</script>

<style scoped></style>
