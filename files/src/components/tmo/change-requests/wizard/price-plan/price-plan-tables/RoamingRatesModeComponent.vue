<template>
	<div>
		<roaming-rates-create-mode-component ref="roamingRatesForm" />
	</div>
</template>

<script>
export default {
	name: 'RoamingRatesModeComponent',
	components: {
		RoamingRatesCreateModeComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/RoamingRatesCreateModeComponent'
			),
	},
	props: {
		hasDormancyFee: {
			type: Boolean,
		},
		hasSuspendFee: {
			type: Boolean,
		},
	},
	methods: {},
};
</script>

<style scoped></style>
