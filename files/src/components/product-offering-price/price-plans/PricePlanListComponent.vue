<template>
	<product-offering-price-one-time-plan-list-component
		v-if="productOffering && productOffering.productOfferingTemplate.isOneTimeOffering"
		:product-offering="productOffering"
		:product-offering-id="productOffering.id"
	/>
	<product-offering-price-plan-list-component
		v-else-if="productOffering && !productOffering.productOfferingTemplate.isOneTimeOffering"
		:product-offering="productOffering"
		:product-offering-id="productOffering.id"
	/>
</template>

<script>
import ProductOfferingPricePlanListComponent from '@/components/product-offering-price/price-plans/ProductOfferingPricePlanListComponent';
import ProductOfferingPriceOneTimePlanListComponent from '@/components/product-offering-price/price-plans/ProductOfferingPriceOneTimePlanListComponent';

export default {
	name: 'PricePlanListComponent',
	components: {
		ProductOfferingPriceOneTimePlanListComponent,
		ProductOfferingPricePlanListComponent,
	},
	props: {
		productOffering: {
			type: Object,
		},
	},
};
</script>

<style scoped></style>
