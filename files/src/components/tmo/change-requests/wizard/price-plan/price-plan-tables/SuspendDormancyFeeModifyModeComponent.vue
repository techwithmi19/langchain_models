<template>
	<tmo-price-type-wrapper
		:heading="$t('app.tab.tmo.SUSPEND_DORMANCY_FEE')"
		:items="chipsItems"
		:loading="chipsLoading"
		:selected-item-id="selectedEntity && selectedEntity.fakeId"
		:show-duplicate-action="showDuplicateAction"
		:show-delete-action="showDeleteAction"
		:show-reset-action="showResetAction"
		:tab-restriction="TAB_RESTRICTION_SUSPEND_DORMANCY"
		:create-entity-dialog-configuration="'formNewPricePlanRateAccessSuspend'"
		@entityCreated="onEntityCreated"
		@chipGroupChange="onChipGroupChange"
		@duplicate="onDuplicate"
		@delete="onDelete"
	>
		<template v-if="!dataLoading">
			<template v-if="selectedEntity">
				<entity-banner
					class="mb-2"
					banner-width="100%"
					:icon="globalIcons.label.information"
					:icon-color="'#0068ff'"
					:banner-color="'#d6edff'"
					:banner-text="$t('app.label.tmo.FEE_TYPE_BANNER')"
				/>
				<div class="pt-5">
					<div class="tmo-typography-15px-medium">
						{{ $t('app.label.tmo.FEE_TYPE') }}
					</div>
					<entity-form-field
						filled
						rounded
						dense
						style="flex: 0 0 33.3%"
						input-class="tmo-generic-price-component__radio"
						:value="feeType"
						:disabled="chipsItems?.length !== 1"
						:form-field="feeTypeField"
						@change="changeFeeType($event)"
					/>
				</div>
				<div class="pt-5 pb-5">
					<div class="tmo-typography-15px-medium">
						{{
							feeType === 'suspend'
								? $t('app.tab.tmo.SUSPEND_FEE_PARTNER_LEVEL')
								: $t('app.tab.tmo.DORMANCY_FEE_PARTNER_LEVEL')
						}}
					</div>
					<entity-form-field
						v-if="feeType === 'suspend'"
						filled
						rounded
						dense
						style="flex: 0 0 33.3%"
						input-class="tmo-generic-price-component__radio"
						:value="feeTypeLevel"
						:disabled="chipsItems?.length !== 1"
						:form-field="feeTypeLevelField"
						@change="changeFeeTypeLevel($event)"
					/>
				</div>
				<entity-banner
					v-if="feeType === 'suspend'"
					class="mb-2"
					banner-width="100%"
					:icon="globalIcons.label.information"
					:icon-color="'#0068ff'"
					:banner-color="'#d6edff'"
					:banner-text="
						feeTypeLevel === 'partner'
							? $t('app.label.tmo.FEE_TYPE_PARTNER_BANNER')
							: $t('app.label.tmo.FEE_TYPE_PLAN_BANNER')
					"
				/>
				<entity-form
					v-if="
						selectedEntity &&
						(feeType === 'dormancy' || (feeType === 'suspend' && feeTypeLevel === 'partner'))
					"
					ref="entityForm"
					disable-controls
					details-fields-name="formChangeRequestSuspendDormancyFeeConfiguration"
					:input-entity="selectedEntity"
					:action-override="actionOverride"
					:tab-restriction="TAB_RESTRICTION_SUSPEND_DORMANCY"
					:default-values-locked="false"
					:read-only-cols="2"
					:dynamic-disable-function="dynamicDisableFunction"
					:dynamic-disabled-config="dynamicDisableConfig"
					:dynamic-hide-and-nullify-config="hideConfig"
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

