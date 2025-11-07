<template>
	<div class="tmo-data-price-component">
		<mms-price-form-modify-mode-component v-if="isModifyPricePlan" />
		<mms-price-form-create-mode-component v-else ref="createMms" />
	</div>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
	name: 'MmsPriceFormComponent',
	components: {
		MmsPriceFormCreateModeComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/mms/create/MmsPriceFormCreateModeComponent'
			),
		MmsPriceFormModifyModeComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/mms/modify/MmsPriceFormModifyModeComponent'
			),
	},
	computed: {
		...mapGetters('pricing', ['isModifyPricePlan']),
	},
	methods: {
		createPricePayload() {
			const formRef = this.$refs.createMms;
			if (formRef) return formRef.createPricePayload();
		},
		resetEntityDelta() {
			const formRef = this.$refs.createMms;
			if (formRef) formRef.resetEntityDelta();
		},
	},
};
</script>

<style scoped></style>
