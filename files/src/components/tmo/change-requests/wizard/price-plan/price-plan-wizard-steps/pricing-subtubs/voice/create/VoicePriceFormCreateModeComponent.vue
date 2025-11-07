<template>
	<price-plan-type-wrapper
		ref="genericPriceComponent"
		details-fields-name-override="formVoicePricePlan"
		dialog-details-fields-name="formVoicePricing"
		:pricing-type="PRICE_TYPE"
		:input-entity="pricePlanData"
		:tab-restriction="TAB_RESTRICTION_VOICE"
		@entity-updated="handleEntityUpdated"
		@cellValueChange="handleCellValueChange"
		@entity-updated-delta="handleEntityUpdatedDelta"
		@delete="onDelete"
	/>
</template>

<script>
import PricePlanTypeWrapper from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/components/PricePlanTypeWrapper';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import {
	PRICE_PLAN_TYPE,
	PRICING_CATEGORY,
	PRICING_TYPE,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { cloneDeep, isEmpty } from 'lodash-es';
import { mapGetters } from 'vuex';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

export default {
	name: 'VoicePriceFormCreateModeComponent',
	components: { PricePlanTypeWrapper },
	data() {
		return {
			entity: null,
			entityDelta: null,
			cellValue: null,
			PRICE_TYPE: PRICE_PLAN_TYPE.VOICE,
			TAB_RESTRICTION_VOICE: TAB_RESTRICTION_KEYS.VOICE,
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
			this.refreshProp;
			const { voice } = this.computedPricePlanById;

			if (this.isNewDataPricePlan || voice == null) return {};

			if (PRICING_CATEGORY.STANDARD_PRICING === voice.pricingCategory) {
				const { pricingCategory, pricing } = voice;
				return cloneDeep({ pricingCategory, pricing });
			}

			const dataForm = {
				pricingCategory: voice.pricingCategory,
				validFrom: voice.validFrom,
				thresholdValueAttribute: voice.thresholdValueAttribute,
				chargeAppliedAttribute: voice.chargeAppliedAttribute,
				unitOfMeasurement: voice.unitOfMeasurement,
				scalarRounding: voice.scalarRounding,
				scalarRoundingValue: voice.scalarRoundingValue,
				scalarRoundingUnit: voice.scalarRoundingUnit,
				costRounding: voice.costRounding,
			};

			return cloneDeep({
				form: { ...dataForm },
				pricingCategory: voice.pricingCategory,
				tierPricing: voice.tierPricing,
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
				pricingCategory: PRICING_TYPE.TIER_PRICING,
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