<script lang="ts">
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import {
	MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE,
	PRICE_PLAN_STATUSES,
	PRICE_PLAN_TYPE,
	SUSPEND_DORMANCY_FEE,
	SUSPEND_THRESHOLD_TYPE,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { v4 as uuid } from 'uuid';
import { cloneDeep, isEmpty } from 'lodash-es';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import {
	mergeBriefObjectsArrayToObjectsArray,
	transformToNormalizedRecord,
} from '@/utils/helpers/transform.helper';
import moment from 'moment';
import Formatters from '@/utils/Formatters';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import EntityForm from '@/components/commons/EntityForm.vue';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import store from '@/store/store';
import { compareStrings } from '@/utils/helpers/compare.helper';
import EntityFormField from '@/components/commons/EntityFormField.vue';
import { Component, Vue, Watch } from 'vue-property-decorator';
import { namespace } from 'vuex-class';
import EntityBanner from '@/components/commons/EntityBanner.vue';
import { TimelineChip } from '@/models/TimelineChip.model';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';

import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

const changeRequest = namespace('changeRequest');
const pricing = namespace('pricing');

@Component({
	components: {
		EntityForm,
		EntityFormField,
		EntityBanner,
		TmoPriceTypeWrapper,
		TmoLoader,
	},
})
export default class SuspendDormancyFeeModifyModeComponent extends Vue {
	@changeRequest.Getter
	public getChangeRequest!: any;
	@changeRequest.Getter
	public getCurrentPartner!: any;
	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: any;
	@changeRequest.Getter
	public getChangeSetPayloadByAction!: any;

	@pricing.Getter
	public getPricePlanSelectedItem!: any;
	@pricing.Getter
	public getPricePlanActiveItemId!: any;
	@pricing.Getter
	public getRbmBillingAccountNum!: any;
	@pricing.Getter
	public getPricePlanItems!: any;

	public feeTypeField = null;
	public feeTypeLevelField = null;
	public TAB_RESTRICTION_SUSPEND_DORMANCY: string = TAB_RESTRICTION_KEYS.SUSPEND_DORMANCY_FEE;
	public isSuspend = false;

	get selectedEntity() {
		return this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.SUSPEND_DORMANCY_FEE);
	}
	get showActions() {
		return !this.chipsLoading && !this.dataLoading && this.selectedEntity?.fakeId;
	}

	get showDuplicateAction() {
		return this.showActions && this.selectedEntity?.status !== PRICE_PLAN_STATUSES.DELETED;
	}

	get showDeleteAction() {
		const status = this.selectedEntity?.status;
		return this.showActions && PRICE_PLAN_STATUSES.NEW === status;
	}

	get showResetAction() {
		return this.showActions && this.selectedEntity?.status === PRICE_PLAN_STATUSES.DELETED;
	}

	get actionOverride() {
		const selectedEntityStatus = this.selectedEntity?.status?.toUpperCase();
		return selectedEntityStatus && MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE[selectedEntityStatus];
	}

	get dynamicDisableConfig() {
		return {
			validFrom: () => false,
		};
	}

	get hideConfig() {
		return {
			pricing: () => this.feeType === PRICE_PLAN_TYPE.DORMANCY,
			suspendThresholdDays: () =>
				this.feeType === PRICE_PLAN_TYPE.DORMANCY &&
				this.selectedEntity?.pricing?.name === SUSPEND_THRESHOLD_TYPE.SUSPEND_DAYS,
		};
	}
	public chipsItems: Array<TimelineChip> = [];
	public chipsLoading = false;
	public dataLoading = false;
	public feeType = null;
	public feeTypeLevel = null;

	@Watch('selectedEntity')
	selectedEntityHandler(selectedEntity) {
		if (selectedEntity == null) {
			return;
		}

		if (selectedEntity?.feeType) this.feeType = selectedEntity.feeType;

		if (selectedEntity?.feeTypeLevel) this.feeTypeLevel = selectedEntity.feeTypeLevel;

		if (selectedEntity?.feeType === PRICE_PLAN_TYPE.DORMANCY) this.feeTypeLevel = null;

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
	}

	created() {
		const fields = ConfigurationFactory.get('formFeeTypeConfiguration', 'ui');
		this.feeTypeField = fields.formRows[0].formRowCols[0].formFields[0];
		this.feeTypeLevelField = fields.formRows[0].formRowCols[0].formFields[1];
		this.initPricePlanConfiguration();
	}
	beforeDestroy() {
		this.$store.dispatch('pricing/removePricePlanItemsData', PRICE_PLAN_TYPE.SUSPEND_DORMANCY_FEE);
	}

	async initPricePlanConfiguration() {
		try {
			const [partnerRates, changeSet] = await Promise.all([
				this.fetchTimeline(),
				this.getSuspendDormancyFeeFromChangeSet(),
			]);
			this.setConfiguration(partnerRates, changeSet);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}
	async onEntityCreated(entity) {
		try {
			const id = await generateUniqueId();
			const newChipsItem = {
				heading: moment(entity.validFrom).format(Formatters.DATE_FORMAT),
				id,
				statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
			};
			entity.category = SUSPEND_DORMANCY_FEE.CATEGORY;
			entity.codeTaxCategory = SUSPEND_DORMANCY_FEE.CODE_TAX_CATEGORY;
			entity.feeType = this.feeType;
			entity.feeTypeLevel = this.feeTypeLevel;
			this.dispatchAddItemData(entity, id, PRICE_PLAN_STATUSES.NEW);
			this.dispatchAddSelectedItemId(id);

			this.setChipsItems([newChipsItem]);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}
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
	}
	async updateRateData(entity) {
		// if data already has been fetched => return
		if (entity.isDataFetched !== false) {
			return;
		}
		const suspendDormancyFee = await this.fetchSuspendDormancyFee(entity);
		const updatedEntity = { ...entity, ...suspendDormancyFee, isDataFetched: true };
		this.dispatchUpdateSuspendDormancyFeeItemData({
			...updatedEntity,
			fakeId: updatedEntity.fakeId,
			validFrom: entity.validFrom,
		});
	}
	async getSuspendDormancyFeeFromChangeSet() {
		const suspendDormancyFeeId = this.getChangeSetPayloadByAction(
			WIZARD_ACTIONS.UPSERT_SUSPEND_DORMANCY_FEE
		)?.id;
		const upsertSuspendDormancyFee = this.getChangeSetPayloadByActionAndId(
			suspendDormancyFeeId,
			WIZARD_ACTIONS.UPSERT_SUSPEND_DORMANCY_FEE
		);

		const upsertRatesFromChangeSet =
			cloneDeep(
				upsertSuspendDormancyFee?.suspendDormancyFee?.map((el) => {
					return { ...el, id: el.id || suspendDormancyFeeId };
				})
			) ?? [];

		return [...upsertRatesFromChangeSet];
	}
	async fetchTimeline() {
		try {
			this.chipsLoading = true;
			const { data: timelineDataSuspend } = await RepositoryFactory.get(
				'repoPricePlanList'
			).getSuspendFeeTimeline(this.getCurrentPartner.id, this.getRbmBillingAccountNum);

			if (isEmpty(timelineDataSuspend?.timelineList)) {
				const { data: timelineDataDormancy } = await RepositoryFactory.get(
					'repoPricePlanList'
				).getDormancyFeeTimeline(this.getCurrentPartner.id, this.getRbmBillingAccountNum);
				this.isSuspend = false;
				return timelineDataDormancy?.timelineList;
			} else {
				this.isSuspend = true;
				return timelineDataSuspend?.timelineList;
			}
		} catch (e) {
			EventBus.$emit('global-error', e);
		} finally {
			this.chipsLoading = false;
		}
	}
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
	}
	async fetchSuspendDormancyFee(entity) {
		this.dataLoading = true;
		try {
			if (this.isSuspend) {
				const { data: suspendFee } = await RepositoryFactory.get(
					'repoSuspendFee'
				).getSuspendFeeRate(this.getCurrentPartner.id, entity.validFrom);
				if (suspendFee?.[0]) {
					return suspendFee?.[0];
				}
			} else {
				const { data: dormancyFee } = await RepositoryFactory.get(
					'repoPricePlanList'
				).getDormancyFeeRates(this.getCurrentPartner.id, entity.validFrom);
				if (dormancyFee?.[0]) {
					return dormancyFee?.[0];
				}
			}
		} catch (e) {
			EventBus.$emit('global-error', e);
		} finally {
			this.dataLoading = false;
		}
	}
	handleInputEntity(entity) {
		this.dispatchUpdateSuspendDormancyFeeItemData({
			...entity,
			fakeId: this.selectedEntity.fakeId,
		});
	}
	handleUpdateSuspendDormancyFee(isPostChangeRequest = true) {
		const changeRequestPayload = this.getChangeSetPayloadByAction(
			WIZARD_ACTIONS.UPSERT_SUSPEND_DORMANCY_FEE
		);
		const allItems = Object.values(this.getPricePlanItems(PRICE_PLAN_TYPE.SUSPEND_DORMANCY_FEE));
		const modifiedItems = allItems?.filter((rate) => rate.status === PRICE_PLAN_STATUSES.NEW);
		if (modifiedItems.length) {
			modifiedItems.map((item) => {
				item.feeType = this.feeType;
				item.feeTypeLevel = this.feeTypeLevel;
			});
		}
		if (changeRequestPayload?.id) {
			if (modifiedItems.length) {
				this.$store
					.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_SUSPEND_DORMANCY_FEE,
						payload: {
							...changeRequestPayload,
							suspendDormancyFee: modifiedItems,
						},
					})
					.then(() => {
						isPostChangeRequest && this.handlePostChangeRequest();
					});
			} else {
				this.$store
					.dispatch('changeRequest/deleteChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_SUSPEND_DORMANCY_FEE,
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
							action: WIZARD_ACTIONS.UPSERT_SUSPEND_DORMANCY_FEE,
							payload: {
								id,
								suspendDormancyFee: modifiedItems,
							},
						})
						.then(() => {
							isPostChangeRequest && this.handlePostChangeRequest();
						});
				});
			}
		}
	}
	handlePostChangeRequest() {
		this.$store.dispatch('changeRequest/postChangeRequest', {
			id: this.getChangeRequest.id,
			entity: this.getChangeRequest,
		});
	}
	dynamicDisableFunction() {
		return this.selectedEntity.status === PRICE_PLAN_STATUSES.DELETED;
	}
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

		this.dispatchUpdateSuspendDormancyFeeItemsData(transformToNormalizedRecord(allRates, 'fakeId'));
		this.dispatchAddSelectedItemId(activeRateId);

		const chips = allRates.map((rate) => {
			return {
				id: rate.fakeId,
				heading: rate.validFrom,
				statuses: [{ value: rate.status, text: rate.status }],
			};
		});

		this.setChipsItems(chips);
	}
	setChipsItems(newItems) {
		this.chipsItems = [...this.chipsItems, ...newItems];
	}
	onChipGroupChange(selectedId) {
		this.dispatchAddSelectedItemId(selectedId);
	}
	onDelete() {
		if (this.selectedEntity.status === PRICE_PLAN_STATUSES.NEW) {
			const selectedEntityId = this.selectedEntity.fakeId;

			this.dispatchAddSelectedItemId(
				this.getPricePlanActiveItemId(PRICE_PLAN_TYPE.SUSPEND_DORMANCY_FEE)
			);
			store.dispatch('pricing/removePricePlanItemData', {
				type: PRICE_PLAN_TYPE.SUSPEND_DORMANCY_FEE,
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
	}
	dispatchAddSelectedItemId(id) {
		store.dispatch('pricing/addPricePlanSelectedItemId', {
			type: PRICE_PLAN_TYPE.SUSPEND_DORMANCY_FEE,
			id,
		});
	}
	dispatchAddItemData(entity, id, status) {
		store.dispatch('pricing/addPricePlanItemData', {
			type: PRICE_PLAN_TYPE.SUSPEND_DORMANCY_FEE,
			payload: {
				...entity,
				id,
				fakeId: id,
				status,
			},
		});
	}
	dispatchUpdateSuspendDormancyFeeItemsData(items) {
		store.dispatch('pricing/updatePricePlanItemsData', {
			type: PRICE_PLAN_TYPE.SUSPEND_DORMANCY_FEE,
			payload: items,
		});
	}
	dispatchUpdateSuspendDormancyFeeItemData(item) {
		store.dispatch('pricing/updatePricePlanItemData', {
			type: PRICE_PLAN_TYPE.SUSPEND_DORMANCY_FEE,
			payload: item,
		});
	}
	dispatchUpdateItemStatus(statusPayload) {
		store.dispatch('pricing/updatePricePlanItemStatus', {
			type: PRICE_PLAN_TYPE.SUSPEND_DORMANCY_FEE,
			payload: statusPayload,
		});
	}

	public changeFeeType(feeType) {
		this.feeType = feeType;
		if (feeType === 'suspend') {
			this.handleInputEntity({
				...this.selectedEntity,
				feeType: feeType,
				suspendThresholdDays: null,
				pricing: null,
				category: SUSPEND_DORMANCY_FEE.CATEGORY,
				codeTaxCategory: SUSPEND_DORMANCY_FEE.CODE_TAX_CATEGORY,
			});
		} else {
			this.handleInputEntity({
				...this.selectedEntity,
				feeType: feeType,
				feeTypeLevel: null,
				category: SUSPEND_DORMANCY_FEE.CATEGORY,
				codeTaxCategory: SUSPEND_DORMANCY_FEE.CODE_TAX_CATEGORY,
			});
		}
	}

	public changeFeeTypeLevel(feeTypeLevel) {
		this.feeTypeLevel = feeTypeLevel;
		if (feeTypeLevel === 'plan') {
			this.handleInputEntity({
				...this.selectedEntity,
				feeTypeLevel: feeTypeLevel,
				mrc: null,
				category: null,
				codeTaxCategory: null,
			});
		} else {
			this.handleInputEntity({
				...this.selectedEntity,
				feeTypeLevel: feeTypeLevel,
				category: SUSPEND_DORMANCY_FEE.CATEGORY,
				codeTaxCategory: SUSPEND_DORMANCY_FEE.CODE_TAX_CATEGORY,
			});
		}
	}
}
</script>

<style scoped></style>
