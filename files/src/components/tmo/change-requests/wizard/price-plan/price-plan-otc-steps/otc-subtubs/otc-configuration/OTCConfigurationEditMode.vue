<template>
	<v-card class="px-5 py-5">
		<tmo-price-type-wrapper
			:items="chipsItems"
			:loading="chipsLoading"
			:selected-item-id="selectedEntity && selectedEntity?.fakeId"
			:show-duplicate-action="showDuplicateAction"
			:show-delete-action="showDeleteAction"
			:show-reset-action="showResetAction"
			:tab-restriction="TAB_RESTRICTION_OTC_CONFIGURATION"
			@chipGroupChange="onChipGroupChange"
			@entityCreated="onEntityCreated"
			@duplicate="onDuplicate"
			@delete="onDelete"
			@reset="onReset"
			createEntityDialogConfiguration="formNewOTCRateGeneral"
		>
			<template v-if="!dataLoading">
				<template v-if="selectedEntity">
					<div>
						<entity-banner
							v-if="invoiceByBrandDisabled"
							class="mb-2"
							banner-width="100%"
							:icon="globalIcons.label.alert"
							:icon-color="'#FFB02E'"
							:banner-color="'#FFF4CC'"
							:banner-text="$t('app.label.tmo.OTC_BRAND_BANNER')"
						/>
						<entity-form
							ref="OTCFeeConfigurationForm"
							:details-fields-name="formDetails"
							:action-override="actionOverride"
							:input-entity="selectedEntity"
							:tab-restriction="TAB_RESTRICTION_OTC_CONFIGURATION"
							:default-values-locked="false"
							:dynamic-disabled-config="formDisableConfig"
							disable-controls
							@input="handleInputEntity"
							@entity-updated="handleEntityUpdated"
						>
							<template
								v-slot:custom.otcFee="{
									label,
									disabled,
									readonly,
									errors,
									dense,
									outlined,
									filled,
									rounded,
									backgroundColor,
									setter,
									fieldBlur,
									simpleGetter,
									formField,
								}"
							>
								<entity-reference-field-autocomplete
									:value="simpleGetter('otcFee')"
									:items="otcFeeValues"
									:label="label"
									:disabled="true"
									:readonly="readonly"
									:error-messages="errors"
									:dense="dense"
									:outlined="outlined"
									:filled="filled"
									:rounded="rounded"
									:background-color="backgroundColor"
									hide-refresh
									return-object
									@input="setter(formField, $event)"
									@blur="fieldBlur(formField)"
								/>
							</template>
							<template
								v-slot:custom.chargeOtcFee="{
									label,
									disabled,
									readonly,
									errors,
									dense,
									outlined,
									filled,
									rounded,
									backgroundColor,
									setter,
									fieldBlur,
									simpleGetter,
									formField,
								}"
							>
								<entity-reference-field-autocomplete
									:value="simpleGetter('chargeOtcFee')"
									:items="chargeOtcFee"
									:label="label"
									:disabled="disabled"
									:readonly="readonly"
									:error-messages="errors"
									:dense="dense"
									:outlined="outlined"
									:filled="filled"
									:rounded="rounded"
									:background-color="backgroundColor"
									hide-refresh
									return-object
									@input="setter(formField, $event)"
									@blur="fieldBlur(formField)"
								/>
							</template>
							<template
								v-slot:custom.glMapping="{
									label,
									disabled,
									readonly,
									errors,
									dense,
									outlined,
									filled,
									rounded,
									backgroundColor,
									setter,
									fieldBlur,
									simpleGetter,
									formField,
								}"
							>
								<v-text-field
									:value="selectedEntity?.glMapping?.name"
									:label="label"
									:disabled="disabled"
									:readonly="readonly"
									:error-messages="errors"
									:dense="dense"
									:outlined="outlined"
									:filled="filled"
									:rounded="rounded"
									:background-color="backgroundColor"
									hide-refresh
									@input="setter(formField, $event)"
									@blur="fieldBlur(formField)"
								/>
							</template>
							<template
								v-slot:custom.defaultTaxCategory="{
									label,
									disabled,
									readonly,
									errors,
									dense,
									outlined,
									filled,
									rounded,
									backgroundColor,
									setter,
									fieldBlur,
									simpleGetter,
									formField,
								}"
							>
								<entity-reference-field-autocomplete
									:value="selectedEntity.defaultTaxCategory"
									:items="defaultTaxCategoryValues"
									:label="label"
									:disabled="disabled"
									:readonly="readonly"
									:error-messages="errors"
									:dense="dense"
									:outlined="outlined"
									:filled="filled"
									:rounded="rounded"
									:background-color="backgroundColor"
									hide-refresh
									return-object
									@input="setter(formField, $event)"
									@blur="fieldBlur(formField)"
								/>
							</template>
						</entity-form>
					</div>
				</template>

				<div v-else class="pa-3 text-center blue-grey--text text--darken-1">
					{{ $t('app.label.NO_DATA') }}
				</div>
			</template>
			<template v-else>
				<tmo-loader :loading="dataLoading" />
			</template>
		</tmo-price-type-wrapper>
	</v-card>
