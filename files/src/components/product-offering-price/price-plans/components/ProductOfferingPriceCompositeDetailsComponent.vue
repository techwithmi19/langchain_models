<template>
	<div v-if="computedDetails" class="pa-2">
		<entity-flat-list-header
			single-column
			headers-name="headersProdOfferingPriceChargeCompositeDetails"
			:entity="computedDetails"
		/>
	</div>
	<div v-else class="">
		<!--		{{ $t('app.label.NO_ADDITIONAL_DETAILS') }}-->
		<v-card class="elevation-0 pa-2" @click="$emit('select')">
			{{ $t('app.label.CLICK_TO_CREATE_PRICE_COMPOSITE_DETAILS') }}
		</v-card>
	</div>
</template>

<script>
import { chargeTypeMap } from '@/components/product-offering-price/ProductOfferingPriceUtils';
import { mapGetters } from 'vuex';
import EntityFlatListHeader from '@/components/commons/EntityFlatListHeader';

export default {
	name: 'ProductOfferingPriceCompositeDetailsComponent',
	components: { EntityFlatListHeader },
	props: {
		pricePlan: {
			type: Object,
		},
		priceComposite: {
			type: Object,
		},
		priceChargeTypeDefinition: {
			type: Object,
		},
	},
	computed: {
		computedDetails() {
			return this.priceComposite?.['priceCompositeDetails']?.find(
				(el) => el['chargeType'] === chargeTypeMap[this.priceChargeTypeDefinition.value]
			);
		},
	},
};
</script>

<style scoped></style>
