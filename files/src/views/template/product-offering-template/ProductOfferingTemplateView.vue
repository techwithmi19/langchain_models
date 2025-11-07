<template>
	<product-offering-template-view-component :id="id" :change-request-id="changeRequestId" />
</template>

<script>
import ProductOfferingTemplateViewComponent from '@/components/product-offering-template/ProductOfferingTemplateViewComponent';

export default {
	name: 'ProductOfferingTemplateView',
	components: {
		ProductOfferingTemplateViewComponent,
	},
	props: {
		id: {
			type: String,
		},
		changeRequestId: {
			type: String,
		},
	},
};
</script>

<style scoped></style>
