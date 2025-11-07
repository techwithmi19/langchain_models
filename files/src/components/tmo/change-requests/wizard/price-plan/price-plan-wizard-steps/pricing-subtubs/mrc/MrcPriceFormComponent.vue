<template>
	<mrc-price-form-create-mode-component
		v-if="mode === pricePlanMode.CREATE"
		ref="mrcPriceFormCreateMode"
		:price-plan-id="getPricePlanId"
		:configurationOffering="configurationOffering"
	/>

	<mrc-price-form-modify-mode-component
		v-else-if="mode === pricePlanMode.MODIFY"
		:price-plan-id="getPricePlanId"
		:partner-price-plan="partnerPricePlan"
		@disabledNext="$emit('disabledNext', $event)"
	/>
</template>

<script>
import { PRICE_PLAN_MODE } from '@/utils/mixins/enums/price/pricePlansEnum';
import MrcPriceFormModifyModeComponent from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/mrc/modify/MrcPriceFormModifyModeComponent';
import MrcPriceFormCreateModeComponent from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/mrc/create/MrcPriceFormCreateModeComponent';
import { mapGetters } from 'vuex';

export default {
	name: 'MrcPriceFormComponent',
	components: { MrcPriceFormModifyModeComponent, MrcPriceFormCreateModeComponent },
	props: {
		configurationOffering: {
			type: Object,
		},
		partnerPricePlan: {
			type: Object,
		},
	},
	data() {
		return {
			mode: PRICE_PLAN_MODE.CREATE,
			pricePlanMode: { ...PRICE_PLAN_MODE },
		};
	},
	computed: {
		...mapGetters('pricing', ['getPricePlanId', 'isModifyPricePlan']),
	},
	created() {
		this.mode = this.isModifyPricePlan ? PRICE_PLAN_MODE.MODIFY : PRICE_PLAN_MODE.CREATE;
	},
};
</script>

<style scoped></style>
