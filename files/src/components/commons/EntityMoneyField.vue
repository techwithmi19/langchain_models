<template>
	<span> {{ `${computedValue}${computedSuffix ? computedSuffix : ''}` }} </span>
</template>

<script>
import get from 'lodash-es/get';
import { mapGetters } from 'vuex';

const currencyFormatter = (value, locale, currency) => {
	return new Intl.NumberFormat(locale, {
		style: 'currency',
		currency: currency,
		minimumFractionDigits: value.toString().split('.')[1]?.length || 2,
	});
};

const DEFAULT_CURRENCY = 'USD';

export default {
	name: 'EntityMoneyField',
	props: {
		// eslint-disable-next-line vue/require-prop-types
		value: {},
		currency: {
			type: String,
		},
		suffix: {
			type: String,
		},
		suffixKey: {
			type: String,
		},
		definition: {
			type: Object,
		},
		entity: {
			type: Object,
		},
	},
	computed: {
		...mapGetters('catalog', {
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
		computedValue() {
			if (this.value === 'none') return this.value;

			const currency = this.currency || this.computedCurrency || DEFAULT_CURRENCY;
			try {
				return currencyFormatter(this.value, this.$i18n.locale, currency).format(this.value);
			} catch (e) {
				//fallback for tests with random text as currency
				return this.value;
			}
		},
		computedCurrency() {
			if (this?.definition?.currencyKey) {
				return this.getStoreReferenceValue(
					'currencies',
					get(this.entity, this.definition.currencyKey)
				)?.name;
			}

			return null;
		},
		computedSuffix() {
			if (this.suffix) {
				return this.suffix;
			}
			if (this?.definition?.moneySuffixKey) {
				switch (get(this.entity, this.definition.moneySuffixKey, '')) {
					case 'MONTHLY_CHARGE':
						return '/mo';
					case 'DAILY_CHARGE':
						return '/d';
					case 'QUARTERLY_CHARGE':
						return '/q';
					case 'YEARLY_CHARGE':
						return '/an';
					default:
						return null;
				}
			}
			return null;
		},
	},
};
</script>

<style scoped></style>
