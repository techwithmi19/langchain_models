<template>
	<tmo-price-type-wrapper
		:heading="$t('app.pricing.tmo.SUSPEND_FEE_ROAMING_RATES')"
		:items="chipsItems"
		:loading="chipsLoading"
		:selected-item-id="selectedEntity && selectedEntity.fakeId"
		:show-duplicate-action="showDuplicateAction"
		:show-delete-action="showDeleteAction"
		:show-reset-action="showResetAction"
		:create-entity-dialog-configuration="'formNewPricePlanRateAccessSuspend'"
		@entityCreated="onEntityCreated"
		@chipGroupChange="onChipGroupChange"
		@duplicate="onDuplicate"
		@delete="onDelete"
	>
		<template v-if="!dataLoading">
			<template v-if="selectedEntity">
				<entity-form
					v-if="selectedEntity"
					ref="entityForm"
					disable-controls
					details-fields-name="formChangeRequestSuspendFeeAndRoamingRates"
					:input-entity="selectedEntity"
					:action-override="actionOverride"
					:default-values-locked="false"
					:read-only-cols="2"
					:dynamic-disable-function="dynamicDisableFunction"
					:dynamic-disabled-config="dynamicDisableConfig"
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
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper';
import {
	MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE,
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_TYPE,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { v4 as uuid } from 'uuid';
import { cloneDeep } from 'lodash-es';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import {
	mergeBriefObjectsArrayToObjectsArray,
	transformToNormalizedRecord,
} from '@/utils/helpers/transform.helper';
import moment from 'moment';
import Formatters from '@/utils/Formatters';
import TmoLoader from '@/components/commons/tmo/TmoLoader';
import EntityForm from '@/components/commons/EntityForm';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import store from '@/store/store';
import { compareStrings } from '@/utils/helpers/compare.helper';

export default {
	name: 'SuspendFeeAndRoamingRatesModifyModeComponent',
	components: { TmoPriceTypeWrapper, TmoLoader, EntityForm },
	computed: {
		...mapGetters('pricing', [
			'getPricePlanSelectedItem',
			'getPricePlanActiveItemId',
			'getRbmBillingAccountNum',
			'getSuspendFeeId',
			'getPricePlanItems',
		]),
		...mapGetters('changeRequest', [
			'getChangeSetPayloadByActionAndId',
			'getChangeSetPayloadByAction',
			'getCurrentPartner',
			'getChangeRequest',
		]),
		selectedEntity() {
			return this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.SUSPEND_FEE);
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
		actionOverride() {
			const selectedEntityStatus = this.selectedEntity?.status?.toUpperCase();
			return selectedEntityStatus && MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE[selectedEntityStatus];
		},
		dynamicDisableConfig() {
			return {
				validFrom: () => false,
			};
		},
	},
	data() {
		return {
			chipsItems: [],
			chipsLoading: false,
			dataLoading: false,
		};
	},
	watch: {
		selectedEntity(selectedEntity) {
			if (selectedEntity == null) {
				return;
			}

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
		this.$store.dispatch('pricing/removePricePlanItemsData', PRICE_PLAN_TYPE.SUSPEND_FEE);
	},
	methods: {
		async initPricePlanConfiguration() {
			try {
				const [partnerRates, changeSet] = await Promise.all([
					this.fetchTimeline(),
					this.getSuspendFeeFromChangeSet(),
				]);
				this.setConfiguration(partnerRates, changeSet);
			} catch (e) {
				EventBus.$emit('global-error', e);
			}
		},
		async onEntityCreated(entity) {
			try {
				const id = await generateUniqueId();
				const newChipsItem = {
					heading: moment(entity.validFrom).format(Formatters.DATE_FORMAT),
					id,
					statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
				};
				entity.category = { id: 'Dormancy Charge', name: 'Dormancy Charge' };
				entity.codeTaxCategory = { id: '10039', name: '8|9  -  NO TAX|NO TAX' };
				this.dispatchAddItemData(entity, id, PRICE_PLAN_STATUSES.NEW);
				this.dispatchAddSelectedItemId(id);

				this.setChipsItems([newChipsItem]);
			} catch (e) {
				EventBus.$emit('global-error', e);
			}
		},
		async onDuplicate(entity) {
			const id = await generateUniqueId();

			const newChipsItem = {
				heading: moment(entity.validFrom).format(Formatters.DATE_FORMAT),
				id,
				statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
			};

			const selectedEntity = { ...cloneDeep(this.selectedEntity) };
			selectedEntity.validFrom = moment(entity.validFrom).format(Formatters.DATE_FORMAT);
			this.dispatchAddItemData({ ...selectedEntity }, id, PRICE_PLAN_STATUSES.NEW);
			this.dispatchAddSelectedItemId(id);

			this.setChipsItems([newChipsItem]);
		},
		async updateRateData(entity) {
			// if data already has been fetched => return
			if (entity.isDataFetched !== false) {
				return;
			}
			const suspendFee = await this.fetchSuspendFee(entity);
			const updatedEntity = { ...entity, ...suspendFee, isDataFetched: true };
			this.dispatchUpdateSuspendFeeItemData({
				...updatedEntity,
				fakeId: updatedEntity.fakeId,
				validFrom: entity.validFrom,
			});
		},
		async getSuspendFeeFromChangeSet() {
			const upsertSuspendFee = this.getChangeSetPayloadByActionAndId(
				this.getSuspendFeeId,
				WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES
			);

			const upsertRatesFromChangeSet = cloneDeep(upsertSuspendFee?.suspendFee) ?? [];

			return [...upsertRatesFromChangeSet];
		},
		async fetchTimeline() {
			try {
				this.chipsLoading = true;

				const { data: timelineData } = await RepositoryFactory.get(
					'repoPricePlanList'
				).getSuspendFeeTimeline(this.getCurrentPartner.id, this.getRbmBillingAccountNum);

				return timelineData?.timelineList;
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				this.chipsLoading = false;
			}
		},
		getPreparedTimeline(timeline) {
			// Need to add statuses, fakeId and convert type -> pricingType
			const sortedRates = timeline.sort((a, b) =>
				compareStrings(
					moment(a.validFrom).format(Formatters.DATE_FORMAT),
					moment(b.validFrom).format(Formatters.DATE_FORMAT)
				)
			);

			const today = moment().format(Formatters.DATE_FORMAT);

			return sortedRates.map((rate, index, rates) => {
				const currentValidFromMomentDate = moment(rate.validFrom).format(Formatters.DATE_FORMAT);
				const currentValidToMomentDate = moment(rate.validTo).format(Formatters.DATE_FORMAT);
				const nextValidFromMomentDate =
					rates[index + 1] && moment(rates[index + 1].validFrom).format(Formatters.DATE_FORMAT);

				const currentIsBefore = moment(currentValidFromMomentDate).isBefore(today);
				const currentToDateIsBefore = moment(currentValidToMomentDate).isBefore(today);
				const nextIsBefore =
					nextValidFromMomentDate && moment(nextValidFromMomentDate).isBefore(today);

				let status;

				if (currentIsBefore && currentToDateIsBefore) {
					status = PRICE_PLAN_STATUSES.EXPIRED;
				} else if (currentValidFromMomentDate === today || (currentIsBefore && !nextIsBefore)) {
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
		async fetchSuspendFee(entity) {
			this.dataLoading = true;
			try {
				const { data: suspendFee } = await RepositoryFactory.get(
					'repoSuspendFee'
				).getSuspendFeeRate(this.getCurrentPartner.id, entity.validFrom);

				if (suspendFee?.[0]) {
					return suspendFee?.[0];
				}
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				this.dataLoading = false;
			}
		},
		handleInputEntity(entity) {
			this.dispatchUpdateSuspendFeeItemData({ ...entity, fakeId: this.selectedEntity.fakeId });
		},
		handleUpdateSuspendFeeAndRoamingRates(isPostChangeRequest = true) {
			const changeRequestPayload = this.getChangeSetPayloadByAction(
				WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES
			);
			const allItems = Object.values(this.getPricePlanItems(PRICE_PLAN_TYPE.SUSPEND_FEE));
			const modifiedItems = allItems?.filter((rate) => rate.status === PRICE_PLAN_STATUSES.NEW);

			if (changeRequestPayload?.id) {
				if (modifiedItems.length) {
					this.$store
						.dispatch('changeRequest/updateChangeSetAction', {
							action: WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES,
							payload: {
								...changeRequestPayload,
								suspendFee: modifiedItems,
							},
						})
						.then(() => {
							isPostChangeRequest && this.handlePostChangeRequest();
						});
				} else {
					this.$store
						.dispatch('changeRequest/deleteChangeSetAction', {
							action: WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES,
							id: changeRequestPayload.id,
						})
						.then(() => {
							isPostChangeRequest && this.handlePostChangeRequest();
						});
				}
			} else {
				if (modifiedItems?.length) {
					generateUniqueId().then((id) => {
						this.$store
							.dispatch('changeRequest/addToChangeSet', {
								action: WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES,
								payload: {
									id,
									suspendFee: modifiedItems,
								},
							})
							.then(() => {
								isPostChangeRequest && this.handlePostChangeRequest();
							});
					});
				}
			}
		},
		handlePostChangeRequest() {
			this.$store.dispatch('changeRequest/postChangeRequest', {
				id: this.getChangeRequest.id,
				entity: this.getChangeRequest,
			});
		},
		dynamicDisableFunction() {
			return this.selectedEntity.status === PRICE_PLAN_STATUSES.DELETED;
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

			this.dispatchUpdateSuspendFeeItemsData(transformToNormalizedRecord(allRates, 'fakeId'));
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
		setChipsItems(newItems) {
			this.chipsItems = [...this.chipsItems, ...newItems];
		},
		onChipGroupChange(selectedId) {
			this.dispatchAddSelectedItemId(selectedId);
		},
		onDelete() {
			if (this.selectedEntity.status === PRICE_PLAN_STATUSES.NEW) {
				const selectedEntityId = this.selectedEntity.fakeId;

				this.dispatchAddSelectedItemId(this.getPricePlanActiveItemId(PRICE_PLAN_TYPE.SUSPEND_FEE));
				store.dispatch('pricing/removePricePlanItemData', {
					type: PRICE_PLAN_TYPE.SUSPEND_FEE,
					id: selectedEntityId,
				});

				const oldChips = cloneDeep(this.chipsItems);
				this.chipsItems = oldChips.filter((chip) => chip.id !== selectedEntityId);
			} else {
				// for 'future'
				const statusPayload = {
					id: this.selectedEntity.fakeId,
					status: PRICE_PLAN_STATUSES.DELETED,
				};
				this.dispatchUpdateItemStatus(statusPayload);
			}
		},
		dispatchAddSelectedItemId(id) {
			store.dispatch('pricing/addPricePlanSelectedItemId', {
				type: PRICE_PLAN_TYPE.SUSPEND_FEE,
				id,
			});
		},
		dispatchAddItemData(entity, id, status) {
			store.dispatch('pricing/addPricePlanItemData', {
				type: PRICE_PLAN_TYPE.SUSPEND_FEE,
				payload: {
					...entity,
					id,
					fakeId: id,
					status,
				},
			});
		},
		dispatchUpdateSuspendFeeItemsData(items) {
			store.dispatch('pricing/updatePricePlanItemsData', {
				type: PRICE_PLAN_TYPE.SUSPEND_FEE,
				payload: items,
			});
		},
		dispatchUpdateSuspendFeeItemData(item) {
			store.dispatch('pricing/updatePricePlanItemData', {
				type: PRICE_PLAN_TYPE.SUSPEND_FEE,
				payload: item,
			});
		},
		dispatchUpdateItemStatus(statusPayload) {
			store.dispatch('pricing/updatePricePlanItemStatus', {
				type: PRICE_PLAN_TYPE.SUSPEND_FEE,
				payload: statusPayload,
			});
		},
	},
};
</script>

<style scoped></style>
