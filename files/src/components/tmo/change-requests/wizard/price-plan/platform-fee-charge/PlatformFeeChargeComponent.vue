<template>
	<div>
		<PlatformFeeChargeCreateComponent
			ref="form"
			:editPlatformFeePricing="editPlatformFeePricing"
			:partner="partner"
			@validateEntityForm="validateEntityForm"
		></PlatformFeeChargeCreateComponent>
	</div>
</template>

<script>
export default {
	name: 'PlatformFeeChargeComponent',
	components: {
		PlatformFeeChargeCreateComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/platform-fee-charge/PlatformFeeChargeCreateComponent'
			),
	},
	props: {
		editPlatformFeePricing: {
			type: Object,
		},
		partner: {
			type: Object,
		},
	},
	methods: {
		validateEntityForm(value) {
			this.$emit('validateEntityForm', value);
		},
	},
};
</script>

<style scoped></style>
