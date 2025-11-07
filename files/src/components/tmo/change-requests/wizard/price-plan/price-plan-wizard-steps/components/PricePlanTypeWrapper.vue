<template>
	<div class="tmo-generic-price-component">
		<div class="tmo-generic-price-plan-wrapper-header d-flex">
			<entity-list-field
				v-if="!modify"
				v-model="selectedPriceCategory"
				style="flex: 0 0 33.3%"
				:items="getPricingCategoryFilteredValues"
				label="Pricing Category"
				:disabled="disabledByDataOnly"
				@change="handleChange($event)"
				filled
				rounded
				hide-details
				dense
				:clearable="false"
			/>
			<entity-form-field
				v-if="modify && standardPricingSelected"
				filled
				rounded
				dense
				style="flex: 0 0 33.3%"
				input-class="tmo-generic-price-component__date"
				:value="selectedDatetime"
				:label="'Valid From'"
				:is-mid-cycle-rerates="isMidCycleRerates"
				:disabled="active"
				:form-field="{
					value: 'validFrom',
					text: 'Valid From',
					type: 'date-input',
					editableIfActive: true,
					vee: computedVee,
					validateBillPeriod: true,
				}"
				@input="onChangeDate"
			/>
			<div class="ml-auto d-inline-flex">
				<entity-secure-button
					v-if="hideForConfigureDataOnly"
					text
					color="error"
					icon-size="16"
					:disabled="!isUserAllowedToClickButton(PRICE_DELETE, null, tabRestriction)"
					:label="$t('app.buttonNames.tmo.DELETE')"
					:icon-embedded="globalIcons.actions.delete"
					@click="showDialog('delete')"
				/>
			</div>
		</div>
		<template v-if="tierPricingSelected">
			<div v-if="!modify" class="tmo-typography-15px-medium mb-5 mt-8">{{ 'Tier Pricing' }}</div>

			<tier-price-component
				ref="tier"
				:details-fields-name-override="detailsFieldsNameOverride"
				:input-entity="formEntity"
				:tier-pricing="tierPricing"
				:pricing-type="pricingType"
				:hide-delete-btn="hideDeleteButton"
				:active="active"
				:read-only-cols="readOnlyCols"
				:tab-restriction="tabRestriction"
				:disabled="disabled"
				:dynamic-disable-function="dynamicDisableFunction"
				@checkZeroRates="checkZeroRatingMmsExist"
				@entity-updated-delta="handleEntityDelta"
				@entity-updated="handleEntityUpdated"
				@cellValueChange="handleCellValueChange"
			/>
		</template>

		<template v-if="standardPricingSelected">
			<standard-price-component
				ref="standardPricing"
				:entities="tableEntities"
				:dialog-details-fields-name="dialogDetailsFieldsName"
				:pricing-type="pricingType"
				:active="active"
				:disabled="disabled || disabledByDataOnly"
				:partner-price-plan="partnerPricePlan"
				:tab-restriction="tabRestriction"
				:selected-date="selectedDatetime"
				:mid-cycle-rerate-flag="midCycleRerateFlag"
				@checkZeroRates="checkZeroRatingMmsExist"
				@resetDelta="handleResetEntityDelta"
				@createStandardPrice="handleSaveStandardEntity"
				@deleteStandardPrice="handleDeleteStandardEntity"
				@rollbackChanges="handleRollbackChanges"
			/>
		</template>
		<entity-dialog
			v-if="deleteEntityDialogVisible"
			v-model="deleteEntityDialogVisible"
			width="440"
			:title="$t('app.label.tmo.DELETE_PRICE_RATE')"
			@close="hideDialog"
		>
			<div class="entity-confirmation-dialog__confirm-dialog d-flex">
				<div class="entity-confirmation-dialog__confirm-dialog-content">
					<p
						class="entity-confirmation-dialog__confirm-dialog tmo-typography-13px-regular d-flex align-center"
					>
						{{ `${$t('app.pricing.tmo.DELETE_MESSAGE')}` }}
					</p>
					<div
						class="entity-confirmation-dialog__confirm-dialog-actions d-flex justify-space-between"
					>
						<div>
							<v-btn
								class="entity-confirmation-dialog__confirm-dialog mr-2"
								color="error"
								@click="onDeleteClick"
							>
								{{ $t('app.dynamic.buttonNames.Delete') }}
							</v-btn>
						</div>
						<v-btn
							class="entity-confirmation-dialog__confirm-dialog outline"
							outlined
							@click="hideDialog"
						>
							{{ $t('app.dynamic.buttonNames.Cancel') }}
						</v-btn>
					</div>
				</div>
			</div>
		</entity-dialog>
	</div>
