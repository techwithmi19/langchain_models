<template>
	<div><ServiceFeeChargeCreateComponent ref="form"></ServiceFeeChargeCreateComponent></div>
</template>

<script>
export default {
	name: 'ServiceFeeChargeModifyComponent',
	components: {
		ServiceFeeChargeCreateComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/service-fee-charge/ServiceFeeChargeCreateComponent'
			),
	},
};
</script>

<style scoped></style>
