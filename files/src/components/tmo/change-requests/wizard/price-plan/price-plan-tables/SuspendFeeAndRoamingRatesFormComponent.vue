<template>
	<div v-if="!hasDormancyFee || (hasDormancyFee && hasSuspendFee)">
		<suspend-fee-and-roaming-rates-modify-mode-component
			v-if="partner && partner.id"
			ref="suspendFeeRoamingRatesForm"
		/>
		<suspend-fee-and-roaming-rates-create-mode-component v-else ref="suspendFeeRoamingRatesForm" />
	</div>
	<div v-else>
		<entity-banner
			class="mb-2"
			:banner-text="$t(`app.notification.DORMANCY_FEE_EXISTS_ALERT`)"
			:icon="globalIcons.label.alert"
			:icon-color="'#FFB02E'"
			:banner-color="'#FFF4CC'"
			banner-width="100%"
		>
		</entity-banner>
	</div>
</template>

<script>
export default {
	name: 'SuspendFeeAndRoamingRatesFormComponent',
	components: {
		SuspendFeeAndRoamingRatesCreateModeComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/SuspendFeeAndRoamingRatesCreateModeComponent'
			),
		SuspendFeeAndRoamingRatesModifyModeComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/SuspendFeeAndRoamingRatesModifyModeComponent'
			),
		EntityBanner: () => import('@/components/commons/EntityBanner.vue'),
	},
	props: {
		partner: {
			type: Object,
		},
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
