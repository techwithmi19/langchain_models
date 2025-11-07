<template>
	<price-plan-type-wrapper
		ref="genericPriceComponent"
		details-fields-name-override="formDataPricePlan"
		dialog-details-fields-name="formDataPricing"
		:pricing-type="PRICE_TYPE"
		:input-entity="pricePlanData"
		:tab-restriction="TAB_RESTRICTION_DATA"
		@entity-updated="handleEntityUpdated"
		@cellValueChange="handleCellValueChange"
		@entity-updated-delta="handleEntityUpdatedDelta"
		@delete="onDelete"
	/>
</template>

<script>
import PricePlanTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PricePlanTypeWrapper';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { PRICE_PLAN_TYPE, PRICING_CATEGORY } from '@/utils/mixins/enums/price/pricePlansEnum';
import { cloneDeep, isEmpty } from 'lodash-es';
import { mapGetters } from 'vuex';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

export default {
	name: 'DataPriceFormCreateModeComponent',
	components: { PricePlanTypeWrapper },
	data() {
		return {
			entity: null,
			cellValue: null,
			entityDelta: null,
			PRICE_TYPE: PRICE_PLAN_TYPE.DATA,
			refreshProp: 0,
			TAB_RESTRICTION_DATA: TAB_RESTRICTION_KEYS.DATA,
		};
	},
	computed: {
		...mapGetters('changeRequest', ['getChangeSetPayloadByActionAndId']),
		...mapGetters('pricing', ['getPricePlanId', 'isModifyPricePlan']),
		computedPricePlanById() {
			return (
				this.getChangeSetPayloadByActionAndId(
					this.getPricePlanId,
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN
				) ?? {}
			);
		},
		isNewDataPricePlan() {
			return isEmpty(this.computedPricePlanById[this.PRICE_TYPE]) && !this.isModifyPricePlan;
		},
		pricePlanData() {
			this.refreshProp;
			const { data } = this.computedPricePlanById;
			if (this.isNewDataPricePlan || data == null) {
				if (this.cellValue?.length) {
					return { tierPricing: this.cellValue };
				}
				return {};
			}
			if (PRICING_CATEGORY.STANDARD_PRICING === data.pricingCategory) {
				const { pricingCategory, pricing } = data;
				return cloneDeep({ pricingCategory, pricing });
			}

			const dataForm = {
				pricingCategory: data.pricingCategory,
				validFrom: data.validFrom,
				thresholdValueAttribute: data.thresholdValueAttribute,
				chargeAppliedAttribute: data.chargeAppliedAttribute,
				unitOfMeasurement: data.unitOfMeasurement,
				scalarRounding: data.scalarRounding,
				scalarRoundingValue: data.scalarRoundingValue,
				scalarRoundingUnit: data.scalarRoundingUnit,
				costRounding: data.costRounding,
			};

			return cloneDeep({
				form: { ...dataForm },
				pricingCategory: data.pricingCategory,
				tierPricing: data.tierPricing,
			});
		},
	},
	methods: {
		createPricePayload() {
			const entityModel = cloneDeep(this.pricePlanData?.form);
			const defaultValues = this.$refs?.genericPriceComponent?.$refs?.tier?.$refs?.form?.entity;
			const entity = this.entity || this.entityDelta || defaultValues || {};

			if (isEmpty(entity) && isEmpty(this.cellValue)) return {};

			const payload = { ...entityModel, ...entity };

			let result = {
				...payload,
				pricingCategory: this.$refs.genericPriceComponent.selectedPriceCategory,
				tierPricing: this.cellValue ?? this.pricePlanData.tierPricing,
			};

			return cloneDeep({ [this.PRICE_TYPE]: result });
		},
		handleEntityUpdated(entity) {
			this.entity = entity;
		},
		handleEntityUpdatedDelta(entityDelta) {
			this.entityDelta = entityDelta;
		},
		handleCellValueChange(cellValue) {
			this.cellValue = cellValue;
		},
		resetEntityDelta() {
			const formRef = this.$refs.genericPriceComponent;

			if (formRef) formRef.handleResetEntityDelta();

			this.cellValue = null;
		},
		onDelete() {
			this.entity = null;
			this.cellValue = null;
			this.$store.dispatch('changeRequest/deletePricePlanType', {
				type: this.PRICE_TYPE,
				id: this.getPricePlanId,
			});
			this.refreshProp++;
		},
	},
};
</script>

<style scoped></style>
