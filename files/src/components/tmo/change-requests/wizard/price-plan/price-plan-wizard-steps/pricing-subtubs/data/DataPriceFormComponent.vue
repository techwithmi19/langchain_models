<template>
	<div class="tmo-data-price-component">
		<data-price-form-modify-mode-component
			:partner-price-plan="partnerPricePlan"
			v-if="isModifyPricePlan"
			:is-mid-cycle-rerates="isMidCycleRerates"
			@disabledNext="$emit('disabledNext', $event)"
		/>
		<data-price-form-create-mode-component v-else ref="createData" />
	</div>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
	name: 'DataPriceFormComponent',
	components: {
		DataPriceFormCreateModeComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/data/create/DataPriceFormCreateModeComponent'
			),
		DataPriceFormModifyModeComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/data/modify/DataPriceFormModifyModeComponent'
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
			const formRef = this.$refs.createData;
			if (formRef) return formRef.createPricePayload();
		},
		resetEntityDelta() {
			const formRef = this.$refs.createData;
			if (formRef) formRef.resetEntityDelta();
		},
	},
};
</script>

<style scoped></style>
