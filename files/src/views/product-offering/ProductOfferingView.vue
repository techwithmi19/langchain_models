<template>
	<product-offering-view-component :id="id" :change-request-id="changeRequestId" />
</template>
<script>
import ProductOfferingViewComponent from '../../components/product-offering/ProductOfferingViewComponent';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'ProductOfferingView',
	components: {
		ProductOfferingViewComponent,
	},
	props: {
		id: {
			type: String,
		},
		changeRequestId: {
			type: String,
		},
	},
	data() {
		return {
			routeFullPath: null,
		};
	},
	created() {
		this.routeFullPath = this.$route.fullPath;
		EventBus.$on('remove-global-tab', (event) => {});
	},
};
</script>

<style scoped></style>
