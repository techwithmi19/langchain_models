<template>
	<div class="px-2">
		<inner-tabs-header v-model="toggle" :items="toggleItems" />
		<div class="pt-4">
			<template v-if="toggle === 'details'">
				<product-offering-price-plan-list-price-composites-component
					:price-plan="pricePlan"
					@refresh="$emit('refresh')"
				/>
			</template>
			<template v-if="toggle === 'allowances'">
				<product-offering-price-plan-allowances-list-component
					:price-plan="pricePlan"
					@refresh="$emit('refresh')"
				/>
			</template>
		</div>
	</div>
</template>

<script>
import ProductOfferingPricePlanListPriceCompositesComponent from '@/components/product-offering-price/price-plans/components/ProductOfferingPricePlanListPriceCompositesComponent';
import InnerTabsHeader from '@/components/commons/utils/InnerTabsHeader';
import ProductOfferingPricePlanAllowancesListComponent from '@/components/product-offering-price/price-plans/components/ProductOfferingPricePlanAllowancesListComponent';

export default {
	name: 'ProductOfferingPricePlanListContentComponent',
	components: {
		ProductOfferingPricePlanAllowancesListComponent,
		InnerTabsHeader,
		ProductOfferingPricePlanListPriceCompositesComponent,
	},
	props: {
		pricePlan: {
			type: Object,
		},
	},
	data() {
		return {
			toggle: 'details',
			toggleItems: [
				{ value: 'details', text: 'Details' },
				{ value: 'allowances', text: 'Allowances', disabled: true },
			],
		};
	},
};
</script>

<style scoped></style>
