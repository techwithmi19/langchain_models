<template>
	<price-plan-type-wrapper
		ref="genericPriceComponent"
		details-fields-name-override="formSMSPricePlan"
		dialog-details-fields-name="formSMSPricing"
		:pricing-type="PRICE_TYPE"
		:input-entity="pricePlanData"
		:tab-restriction="TAB_RESTRICTION_SMS"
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
	name: 'SmsPriceFormCreateModeComponent',
	components: { PricePlanTypeWrapper },
	data() {
		return {
			entity: null,
			cellValue: null,
			entityDelta: null,
			PRICE_TYPE: PRICE_PLAN_TYPE.SMS,
			TAB_RESTRICTION_SMS: TAB_RESTRICTION_KEYS.SMS,
			refreshProp: 0,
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
			// REFACTOR
			// This is required to trigger the recalculation in some edge cases when the user deletes the payload
			// This is due to Vue2 known reactivity issues
			this.refreshProp;
			const { sms } = this.computedPricePlanById;

			if (this.isNewDataPricePlan || sms == null) return {};

			if (PRICING_CATEGORY.STANDARD_PRICING === sms.pricingCategory) {
				const { pricingCategory, pricing } = sms;
				return cloneDeep({ pricingCategory, pricing });
			}

			const dataForm = {
				pricingCategory: sms.pricingCategory,
				validFrom: sms.validFrom,
				thresholdValueAttribute: sms.thresholdValueAttribute,
				chargeAppliedAttribute: sms.chargeAppliedAttribute,
				unitOfMeasurement: sms.unitOfMeasurement,
				scalarRounding: sms.scalarRounding,
				scalarRoundingValue: sms.scalarRoundingValue,
				scalarRoundingUnit: sms.scalarRoundingUnit,
				costRounding: sms.costRounding,
			};

			return cloneDeep({
				form: { ...dataForm },
				pricingCategory: sms.pricingCategory,
				tierPricing: sms.tierPricing,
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
