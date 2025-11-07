<template>
	<div>
		<ServiceFeeChargeCreateComponent
			:editServiceFeePricing="editServiceFeePricing"
			:partner="partner"
			ref="form"
			@validateEntityForm="$emit('validateEntityForm', $event)"
		></ServiceFeeChargeCreateComponent>
	</div>
</template>

<script>
export default {
	name: 'ServiceFeeChargeComponent',
	components: {
		ServiceFeeChargeCreateComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/service-fee-charge/ServiceFeeChargeCreateComponent'
			),
	},
	props: {
		editServiceFeePricing: {
			type: Object,
		},
		partner: {
			type: Object,
		},
	},
};
</script>

<style scoped></style>
