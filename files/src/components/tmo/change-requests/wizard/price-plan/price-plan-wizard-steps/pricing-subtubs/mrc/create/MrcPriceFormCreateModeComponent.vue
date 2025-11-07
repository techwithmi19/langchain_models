<template>
	<div>
		<entity-form
			ref="entityForm"
			details-fields-name="formPricePlanMrc"
			:input-entity="pricePlanMrc"
			:action-override="actionOverride"
			:default-values="computedDefaultValues"
			:default-values-locked="false"
			:tab-restriction="TAB_RESTRICTION_MRC"
			:dynamic-disabled-config="dynamicDisabledConfig"
			:dynamic-hide-and-nullify-config="hideNullifyConfig"
			disable-controls
			@entity-updated-delta="handleEntityDelta"
			@entity-updated-field="handleEntityUpdated"
			@input="handleInputEntity"
		>
			<template v-slot:formRowTitle="{ formRow }">
				<div class="d-flex">
					<p class="price-form-component__title">{{ formRow.title }}</p>
					<div v-if="formRow.title === 'MRC Price'" class="ml-auto d-inline-flex">
						<entity-secure-button
							v-if="entity || pricePlanMrc"
							text
							color="error"
							icon-size="16"
							:disabled="!isUserAllowedToClickButton(PRICE_DELETE, null, TAB_RESTRICTION_MRC)"
							:label="$t('app.buttonNames.tmo.DELETE')"
							:icon-embedded="globalIcons.actions.delete"
							@click="showDialog('delete')"
						/>
					</div>
				</div>
			</template>
			<template
				v-slot:custom.mrcAggregationType="{
					label,
					errors,
					dense,
					outlined,
					filled,
					rounded,
					disabled,
					backgroundColor,
					formField,
					simpleGetter,
					simpleSetter,
					fieldBlur,
				}"
			>
				<entity-list-field
					:value="simpleGetter(formField.value)"
					:items="getMrcAggregationTypeFilteredValues"
					:label="label"
					:error-messages="errors"
					:dense="dense"
					:disabled="disabled"
					:outlined="outlined"
					:filled="filled"
					:rounded="rounded"
					:background-color="backgroundColor"
					@input="simpleSetter(formField.value, $event)"
					@blur="fieldBlur(formField)"
				/>
			</template>
			<template
				v-slot:custom.unitOfMeasurement="{
					label,
					errors,
					dense,
					outlined,
					filled,
					rounded,
					disabled,
					fieldLengthOverride,
					backgroundColor,
					formField,
					simpleGetter,
					simpleSetter,
					fieldBlur,
				}"
			>
				<entity-list-field
					:value="simpleGetter(formField.value)"
					:items="getUnitOfMeasurementFilteredValues"
					:label="label"
					:error-messages="errors"
					:dense="dense"
					:disabled="disabled"
					:outlined="outlined"
					:filled="filled"
					:rounded="rounded"
					:background-color="backgroundColor"
					:field-length-override="fieldLengthOverride"
					@input="simpleSetter(formField.value, $event)"
					@blur="fieldBlur(formField, $event)"
				/>
			</template>
		</entity-form>

		<entity-table-form
			v-if="showTableForm"
			ref="entityTableForm"
			entity-headers-name="headersMrcTierPrice"
			:entities="tierPricing"
			:button-label="$t('app.buttonNames.tmo.ADD_TIER')"
			:hide-delete-btn="hideDeleteBtn"
			:custom-validation="tiersValidation"
			:table-form-permission-key="TIER_PRICING_MRC"
			:tab-restriction="TAB_RESTRICTION_MRC"
			:add-button-permission-key="TIER_ADD_MRC"
			custom-row-added
			@cellValueChange="handleCellValueChange"
		/>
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
import EntityForm from '@/components/commons/EntityForm';
import EntityTableForm from '@/components/commons/entity-table-form/EntityTableForm';
import EntityListField from '@/components/commons/EntityListField';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import EntityDialog from '@/components/commons/EntityDialog';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { cloneDeep, isEmpty, omit } from 'lodash-es';
import { mapGetters } from 'vuex';
import {
	PRICE_PLAN_CONFIGURATION_TYPE,
	PRICE_PLAN_TYPE,
	PRICING_CATEGORY,
	PRICING_MRC_FIELDS_DICTIONARY,
	PRICING_MRC_THRESHOLD_VALUES,
	PRICING_MRC_UNIT_OF_MEASUREMENT_FILTER,
	MRC_PRICE_CATEGORIES,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'MrcPriceFormCreateModeComponent',
	components: { EntityForm, EntityTableForm, EntityListField, EntitySecureButton, EntityDialog },
	props: {
		pricePlanId: {
			type: String,
		},
		configurationOffering: {
			type: Object,
		},
	},
	data() {
		return {
			partnerCategoriesFilter: ['MVNO'],
			NBIOT_VALUES: [
				PRICE_PLAN_CONFIGURATION_TYPE.ANNUAL_TYPE,
				PRICE_PLAN_CONFIGURATION_TYPE.MONTHLY_TYPE,
			],
			NON_TIERED: 'Non-Tiered',
			SUBSCRIBER_LEVEL: 'SubscriberLevel',
			payload: null,
			TAB_RESTRICTION_MRC: TAB_RESTRICTION_KEYS.MRC,
			entity: null,
			cellValue: null,
			showTableForm: false,
			hideDeleteBtn: (entity, index) => {
				const tableEntities = this.$refs?.entityTableForm?.tableEntities;
				if (index <= 1 || !tableEntities) {
					return true;
				}
				return tableEntities.length - 1 !== index;
			},
			tiersValidation: (cell, entity, index) => {
				const tableEntities = this.$refs?.entityTableForm?.tableEntities;

				if (!tableEntities || index === 0) {
					return [];
				}

				if (
					cell.id === 'amount' &&
					entity.amount &&
					parseFloat(tableEntities[index - 1]?.amount) <= parseFloat(entity.amount)
				) {
					return [this.$t('validations.messages.amountErrorMessage')];
				}

				if (cell.id === 'to' && isNaN(entity?.to) && tableEntities.length - 1 === index) {
					return [];
				}
				if (cell.id === 'to' && isNaN(entity?.to)) {
					return [this.$t('validations.messages.toErrorMessage')];
				}

				if (
					cell.id === 'to' &&
					entity.to &&
					parseFloat(tableEntities[index - 1]?.to) >= parseFloat(entity.to)
				) {
					return [this.$t('validations.messages.toErrorMessage')];
				}

				return [];
			},
			upsertPricePlan: null,
			pricePlanMrc: null,
			minimumTiers: [
				{ name: 'Tier 1', from: 0, to: null, amount: null },
				{ name: 'Tier 2', from: null, to: null, amount: null },
			],
			MRC_TIER_PRICING: 'MRC Tier Pricing',
			TIER_PRICING_MRC: PERMISSION_KEYS_ENUM.TIER_PRICING_MRC,
			TIER_ADD_MRC: PERMISSION_KEYS_ENUM.TIER_ADD_MRC,
			PRICE_DELETE: PERMISSION_KEYS_ENUM.PRICE_DELETE,
			deleteEntityDialogVisible: false,
		};
	},
	watch: {
		configurationOffering: {
			handler(newConfigurationOffering) {
				if (this.NBIOT_VALUES.includes(newConfigurationOffering.pricePlanType)) {
					this.initNBIOT(newConfigurationOffering.pricePlanType);
				} else {
					this.$refs.entityForm.simpleSetter('frequency', 'Monthly');
				}
				if (this.isITAPartner() && newConfigurationOffering?.penaltyFee) {
					this.$refs.entityForm.simpleSetter('pricingType', 'Non-Tiered');
					this.$refs.entityForm.editFieldConfiguration(
						'pricingType',
						'filterExpression',
						'(value!="Tier Pricing")',
						false
					);
				}
			},
		},
		upsertPricePlan: {
			handler(newUpsertPricePlan) {
				const isNonPoolEnable = this.getSystemInfo?.toggleInfo?.toggleConfig.find(
					(el) => el.key === 'wizard.ITA.nonpool.pricing.view'
				)?.value;
				if (this.isITAPartner() && isNonPoolEnable) {
					this.$refs?.entityForm?.editFieldConfiguration(
						'pricingType',
						'filterExpression',
						'',
						false
					);
				}
				if (this.NBIOT_VALUES.includes(newUpsertPricePlan.pricePlanType)) {
					this.initNBIOT(newUpsertPricePlan.pricePlanType);
				} else {
					this.$refs.entityForm.simpleSetter('frequency', 'Monthly');
				}
				if (this.isITAPartner()) {
					this.$refs.entityForm.editFieldConfiguration(
						'thresholdValueAttribute',
						'filterExpression',
						'(value!="SubscriberUsage")',
						false
					);
				}
				if (this.isITAPartner() && newUpsertPricePlan?.penaltyFee) {
					this.$refs.entityForm.simpleSetter('pricingType', 'Non-Tiered');
					this.$refs.entityForm.editFieldConfiguration(
						'pricingType',
						'filterExpression',
						'(value!="Tier Pricing")',
						false
					);
				}
			},
		},
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeSetPayloadByActionAndId',
			'getChangeSetPayloadByAction',
			'getCurrentPartner',
		]),
		...mapGetters('dictionary', ['getDictionaryListValues']),
		...mapGetters('pricing', ['getITAType']),
		...mapGetters('permission', ['isUserAllowedToClickButton', 'isUserAllowedToChangeForm']),
		...mapGetters('config', ['getSystemInfo']),
		getUnitOfMeasurementFilteredValues() {
			const thresholdValueAttribute =
				this.computedEntity?.thresholdValueAttribute ??
				this.upsertPricePlan?.mrc?.thresholdValueAttribute;

			if (isEmpty(thresholdValueAttribute)) {
				return [];
			}
			return this.getDictionaryListValues(
				PRICING_MRC_FIELDS_DICTIONARY.UNIT_OF_MEASUREMENT,
				true
			).filter((item) => {
				switch (thresholdValueAttribute) {
					case PRICING_MRC_THRESHOLD_VALUES.SUBSCRIBE_USAGE:
						return PRICING_MRC_UNIT_OF_MEASUREMENT_FILTER.SUBSCRIBE_USAGE.includes(item.value);
					case PRICING_MRC_THRESHOLD_VALUES.TOT_AVG_ACT_SUB_CNT:
					case PRICING_MRC_THRESHOLD_VALUES.BILL_DAY_TOTAL_ACCT_SUB_CNT:
						return PRICING_MRC_UNIT_OF_MEASUREMENT_FILTER.COUNT_USAGE.includes(item.value);
					case PRICING_MRC_THRESHOLD_VALUES.TOT_ONNET_VOICE_USAGE:
					case PRICING_MRC_THRESHOLD_VALUES.TOT_DOM_ROM_VOICE_USAGE:
					case PRICING_MRC_THRESHOLD_VALUES.AVG_SUB_ONNET_VOICE_USAGE:
						return PRICING_MRC_UNIT_OF_MEASUREMENT_FILTER.MINUTE_USAGE.includes(item.value);
					case PRICING_MRC_THRESHOLD_VALUES.AVG_SUB_ONNET_GPRS_USAGE:
					case PRICING_MRC_THRESHOLD_VALUES.TOT_ONNET_GPRS_USAGE:
					case PRICING_MRC_THRESHOLD_VALUES.TOT_DOM_ROM_GPRS_USAGE:
						return PRICING_MRC_UNIT_OF_MEASUREMENT_FILTER.BYTE_USAGE.includes(item.value);
					default:
						return PRICING_MRC_UNIT_OF_MEASUREMENT_FILTER.BYTE_USAGE.includes(item.value);
				}
			});
		},
		dynamicDisabledConfig() {
			return {
				pricingType: () => !this.isPricePlanTypeNBIOT,
				usageThresholdUnit: () => !this.isPricePlanTypeNBIOT,
				pricePlanCategory: () => !(this.isPricePlanTypeNBIOT || this.getITAType),
				taxCategory: ({ mrc, pricingType }) => {
					return this.isPricePlanTypeNBIOT || this.getITAType
						? false
						: !(pricingType === 'Non-Tiered' && !mrc);
				},
				mrcAggregationType: () => !this.isPricePlanTypeNBIOT,
			};
		},
		isPricePlanTypeNBIOT() {
			return (
				(this.configurationOffering &&
					this.NBIOT_VALUES.includes(this.configurationOffering?.pricePlanType)) ||
				(this.upsertPricePlan && this.NBIOT_VALUES.includes(this.upsertPricePlan.pricePlanType))
			);
		},
		hideNullifyConfig() {
			return {
				usageThreshold: (_) =>
					[this.configurationOffering?.pricePlanType, this.upsertPricePlan?.pricePlanType].includes(
						PRICE_PLAN_CONFIGURATION_TYPE.ANNUAL_TYPE
					),
				unitOfMeasurement: (_) =>
					[this.configurationOffering?.pricePlanType, this.upsertPricePlan?.pricePlanType].includes(
						PRICE_PLAN_CONFIGURATION_TYPE.MONTHLY_TYPE
					)
						? false
						: this.isPricePlanTypeNBIOT,
				usageThresholdUnit: (_) =>
					[this.configurationOffering?.pricePlanType, this.upsertPricePlan?.pricePlanType].includes(
						PRICE_PLAN_CONFIGURATION_TYPE.ANNUAL_TYPE
					),
				validFrom: (_) => false,
			};
		},
		getMrcAggregationTypeFilteredValues() {
			const payload = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
			if (
				(this.getCurrentPartner &&
					this.partnerCategoriesFilter.includes(this.getCurrentPartner.partnerCategory.name)) ||
				(payload && this.partnerCategoriesFilter.includes(payload?.partnerCategory?.name))
			) {
				return this.getDictionaryListValues(
					PRICING_MRC_FIELDS_DICTIONARY.MRC_AGGREGATION_TYPE,
					true
				).filter((el) =>
					this.computedEntity?.pricingType === this.NON_TIERED || this.actionOverride === 'edit'
						? el.text !== this.SUBSCRIBER_LEVEL && el.text !== this.MRC_TIER_PRICING
						: el.text !== this.SUBSCRIBER_LEVEL
				);
			}
			if (this.computedEntity?.pricingType === this.NON_TIERED) {
				return this.getDictionaryListValues(
					PRICING_MRC_FIELDS_DICTIONARY.MRC_AGGREGATION_TYPE,
					true
				).filter((el) => el.text !== this.MRC_TIER_PRICING);
			}
			return this.getDictionaryListValues(PRICING_MRC_FIELDS_DICTIONARY.MRC_AGGREGATION_TYPE, true);
		},
		tierPricing() {
			return this.upsertPricePlan?.mrc?.tierPricing ?? cloneDeep([...this.minimumTiers]);
		},
		actionOverride() {
			return isEmpty(this.pricePlanMrc) ? 'create' : 'edit';
		},
		computedEntity() {
			return this.actionOverride === 'create' ? this.entity : this.payload;
		},
		isSubscribeUsage() {
			const payload = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};
			const partnerCategoryId = payload.partnerCategory
				? payload.partnerCategory.id
				: this.getCurrentPartner?.partnerCategory?.id;
			return (
				partnerCategoryId === '9144543988713378919' ||
				partnerCategoryId === '9138799884813227315' ||
				partnerCategoryId === '9150460449813272257'
			);
		},
		computedDefaultValues() {
			const partnerInfo =
				(isEmpty(this.getCurrentPartner)
					? this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)
					: this.getCurrentPartner) ?? {};
			return {
				thresholdValueAttribute: this.isSubscribeUsage
					? 'SubscriberUsage'
					: 'Tot Avg Act Sub Cnt by Plan',
				mrcAggregationType:
					partnerInfo.partnerCategory && partnerInfo.partnerCategory.name
						? this.getDefaultAggregrationByPartnerCategory(partnerInfo.partnerCategory.name)
						: this.isPricePlanTypeNBIOT
						? 'SubscriberLevel'
						: this.$refs?.entityForm?.simpleGetter('mrcAggregationType')
						? this.$refs?.entityForm?.simpleGetter('mrcAggregationType')
						: this.upsertPricePlan?.mrc?.mrcAggregationType || '',
				pricePlanCategory:
					this.getITAType || this.isPricePlanTypeNBIOT
						? {
								id: 'Plan Charge',
								name: 'Plan Charge',
						  }
						: this.$refs?.entityForm?.simpleGetter('pricePlanCategory')
						? this.$refs?.entityForm?.simpleGetter('pricePlanCategory')
						: this.checkPayloadValue('pricePlanCategory'),
				taxCategory:
					this.getITAType || this.isPricePlanTypeNBIOT
						? {
								id: '35',
								name: '12|1  -  Internet Services|Internet Access',
						  }
						: this.$refs?.entityForm?.simpleGetter('taxCategory')
						? this.$refs?.entityForm?.simpleGetter('taxCategory')
						: this.checkPayloadValue('taxCategory'),
			};
		},
	},
	created() {
		this.initMrcPricePlanConfiguration();
	},
	methods: {
		initMrcPricePlanConfiguration() {
			this.upsertPricePlan = this.getChangeSetPayloadByActionAndId(
				this.pricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN
			);

			this.showTableForm =
				this.upsertPricePlan?.mrc?.pricingType === PRICING_CATEGORY.TIER_PRICING ?? false;

			if (isEmpty(this.upsertPricePlan) || isEmpty(this.upsertPricePlan.mrc)) {
				return;
			}
			this.pricePlanMrc = cloneDeep({
				frequency: this.upsertPricePlan.mrc.frequency,
				pricePlanCategory: this.upsertPricePlan.mrc.pricePlanCategory,
				pricingType: this.upsertPricePlan.mrc.pricingType,
				taxCategory: this.upsertPricePlan.mrc.taxCategory,
				mrc: this.upsertPricePlan.mrc.mrc,
				mrcAggregationType: this.upsertPricePlan.mrc.mrcAggregationType,
				thresholdValueAttribute: this.upsertPricePlan.mrc.thresholdValueAttribute,
				chargeAppliedAttribute: this.upsertPricePlan.mrc.chargeAppliedAttribute,
				unitOfMeasurement: this.upsertPricePlan.mrc.unitOfMeasurement,
				usageThreshold: this.upsertPricePlan.mrc.usageThreshold,
			});
		},
		initNBIOT(pricePlanType) {
			this.$refs.entityForm.simpleSetter('pricingType', 'Non-Tiered');
			this.$refs.entityForm.simpleSetter('usageThresholdUnit', 'MB');
			this.$refs.entityForm.simpleSetter('mrcAggregationType', 'SubscriberLevel');
			this.$refs.entityForm.simpleSetter('pricePlanCategory', {
				id: 'Plan Charge',
				name: 'Plan Charge',
			});
			this.$refs.entityForm.simpleSetter(
				'frequency',
				pricePlanType === PRICE_PLAN_CONFIGURATION_TYPE.ANNUAL_TYPE ? 'Annual' : 'Monthly'
			);
			this.$refs.entityForm.simpleSetter('taxCategory', {
				id: '35',
				name: '12|1  -  Internet Services|Internet Access',
			});
		},
		handleEntityDelta({ entityDelta, formFieldValue }) {
			if (entityDelta?.pricingType === 'Non Pooled') {
				this.clearPricingType(entityDelta);
			}
			if (
				entityDelta !== undefined &&
				this.pricePlanMrc !== null &&
				entityDelta[formFieldValue] !== this.pricePlanMrc[formFieldValue]
			) {
				if (
					this.pricePlanMrc[formFieldValue] === undefined &&
					entityDelta[formFieldValue] === null
				) {
					return;
				}
				this.payload = cloneDeep(entityDelta);
			}
		},
		handleEntityUpdated({ formFieldValue, entity }) {
			if (entity?.pricingType === 'Non Pooled') {
				this.clearPricingType(entity);
			}
			if (isEmpty(entity.thresholdValueAttribute)) {
				this.$refs.entityForm.simpleDeleter('unitOfMeasurement');
			}
			if (entity?.mrcAggregationType === this.MRC_TIER_PRICING) {
				this.$refs.entityForm.simpleSetter('mrc', 0);
			}
			if (entity.pricingType === PRICING_CATEGORY.TIER_PRICING) {
				if (this.isITAPartner()) {
					this.$refs.entityForm.editFieldConfiguration(
						'thresholdValueAttribute',
						'filterExpression',
						'(value!="SubscriberUsage")',
						false
					);
				}
				this.$refs.entityForm.simpleSetter('chargeAppliedAttribute', 'Charging Rate');
			}

			if (formFieldValue === 'pricePlanCategory') {
				if (entity.pricePlanCategory?.name === MRC_PRICE_CATEGORIES.ACCESS_FEE) {
					this.clearMrcForAccessFee(true);
				} else {
					this.clearMrcForAccessFee(false);
				}
			}

			this.entity = cloneDeep(entity);
		},
		handleInputEntity(entity) {
			if (entity?.pricingType === 'Non Pooled') {
				EventBus.$emit('global-error', this.$t('app.error.NON_POOLING_RESTRICTION'));
				this.clearPricingType(entity);
			}
			if (entity !== undefined && entity.pricingType) {
				this.showTableForm = entity.pricingType === PRICING_CATEGORY.TIER_PRICING;
			}
		},
		handleCellValueChange(cellValue) {
			if (!isEmpty(cellValue)) {
				if (isEmpty(this.cellValue)) this.cellValue = this.tierPricing;

				// Verifies if array lengths are the same
				if (cellValue.length > this.cellValue.length) {
					this.cellValue.push(cellValue[cellValue.length - 1]);
				}
				if (cellValue.length < this.cellValue.length) {
					this.cellValue.splice(this.cellValue.length - 1);
				}
				cellValue.forEach((cell, index) => {
					// Parses the value to int to avoid all possibilities of the user adding float values to the range field
					cell.to = parseInt(cell.to);

					// Changes the number to positive if the user inputs a negative number
					if (cell.to < 0) {
						cell.to = cell.from + 1;
					}
					if (cell.amount < 0) cell.amount = 0;

					if (cell.to !== this.cellValue[index].to) {
						if (cellValue[index + 1]) {
							cellValue[index + 1].from = cell.to;
							cellValue[index + 1].to = null;
						}
						let slicedCells = cellValue.slice(index + 1);
						if (slicedCells?.length) {
							slicedCells.forEach((c) => {
								if (c.from < cell.to) {
									c.from = null;
									c.to = null;
								}
							});
						}
					}
					this.cellValue[index] = { ...this.cellValue[index], ...cell };
				});
				return;
			}
			this.cellValue = null;
		},
		handleResetMrcEntities() {
			this.$refs.entityForm.handleResetEntityDelta();
			this.payload = null;
			this.cellValue = null;
		},
		prepareMrcPayload() {
			const defaultValues = this.$refs?.entityForm?.entity;
			const mrcFormPayload = this.computedEntity ?? defaultValues ?? {};
			let result = {};

			if (isEmpty(mrcFormPayload) && !this.cellValue) {
				return result;
			}

			if (!isEmpty(mrcFormPayload)) {
				result = {
					...this.pricePlanMrc,
					...mrcFormPayload,
				};
			} else {
				result = {
					...this.pricePlanMrc,
				};
			}

			const isTierPricing = result.pricingType === PRICING_CATEGORY.TIER_PRICING;

			if (isTierPricing && !this.isUserAllowedToChangeForm(PERMISSION_KEYS_ENUM.TIER_PRICING_MRC)) {
				result.tierPricing = this.tierPricing;
				result.mrc = {
					...result.mrc,
					tierPricing: this.tierPricing,
					chargeAppliedAttribute: result.chargeAppliedAttribute,
					unitOfMeasurement: result.unitOfMeasurement,
					thresholdValueAttribute: result.thresholdValueAttribute,
					pricePlanCategory: result.pricePlanCategory,
					taxCategory: result.taxCategory,
					pricingType: result.pricingType,
				};
			} else if (isTierPricing) {
				if (this.cellValue?.length) {
					result.tierPricing = this.cellValue;
					result.mrc = { ...result.mrc, tierPricing: this.cellValue };
				} else {
					result.mrc = { ...result.mrc, tierPricing: this.tierPricing };
					result.tierPricing = this.tierPricing;
				}

				result.mrc = {
					...result.mrc,
					chargeAppliedAttribute: result.chargeAppliedAttribute,
					unitOfMeasurement: result.unitOfMeasurement,
					thresholdValueAttribute: result.thresholdValueAttribute,
					pricingType: result.pricingType,
					pricePlanCategory: result.pricePlanCategory,
					taxCategory: result.taxCategory,
				};

				// Clear null values from tier pricing
				if (this.isTierPricingNull(result.tierPricing)) {
					result = omit(result, ['tierPricing']);
				}
			} else {
				if (!this.isPricePlanTypeNBIOT) {
					result = {
						mrc: omit(result, [
							'chargeAppliedAttribute',
							'thresholdValueAttribute',
							'unitOfMeasurement',
							'tierPricing',
							'usageThreshold',
						]),
					};
				} else {
					[this.configurationOffering?.pricePlanType, this.upsertPricePlan?.pricePlanType].includes(
						PRICE_PLAN_CONFIGURATION_TYPE.MONTHLY_TYPE
					)
						? (result = {
								mrc: omit(result, [
									'unitOfMeasurement',
									'thresholdValueAttribute',
									'usageThreshold',
									'usageThresholdUnit',
								]),
						  })
						: (result = {
								mrc: result,
						  });
				}
			}

			if (result.mrc && this.isTierPricingNull(result.mrc.tierPricing)) {
				result.mrc = omit(result.mrc, ['tierPricing']);
			}

			return result;
		},
		getDefaultAggregrationByPartnerCategory(categoryName) {
			if (categoryName === 'MVNO' || categoryName === 'MVNO IoT') return 'DailyAverageSubCount';
			else return 'SubscriberLevel';
		},
		clearMrcForAccessFee(isAccessFeeCategory) {
			let payload = {
				...this.getChangeSetPayloadByActionAndId(
					this.pricePlanId,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN
				),
				isAccessFeeCategory,
			};
			this.$store.dispatch('changeRequest/updateChangeSetAction', {
				action: WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
				payload,
			});
		},
		isITAPartner() {
			const upsertPartner = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
			return upsertPartner?.itaPartner || this.getCurrentPartner?.itaPartner;
		},
		showDialog() {
			this.deleteEntityDialogVisible = true;
		},
		hideDialog() {
			this.deleteEntityDialogVisible = false;
		},
		onDeleteClick() {
			this.entity = null;
			this.pricePlanMrc = null;
			this.cellValue = null;

			this.$store.dispatch('changeRequest/deletePricePlanType', {
				type: PRICE_PLAN_TYPE.MRC,
				id: this.pricePlanId,
			});

			//Needed to trigger Vue2 reactivity to force update tierPricing property
			const newPayloadValue = this.getChangeSetPayloadByActionAndId(
				this.pricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN
			);
			this.upsertPricePlan = { ...newPayloadValue };
			this.hideDialog();
		},
		isTierPricingNull(tierPricingData) {
			return (
				tierPricingData?.findIndex(
					(tier, index) =>
						tier.amount === null ||
						tier.from === null ||
						(tier.to === null && tierPricingData.length - 1 !== index) ||
						isNaN(tier.amount) ||
						isNaN(tier.from) ||
						(isNaN(tier.to) && tierPricingData.length - 1 !== index)
				) !== -1
			);
		},
		checkPayloadValue(formField) {
			this.$nextTick(() => {
				if (this.pricePlanId) {
					if (this.payload?.hasOwnProperty(formField)) {
						return this.payload[formField] || '';
					} else {
						return this.upsertPricePlan?.mrc?.[formField] || '';
					}
				}
			});
		},
		clearPricingType(entity) {
			entity.pricingType = null;
			if (this.pricePlanMrc?.hasOwnProperty('pricingType')) this.pricePlanMrc.pricingType = null;
		},
	},
};
</script>

<style scoped></style>