</template>

<script lang="ts">
import EntityForm from '@/components/commons/EntityForm.vue';
import EntityList from '@/components/commons/EntityList.vue';
import TmoPriceTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PriceTypeWrapper.vue';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import { namespace } from 'vuex-class';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import store from '@/store/store';
import EntityBanner from '@/components/commons/EntityBanner.vue';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete.vue';
import { PRICE_PLAN_STATUSES, PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';
import moment from 'moment';
import { cloneDeep, isEmpty, isNil } from 'lodash-es';
import {
	PRICING_OTC_VOICE_OR_DATA_ENABLED,
	MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { v4 as uuid } from 'uuid';
import {
	transformToNormalizedRecord,
	mergeBriefObjectsArrayToObjectsArray,
} from '@/utils/helpers/transform.helper';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { compareStrings } from '@/utils/helpers/compare.helper';
import Formatters from '@/utils/Formatters';
import { convertTypeToPricingType } from '@/utils/helpers/pricing.helper';
import { PRICING_OTC_TIER_LEVEL } from '@/utils/mixins/enums/price/pricePlansEnum';
import { SimpleObject } from '@/models/SimpleObject.model';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

const pricePlans = namespace('pricePlans');
const pricing = namespace('pricing');
const changeRequest = namespace('changeRequest');
const dictionary = namespace('dictionary');
@Component({
	components: {
		EntityForm,
		EntityList,
		EntityBanner,
		TmoPriceTypeWrapper,
		TmoLoader,
		EntityReferenceFieldAutocomplete,
	},
})
export default class OTCConfigurationEditMode extends Vue {
	/* Props from the router
	 * Note: these props come from the OneTimeChargeDetailsViewComponent that
	 * retrieves these values from the router. These values that were supposed to come in the
	 * router were defined in the TypeRouteList.  */
	@Prop({ type: String })
	public readonly partnerId!: any;

	@Prop({ type: String })
	public readonly ratingAccountNum!: any;

	@Prop({ type: String })
	public readonly otcFeeId!: any;

	@dictionary.Getter
	public getDictionaryListValueText!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByAction!: any;

	@pricePlans.Getter
	public getPricePlanSelectedItem!: any;

	@pricePlans.Getter
	public getPricePlanItems!: any;

	@changeRequest.Getter
	getChangeSetPayloadsByAction!: any;

	@changeRequest.Getter
	getChangeSetPayloadByActionAndParentId!: any;

	@changeRequest.Getter
	public getPartnerBilling!: any;

	@pricing.Getter
	getPricePlanActiveItemId!: any;
	public chipsLoading: any = false;
	public dataLoading: any = false;
	public defaultTaxCategoryValues: any = [];
	public otcFeeValue: SimpleObject = { id: '', name: '' };
	public chipsItems: any = [];
	public otcFeeValues: any = [];
	public dataFromApi: any = null;
	public selectedChargeOtcFee: any = null;
	public otcTierLevel: any = null;
	public OTCFeeConfiguration: any = {};
	public glMapping: any = null;
	public chargeOtcFee: any = [];
	public entity: any = {};
	public TAB_RESTRICTION_OTC_CONFIGURATION: string = TAB_RESTRICTION_KEYS.OTC_FEE_CONFIGURATION;

	@Watch('selectedEntity')
	handleSelectedEntity(selectedEntity) {
		this.chipsItems = this.chipsItems.map((chip) => {
			if (chip?.id === selectedEntity?.fakeId) {
				return {
					...chip,
					heading: selectedEntity.validFrom,
					statuses: [{ value: selectedEntity.status, text: selectedEntity.status }],
				};
			}
			if (
				selectedEntity &&
				(!selectedEntity.hasOwnProperty('priority') || !selectedEntity.priority)
			) {
				this.$emit('nextStepValidationChange', false);
			} else {
				this.$emit('nextStepValidationChange', true);
			}
			this.$emit('chipItems', this.chipsItems);
			return { ...chip };
		});

		this.updateRateData(selectedEntity);
	}

	created() {
		this.initOTCFeeConfiguration();
	}
	beforeDestroy() {
		this.$store.dispatch('pricePlans/removePricePlanItemsData', PRICE_PLAN_TYPE.ONE_TIME_CHARGES);
	}

	get selectedEntity(): any {
		return this.getPricePlanSelectedItem(PRICE_PLAN_TYPE.ONE_TIME_CHARGES);
	}

	get actionOverride(): any {
		const selectedEntityStatus = this.selectedEntity?.status?.toUpperCase();
		return selectedEntityStatus && MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE[selectedEntityStatus];
	}

	get formDetails(): string {
		return this.actionOverride === 'view'
			? 'formViewOTCFeeConfiguration'
			: 'formOTCFeeConfiguration';
	}

	get formDisableConfig() {
		return {
			validFrom: () => false,
		};
	}

	get invoiceByBrandDisabled(): boolean {
		let billingAndTaxPayload = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_BILLING_TAX);
		if (isEmpty(billingAndTaxPayload) && this.getPartnerBilling) {
			billingAndTaxPayload = this.getPartnerBilling;
			billingAndTaxPayload.usage = this.getPartnerBilling?.invByBrand === 'Usage';
		}
		if (
			billingAndTaxPayload?.usage === false &&
			this.otcTierLevel === PRICING_OTC_TIER_LEVEL.BRAND_LEVEL
		) {
			return true;
		}
		return false;
	}

	get showDuplicateAction(): boolean {
		return this.showActions() && this.selectedEntity?.status !== PRICE_PLAN_STATUSES.DELETED;
	}
	get showDeleteAction(): boolean {
		const status = this.selectedEntity?.status;
		return this.showActions() && PRICE_PLAN_STATUSES.NEW === status;
	}
	get showResetAction(): boolean {
		const status = this.selectedEntity?.status;
		return this.showActions() && PRICE_PLAN_STATUSES.NEW === status;
	}

	get computedDeletedMrcPricePlanById() {
		return this.getChangeSetPayloadByActionAndId(
			this.otcFeeId,
			WIZARD_ACTIONS.DELETE_PRICE_PLAN_OTC_RATE
		);
	}

	async mounted() {
		await this.getOtcFeeValues();
		this.getDefaultTaxCategoryValues();
	}

	getDefaultTaxCategoryValues() {
		RepositoryFactory.get('repoOtcFee')
			.listDefaultTaxCode()
			.then(({ data }) => {
				this.defaultTaxCategoryValues = data;
			});
	}

	async fetchTimeline() {
		try {
			this.chipsLoading = true;

			const { data: timelineData } = await RepositoryFactory.get(
				'repoOTCList'
			).getOTCFeeConfigurationDateChips(this.partnerId, this.ratingAccountNum, this.otcFeeId);

			return timelineData.timelineList;
		} catch (e) {
			EventBus.$emit('global-error', e);
		} finally {
			this.chipsLoading = false;
		}
	}

	async getOTCChargeFeeNames() {
		let otcFilter =
			this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_ONE_TIME_FEE)
				.flatMap((el) => {
					return [el?.configuration?.otcFee?.id, el?.configuration?.chargeOtcFee?.id];
				})
				.filter((x) => x !== undefined) || [];
		RepositoryFactory.get('repoOTCChargeFeeNames')
			.getOTCChargeFeeNames(this.otcFeeValue?.id, 10, 0)
			.then(({ data: chargeOTCFeeNames }) => {
				this.chargeOtcFee = chargeOTCFeeNames.filter((el) => !otcFilter.includes(el.id));
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	}

	async getOtcFeeValues() {
		RepositoryFactory.get('repoOTCFeeNames')
			.list({})
			.then(({ data }) => {
				this.otcFeeValues = data;
			});
	}
	async updateRateData(entity) {
		const rate = !isEmpty(this.dataFromApi)
			? this.dataFromApi
			: await this.fetchRateDataFromPartnerByDate(entity);
		this.dataFromApi = rate;
		// if data already has been fetched => return
		if (entity?.isDataFetched !== false) {
			return;
		}

		const updatedEntity = {
			...entity,
			...rate,
			isDataFetched: true,
			glMapping: this.glMapping,
		};
		this.dispatchUpdateOTCItemData({ ...updatedEntity, fakeId: updatedEntity.fakeId });
	}

	async onEntityCreated(entity) {
		try {
			const id = await generateUniqueId();
			const entityPayload = entity;
			const newChipsItem = {
				heading: moment(entityPayload.validFrom).format(Formatters.DATE_FORMAT),
				id,
				statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
			};
			entityPayload['otcFee'] = this.otcFeeValue;
			entityPayload['status'] = PRICE_PLAN_STATUSES.NEW;
			entityPayload['otcTierLevel'] = this.otcTierLevel;
			entityPayload['glMapping'] = this.glMapping;
			entityPayload['voiceOrData'] = PRICING_OTC_VOICE_OR_DATA_ENABLED.VOICE_ENABLED;
			entityPayload['defaultTaxCategory'] = this.defaultTaxCategoryValues?.filter(
				(x) => x?.id == this.otcFeeValue?.id
			)[0];

			this.entity = { ...entityPayload, fakeId: id, isDataFetched: true };

			this.dispatchUpdateOTCItemData({ ...entityPayload, fakeId: id, isDataFetched: true });
			this.dispatchAddOTCItemData(entityPayload, id, PRICE_PLAN_STATUSES.NEW);
			this.dispatchAddOTCSelectedItemId(id);
			this.setChipsItems([newChipsItem]);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}

	async fetchRateDataFromPartnerByDate(entity) {
		try {
			this.dataLoading = true;

			const { data: rate } = await RepositoryFactory.get(
				'repoOTCList'
			).getOTCFeeConfigurationAndExceptionsByDate(this.partnerId, this.otcFeeId, entity.validFrom);

			this.otcFeeValue = rate?.configuration?.otcFee;
			this.otcTierLevel = rate?.configuration?.otcTierLevel;
			this.glMapping = rate?.configuration?.glMapping;
			this.getOTCChargeFeeNames();

			return rate.configuration;
		} catch (e) {
			EventBus.$emit('global-error', e);
		} finally {
			this.dataLoading = false;
		}
	}

	handleEntityUpdated(entity) {
		const entityValues = cloneDeep(entity);
		if (entityValues && (!entityValues.hasOwnProperty('priority') || !entityValues.priority)) {
			this.$emit('nextStepValidationChange', false);
		} else {
			this.$emit('nextStepValidationChange', true);
		}
		if (entity['voiceOrData']) {
			this.updateDefaultTaxCode(entityValues);
		}
	}

	updateDefaultTaxCode(entityValues) {
		if (!isNil(entityValues.voiceOrData)) {
			entityValues.voiceOrData === PRICING_OTC_VOICE_OR_DATA_ENABLED.VOICE_ENABLED
				? this.getDefaultVoiceEnabledTaxCategoryCode(entityValues.otcFee?.id, entityValues)
				: this.getDefaultDataEnabledTaxCategoryCode(entityValues.otcFee?.id, entityValues);
		} else {
			let categoryValue = this.setDefaultTaxValue(this.selectedEntity.otcFee?.id);
			this.dispatchUpdateOTCItemData({
				...entityValues,
				defaultTaxCategory: this.setDefaultTaxValue(this.selectedEntity.otcFee.id),
				fakeId: this.selectedEntity.fakeId,
			});
		}
	}

	setDefaultTaxValue(selectedOTCFeeId) {
		return this.defaultTaxCategoryValues?.find(
			(taxCategoryValue) => taxCategoryValue.id == selectedOTCFeeId
		);
	}

	getDefaultDataEnabledTaxCategoryCode(selectedOTCFeeID, entityValues) {
		RepositoryFactory.get('repoOTCDataEnabledCodesRepository')
			.getDefaultDataEnabledTaxCatCode(selectedOTCFeeID, 10, 0)
			.then(({ data: defaultDataEnabledTaxCatCode }) => {
				this.dispatchUpdateOTCItemData({
					...entityValues,
					defaultTaxCategory: defaultDataEnabledTaxCatCode[0],
					fakeId: this.selectedEntity.fakeId,
				});
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	}

	getDefaultVoiceEnabledTaxCategoryCode(selectedOTCFeeID, entityValues) {
		RepositoryFactory.get('repoOTCVoiceEnabledCodesRepository')
			.getDefaultVoiceEnabledTaxCatCode(selectedOTCFeeID, 10, 0)
			.then(({ data: defaultVoiceEnabledTaxCatCode }) => {
				this.dispatchUpdateOTCItemData({
					...entityValues,
					defaultTaxCategory: defaultVoiceEnabledTaxCatCode[0],
					fakeId: this.selectedEntity.fakeId,
				});
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	}

	async getOtcPricePlanFromChangeSet() {
		const upsertPricePlanConfiguration =
			this.getChangeSetPayloadByActionAndParentId(
				this.otcFeeId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_OTC_MODIFY
			) || [];

		const upsertRatesFromChangeSet = upsertPricePlanConfiguration[0]?.payload?.oneTimeCharges || [];
		return upsertRatesFromChangeSet;
	}

	async onDuplicate(entity) {
		const id = await generateUniqueId();

		const newChipsItem = {
			heading: entity.validFrom,
			id,
			statuses: [{ value: PRICE_PLAN_STATUSES.NEW, text: PRICE_PLAN_STATUSES.NEW }],
		};

		const selectedEntity = cloneDeep(this.selectedEntity);

		this.entity = {
			...selectedEntity,
			validFrom: entity.validFrom,
			fakeId: id,
			status: PRICE_PLAN_STATUSES.NEW,
		};

		this.dispatchUpdateOTCItemData({
			...selectedEntity,
			validFrom: entity.validFrom,
			fakeId: id,
			status: PRICE_PLAN_STATUSES.NEW,
			voiceOrData: PRICING_OTC_VOICE_OR_DATA_ENABLED.VOICE_ENABLED,
		});
		this.dispatchAddOTCItemData(
			{
				...selectedEntity,
				validFrom: entity.validFrom,
				fakeId: id,
				status: PRICE_PLAN_STATUSES.NEW,
				voiceOrData: PRICING_OTC_VOICE_OR_DATA_ENABLED.VOICE_ENABLED,
			},
			id,
			PRICE_PLAN_STATUSES.NEW
		);
		this.dispatchAddOTCSelectedItemId(id);

		this.setChipsItems([newChipsItem]);
	}
	onDelete() {
		if (this.selectedEntity.status === PRICE_PLAN_STATUSES.NEW) {
			const selectedEntityId = this.selectedEntity.fakeId;

			this.dispatchAddOTCSelectedItemId(
				this.getPricePlanActiveItemId(PRICE_PLAN_TYPE.ONE_TIME_CHARGES)
			);
			store.dispatch('pricePlans/removePricePlanItemData', {
				type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES,
				id: selectedEntityId,
			});

			const oldChips = cloneDeep(this.chipsItems);
			this.chipsItems = oldChips.filter((chip) => chip?.id !== selectedEntityId);
			this.$emit('chipItems', this.chipsItems);
		} else {
			// for 'future'
			const statusPayload = {
				id: this.selectedEntity.fakeId,
				status: PRICE_PLAN_STATUSES.DELETED,
			};
			this.dispatchUpdateOTCItemStatus(statusPayload);
		}
	}
	onReset() {
		this.dispatchUpdateOTCItemData({
			...this.entity,
			priority: null,
			reapply: false,
			chargeOtcFee: null,
		});
	}

	showActions() {
		return !this.chipsLoading && !this.dataLoading && this.selectedEntity?.fakeId;
	}

	async initOTCFeeConfiguration() {
		try {
			const [partnerRates, changeSetRates] = await Promise.all([
				this.fetchTimeline(),
				this.getOtcPricePlanFromChangeSet(),
			]);

			this.setConfiguration(partnerRates, changeSetRates);
		} catch (e) {
			EventBus.$emit('global-error', e);
		}
	}

	handleInputEntity(entity) {
		this.dispatchUpdateOTCItemData({ ...entity, fakeId: this.selectedEntity.fakeId });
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
			const nextValidFromMomentDate =
				rates[index + 1] && moment(rates[index + 1].validFrom).format(Formatters.DATE_FORMAT);

			const currentIsBefore = moment(currentValidFromMomentDate).isSameOrBefore(today);
			const nextIsBefore =
				nextValidFromMomentDate && moment(nextValidFromMomentDate).isBefore(today);

			return {
				...rate,
				status: this.getRateStatus(currentIsBefore, nextIsBefore),
				fakeId: uuid(),
				pricingType: convertTypeToPricingType(rate.type),
				isDataFetched: false,
			};
		});
	}

	private getRateStatus(
		currentRateValidFromDateIsBeforeToday: boolean,
		nextRateValidFromDateIsBeforeToday: boolean
	): string {
		if (currentRateValidFromDateIsBeforeToday && nextRateValidFromDateIsBeforeToday)
			return PRICE_PLAN_STATUSES.EXPIRED;
		if (currentRateValidFromDateIsBeforeToday && !nextRateValidFromDateIsBeforeToday)
			return PRICE_PLAN_STATUSES.ACTIVE;

		return PRICE_PLAN_STATUSES.FUTURE;
	}

	handleChargeOtcFeeUpdate(value) {
		this.selectedChargeOtcFee = value;
	}

	setConfiguration(partnerRates, changeSetRates) {
		const preparedTimeline = partnerRates ? this.getPreparedTimeline(partnerRates) : [];
		const changeSetRatesWithStatuses = changeSetRates.map((rate) => {
			return rate.status ? rate : { ...rate, status: PRICE_PLAN_STATUSES.NEW };
		});
		const filterPartnerTimeline = preparedTimeline.filter((el) =>
			isEmpty(
				changeSetRatesWithStatuses.find(
					(changeSet) =>
						moment(changeSet.validFrom).format(Formatters.DATE_FORMAT) ===
						moment(el.validFrom).format(Formatters.DATE_FORMAT)
				)
			)
		);
		const allRates = mergeBriefObjectsArrayToObjectsArray(
			changeSetRatesWithStatuses,
			filterPartnerTimeline,
			'validFrom'
		);

		const activeRateId =
			allRates.filter((rate) => rate.status === PRICE_PLAN_STATUSES.ACTIVE)[0]?.fakeId ??
			allRates[0]?.fakeId;

		this.dispatchUpdateOTCItemsData(transformToNormalizedRecord(allRates, 'fakeId'));
		this.dispatchAddOTCSelectedItemId(activeRateId);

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
		this.$emit('chipItems', this.chipsItems);
	}
	async onChipGroupChange(selectedId) {
		this.dispatchAddOTCSelectedItemId(selectedId);
		this.dataFromApi = [];
	}
	dispatchUpdateOTCItemData(item) {
		store.dispatch('pricePlans/updatePricePlanItemData', {
			type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES,
			payload: item,
		});
	}
	dispatchUpdateOTCItemsData(items) {
		store.dispatch('pricePlans/updatePricePlanItemsData', {
			type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES,
			payload: items,
		});
	}
	dispatchAddOTCItemData(entity, id, status) {
		store.dispatch('pricing/addPricePlanItemData', {
			type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES,
			payload: {
				...entity,
				id,
				fakeId: id,
				status,
			},
		});
	}
	dispatchUpdateOTCItemStatus(statusPayload) {
		store.dispatch('pricing/updatePricePlanItemStatus', {
			type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES,
			payload: statusPayload,
		});
	}
	dispatchAddOTCSelectedItemId(id) {
		store.dispatch('pricePlans/addPricePlanSelectedItemId', {
			type: PRICE_PLAN_TYPE.ONE_TIME_CHARGES,
			id,
		});
	}
}
</script>

<style scoped></style>
