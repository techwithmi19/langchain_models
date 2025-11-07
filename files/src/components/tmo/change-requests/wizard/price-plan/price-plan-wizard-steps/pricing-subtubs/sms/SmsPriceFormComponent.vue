<template>
	<div class="tmo-data-price-component">
		<sms-price-form-modify-mode-component
			v-if="isModifyPricePlan"
			:partner-price-plan="partnerPricePlan"
			:is-mid-cycle-rerates="isMidCycleRerates"
			@disabledNext="$emit('disabledNext', $event)"
		/>
		<sms-price-form-create-mode-component v-else ref="createSms" />
	</div>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
	name: 'SmsPriceFormComponent',
	components: {
		SmsPriceFormCreateModeComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/sms/create/SmsPriceFormCreateModeComponent'
			),
		SmsPriceFormModifyModeComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/sms/modify/SmsPriceFormModifyModeComponent'
			),
	},
	props: {
		partnerPricePlan: {
			type: Object,
		},
		isMidCycleRerates: {
			type: Boolean,
			default: false,
		},
	},
	computed: {
		...mapGetters('pricing', ['isModifyPricePlan']),
	},
	methods: {
		createPricePayload() {
			const formRef = this.$refs.createSms;
			if (formRef) return formRef.createPricePayload();
		},
		resetEntityDelta() {
			const formRef = this.$refs.createSms;
			if (formRef) formRef.resetEntityDelta();
		},
	},
};
</script>

<style scoped></style>
