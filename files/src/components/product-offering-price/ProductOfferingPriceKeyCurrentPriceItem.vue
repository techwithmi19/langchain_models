<template>
	<div>
		<slot
			name="priceItem"
			:priceItem="computedCurrentPriceItem"
			:currency="computedCurrency"
			:amount="computedAmount"
			:currencyName="computedCurrencyName"
		>
			<template v-if="computedCurrentPriceItem">
				<span v-if="computedCurrentPriceItem['isNoCharge']"></span>
				<entity-money-field v-else :value="computedAmount" :currency="computedCurrencyName" />
			</template>

			<span v-else>{{ $t('app.label.NO_CURRENT_PRICE_ITEM') }}</span>
		</slot>
	</div>
</template>

<script>
import { getCurrentPriceItem } from '@/components/product-offering-price/ProductOfferingPriceUtils';
import EntityMoneyField from '@/components/commons/EntityMoneyField';
import { mapGetters } from 'vuex';

export default {
	name: 'ProductOfferingPriceKeyCurrentPriceItem',
	components: { EntityMoneyField },
	props: {
		priceKeyId: {
			type: String,
		},
		currencyId: {
			type: String,
		},
		priceItems: {
			type: Array,
		},
	},
	computed: {
		...mapGetters('catalog', {
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
		computedCurrency() {
			if (this.currencyId) {
				return this.getStoreReferenceValue('Currency', this.currencyId)?.name;
			} else {
				return null;
			}
		},
		computedCurrentPriceItem() {
			return getCurrentPriceItem(this.priceItems, this.priceKeyId, this.$moment)?.[0];
		},
		computedAmount() {
			return this.computedCurrentPriceItem?.amount;
		},
		computedCurrencyName() {
			return this.computedCurrency?.name;
		},
	},
};
</script>

<style scoped></style>
