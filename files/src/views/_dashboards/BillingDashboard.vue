<template>
	<dashboard-with-routed-tabs type="billingDashboard" :level="2" />
</template>

<script>
import DashboardWithRoutedTabs from '@/components/commons/utils/DashboardWithRoutedTabs';

export default {
	name: 'BillingDashboard',
	components: { DashboardWithRoutedTabs },
};
</script>
