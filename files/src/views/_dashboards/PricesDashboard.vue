<template>
	<dashboard-with-routed-tabs type="pricesDashboard" :level="2" :custom-filter="customTabFilter" />
</template>

<script>
import DashboardWithRoutedTabs from '@/components/commons/utils/DashboardWithRoutedTabs';
import { mapGetters } from 'vuex';

export default {
	name: 'PricesDashboard',
	components: {
		DashboardWithRoutedTabs,
	},
	computed: {
		...mapGetters('config', {
			getDefaultConfigurationValueByName: 'getDefaultConfigurationValueByName',
			getDefaultPricing: 'getDefaultPricing',
		}),
	},
	methods: {
		customTabFilter(tab) {
			if (tab.routeName === 'price-plans') {
				return this.getDefaultPricing === 'both' || this.getDefaultPricing === 'pricePlans';
			}

			if (tab.routeName === 'prices-promotions') {
				return this.getDefaultPricing === 'both' || this.getDefaultPricing === 'pricePlans';
			}

			if (tab.routeName === 'price-keys') {
				return this.getDefaultPricing === 'both' || this.getDefaultPricing === 'granular';
			}
			return true;
		},
	},
};
</script>