</template>

<script>
import EntityListField from '@/components/commons/EntityListField';
import TierPriceComponent from '../components/TierPriceComponent';
import StandardPriceComponent from '../components/StandardPriceComponent';
import EntityFormField from '@/components/commons/EntityFormField';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import EntityDialog from '@/components/commons/EntityDialog';
import {
	PRICE_PLAN_TYPE,
	IMSI_PRICE_PLAN_TYPE,
	PRICING_OPTIONS,
	DEFAULT_RATING,
	PRICING_CATEGORY,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { MVNO_DISH_PARTNER } from '@/utils/mixins/enums/tmo/change-request-constants';
import { cloneDeep, isEmpty } from 'lodash-es';
import { mapGetters } from 'vuex';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { generateUniqueIdArray } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { CATEGORY_NAMES } from '@/utils/mixins/enums/tmo/change-request-constants';

export default {
	name: 'PricePlanTypeWrapper',
	components: {
		StandardPriceComponent,
		TierPriceComponent,
		EntityListField,
		EntityFormField,
		EntitySecureButton,
		EntityDialog,
	},
	props: {
		pricingType: {
			type: String,
		},
		detailsFieldsNameOverride: {
			type: String,
		},
		dialogDetailsFieldsName: {
			type: String,
		},
		inputEntity: {
			type: Object,
		},
		tabRestriction: {
			type: String,
		},
		modify: {
			type: Boolean,
			default: false,
		},
		active: {
			type: Boolean,
		},
		isMidCycleRerates: {
			type: Boolean,
			default: false,
		},
		readOnlyCols: {
			type: Number,
		},
		disabled: {
			type: Boolean,
		},
		dynamicDisableFunction: {
			type: Function,
		},
		partnerPricePlan: {
			type: Object,
		},
	},
	data() {
		return {
			PRICE_PLAN: WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
			selectedPriceCategory: null,
			selectedDatetime: null,
			tierPriceEntity: null,
			standardPriceEntity: null,
			hideDeleteButton: (entity, index) => {
				if (index <= 1) return true;
				return this.tierPricing?.length - 1 !== index;
			},
			deleteEntityDialogVisible: false,
			refreshProp: 0,
			PRICE_DELETE: PERMISSION_KEYS_ENUM.PRICE_DELETE,
			midCycleRerateFlag: false,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeSetPayloadByAction',
			'getCurrentPartner',
			'getChangeSetPayloadByActionAndId',
			'getChangeSetByActionAndId',
		]),
		...mapGetters('dictionary', ['getDictionaryListValues']),
		...mapGetters('pricing', ['getITAType', 'getPricePlanId', 'isModifyPricePlan']),
		...mapGetters('pricePlans', ['getIsConfigureDataOnly']),
		...mapGetters('config', ['getSystemInfo']),
		...mapGetters('permission', ['isUserAllowedToClickButton']),
		...mapGetters('applicationState', ['getUser']),
		formEntity() {
			// REFACTOR
			// This is required to trigger the recalculation in some edge cases when the user deletes the payload
			// This is due to Vue2 known reactivity issues
			this.refreshProp;
			return this.tierPriceEntity?.form ?? {};
		},
		tierPricing() {
			// REFACTOR
			// This is required to trigger the recalculation in some edge cases when the user deletes the payload
			// This is due to Vue2 known reactivity issues
			this.refreshProp;
			return this.tierPriceEntity?.tierPricing ?? [{ name: 'Tier 1', from: 0 }, { name: 'Tier 2' }];
		},
		computedVee() {
			return this.isMidCycleRerates ? 'required' : 'required|dateNotInPastValidation';
		},
		tableEntities() {
			return this.standardPriceEntity?.pricing ?? [];
		},
		standardPricingSelected() {
			return this.selectedPriceCategory === PRICING_CATEGORY.STANDARD_PRICING;
		},
		tierPricingSelected() {
			return this.selectedPriceCategory === PRICING_CATEGORY.TIER_PRICING;
		},
		disabledByDataOnly() {
			return (
				((this.configurationPartner?.payload?.configureDataOnly || this.getIsConfigureDataOnly) &&
					this.pricingType !== PRICE_PLAN_TYPE.DATA) ||
				!this.getUser?.permissions?.buttons?.includes(PERMISSION_KEYS_ENUM.PRICE_ADD)
			);
		},
		hideForConfigureDataOnly() {
			return this.configurationPartner?.payload?.configureDataOnly &&
				this.pricingType === PRICE_PLAN_TYPE.VOICE
				? false
				: !this.modify && (Object.keys(this.inputEntity).length || this.tierPricingSelected);
		},
		configurationPartner() {
			return this.getChangeSetByActionAndId(this.getPricePlanId, WIZARD_ACTIONS.UPSERT_PRICE_PLAN);
		},
		isMVNOCategory() {
			const upsertPartner = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
			const categoryName =
				this.getCurrentPartner?.partnerCategory?.name ?? upsertPartner?.partnerCategory?.name;

			return categoryName === CATEGORY_NAMES.MVNO || categoryName === CATEGORY_NAMES.MVNO_IOT;
		},
		pricePlan() {
			return (
				this.getChangeSetPayloadByActionAndId(this.getPricePlanId, this.PRICE_PLAN) ?? cloneDeep({})
			);
		},
		getPricingCategoryFilteredValues() {
			if (
				this.pricingType === PRICE_PLAN_TYPE.MMS ||
				((((this.pricingType === PRICE_PLAN_TYPE.VOICE ||
					this.pricingType === PRICE_PLAN_TYPE.SMS) &&
					this.getITAType === IMSI_PRICE_PLAN_TYPE.IMSI_FROM_CDR &&
					this.configurationPartner?.payload?.defaultPlan) ||
					this.configurationPartner?.payload?.penaltyFee) &&
					this.isITAPartner())
			) {
				return this.getDictionaryListValues('PricingCategory').filter((item) => {
					return PRICING_CATEGORY.STANDARD_PRICING.includes(item.value);
				});
			} else {
				return this.getDictionaryListValues('PricingCategory');
			}
		},
	},
	watch: {
		inputEntity: {
			async handler(pricePlan) {
				const pricePlanData = cloneDeep(pricePlan);
				this.midCycleRerateFlag = pricePlanData?.midCycleRerateFlag ?? false;
				if (pricePlanData) {
					const { pricingCategory, validFrom } = pricePlanData ?? {};
					if (pricingCategory) this.selectedPriceCategory = pricingCategory;

					if (validFrom) this.selectedDatetime = validFrom;
					if (PRICING_CATEGORY.STANDARD_PRICING === pricingCategory) {
						this.standardPriceEntity = await this.checkIdForStandardPricing(pricePlanData);
					} else if (
						this.tableEntities.length === 1 &&
						[
							PRICE_PLAN_TYPE.DATA,
							PRICE_PLAN_TYPE.VOICE,
							PRICE_PLAN_TYPE.SMS,
							PRICE_PLAN_TYPE.MMS,
						].includes(this.pricingType) &&
						this.selectedPriceCategory === PRICING_CATEGORY.STANDARD_PRICING
					) {
						this.standardPriceEntity.pricing = [];
					} else if (PRICE_PLAN_TYPE.VOICE === this.pricingType && !pricingCategory) {
						this.selectedPriceCategory = PRICING_CATEGORY.STANDARD_PRICING;
					} else {
						this.tierPriceEntity = pricePlanData;
					}
				}
			},
			deep: true,
			immediate: true,
		},
	},
	methods: {
		handleEntityDelta(entity) {
			this.$emit('entity-updated-delta', entity);
		},
		handleEntityUpdated(entity) {
			this.$emit('entity-updated', entity);
		},
		handleCellValueChange(cellValue) {
			this.$emit('cellValueChange', cellValue);
		},
		handleSaveStandardEntity(entity) {
			this.$emit('saveStandardEntity', entity);
		},
		handleDeleteStandardEntity(entity) {
			this.$emit('deleteStandardPrice', entity);
		},
		handleRollbackChanges(entity) {
			this.$emit('rollbackChanges', entity);
		},
		handleResetEntityDelta() {
			const formRef = this.$refs.tier;
			if (formRef) formRef.handleResetEntityDelta();
		},
		onChangeDate(validFrom) {
			this.selectedDatetime = validFrom;
			this.$emit('changeDate', validFrom);
		},
		handleChange(value) {
			if (value === null) {
				try {
					const payload = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN);
					for (const key in payload) {
						if (`${key}` === this.pricingType) {
							delete payload[`${key}`];
						}
					}
					const action = { action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN, payload };
					this.$store.dispatch('changeRequest/updateChangeSetAction', action);
				} catch (e) {}
			}
		},
		isITAPartner() {
			const upsertPartner = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
			return upsertPartner?.itaPartner || this.getCurrentPartner?.itaPartner;
		},
		async checkIdForStandardPricing(pricePlanData) {
			if (pricePlanData?.pricing) {
				const everyPricingHasId = pricePlanData.pricing.every(
					(pricing) => pricing?.id !== undefined
				);
				if (everyPricingHasId) {
					return pricePlanData;
				}
				const uniqueIdArray = await generateUniqueIdArray(pricePlanData.pricing.length);
				pricePlanData.pricing.forEach((pricing, index) => (pricing.id = uniqueIdArray[index]));
				return pricePlanData;
			}
			pricePlanData.pricing = [];
			return pricePlanData;
		},
		showDialog(mode) {
			this.deleteEntityDialogVisible = true;
		},
		hideDialog() {
			this.deleteEntityDialogVisible = false;
		},
		onDeleteClick() {
			if (this.standardPriceEntity) {
				this.standardPriceEntity = null;
			}
			if (this.tierPriceEntity) {
				this.tierPriceEntity = null;
			}
			this.refreshProp++;
			this.$emit('delete');

			this.hideDialog();
		},

		async checkZeroRatingMmsExist() {
			const payload = cloneDeep(this.pricePlan) ?? {};
			if (payload && payload?.id && isEmpty(payload?.mms)) {
				payload.mms = {
					pricingCategory: PRICING_CATEGORY.STANDARD_PRICING,
					pricing: [
						await this.addZeroRating(await generateUniqueId(), DEFAULT_RATING.STANDARD),
						await this.addZeroRating(await generateUniqueId(), DEFAULT_RATING.STANDARD_2G),
					],
				};
				this.$store
					.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
						payload: {
							...payload,
						},
					})
					.then(() => {});
			}
		},
		async addZeroRating(id, eventType, isModifyCreate = false) {
			const standardCostBandList = [
				{ id: '10', name: DEFAULT_RATING.MMS_MO },
				{ id: '11', name: DEFAULT_RATING.MMS_MT },
			];
			const standardEventClass = { id: '7', name: DEFAULT_RATING.STANDARD };
			const standardEventClass2G = { id: '1165', name: DEFAULT_RATING.STANDARD_2G };
			const standardEventClass3G = { id: '1226', name: DEFAULT_RATING.STANDARD_3G };
			const standardEventClass5G = { id: '500134', name: DEFAULT_RATING.STANDARD_5G };
			const standardEventClassLTE = { id: '1227', name: DEFAULT_RATING.STANDARD_LTE };
			const standardEventClassWiFi = { id: '1228', name: DEFAULT_RATING.STANDARD_WIFI };

			let eventClassCostBandCombinations = [
				{ costBand: standardCostBandList[0], eventClass: standardEventClass },
				{ costBand: standardCostBandList[1], eventClass: standardEventClass },
			];
			let eventClassCostBand = [
				`${standardEventClass.name} | ${standardCostBandList[0].name}`,
				`${standardEventClass.name} | ${standardCostBandList[1].name}`,
			];
			let customizedPricing = false;
			if (eventType !== DEFAULT_RATING.STANDARD) {
				eventClassCostBandCombinations = [
					{ costBand: standardCostBandList[0], eventClass: standardEventClass2G },
					{ costBand: standardCostBandList[1], eventClass: standardEventClass2G },
					{ costBand: standardCostBandList[0], eventClass: standardEventClass3G },
					{ costBand: standardCostBandList[1], eventClass: standardEventClass3G },
					{ costBand: standardCostBandList[0], eventClass: standardEventClass5G },
					{ costBand: standardCostBandList[1], eventClass: standardEventClass5G },
					{ costBand: standardCostBandList[0], eventClass: standardEventClassLTE },
					{ costBand: standardCostBandList[1], eventClass: standardEventClassLTE },
					{ costBand: standardCostBandList[0], eventClass: standardEventClassWiFi },
					{ costBand: standardCostBandList[1], eventClass: standardEventClassWiFi },
				];
				eventClassCostBand = [
					`${standardEventClass2G.name} | ${standardCostBandList[0].name}`,
					`${standardEventClass2G.name} | ${standardCostBandList[1].name}`,
					`${standardEventClass3G.name} | ${standardCostBandList[0].name}`,
					`${standardEventClass3G.name} | ${standardCostBandList[1].name}`,
					`${standardEventClass5G.name} | ${standardCostBandList[0].name}`,
					`${standardEventClass5G.name} | ${standardCostBandList[1].name}`,
					`${standardEventClassLTE.name} | ${standardCostBandList[0].name}`,
					`${standardEventClassLTE.name} | ${standardCostBandList[1].name}`,
					`${standardEventClassWiFi.name} | ${standardCostBandList[0].name}`,
					`${standardEventClassWiFi.name} | ${standardCostBandList[1].name}`,
				];
				customizedPricing = true;
			}
			const zeroRating = {
				pricingType: PRICING_OPTIONS.ON_NET_PRICING,
				customizedPricing: customizedPricing,
				measurement: DEFAULT_RATING.MESSAGE_COUNT,
				scalarRounding: DEFAULT_RATING.NA,
				scalarRoundingUnit: DEFAULT_RATING.NA,
				costRounding: DEFAULT_RATING.NEAREST,
				pricingSchema: { id: 0, name: DEFAULT_RATING.STANDARD_MMS, default: false },
				eventClassCostBandCombinations: eventClassCostBandCombinations,
				charge: '0',
				eventClassCostBand: eventClassCostBand,
				id: id,
				hideEditBtn: this.getSystemInfo?.mmsOverrideZeroRate !== 'true',
				hideDeleteBtn: this.getSystemInfo?.mmsOverrideZeroRate !== 'true',
			};
			if (isModifyCreate) {
				await this.$refs.standardPricing?.handleEntityCreationDelegate(zeroRating, false);
			}
			return zeroRating;
		},
	},
};
</script>

<style lang="scss"></style>
