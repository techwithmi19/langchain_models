<template>
	<div v-frag>
		<slot :prices="prices" :productOffering="productOffering">
			<div
				v-for="price in prices"
				:key="price.id"
				class="d-flex flex-column justify-center align-end text-right ma-1"
			>
				<template v-if="price['amount']" class="mb-1 text-right">
					<entity-money-field v-model="price['amount']" :currency="price['currency']['name']" />
				</template>
				<template v-else-if="price['isNoCharge']">
					<v-icon color="black">{{ globalIcons.actions.remove }}</v-icon>
				</template>
				<template v-else>
					{{ $t('app.label.UNDEFINED') }}
				</template>
				<div class="overline blue-grey--text text-right">
					{{ price['priceSpecificationName'] }}
				</div>
			</div>
		</slot>
	</div>
</template>

<script>
import { prepareAndExecuteGraphQLQuery } from '@/utils/graphql/GraphQLQueryGeneration';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import { EntityRouteResolver } from '@/utils/TypeRouteList';
import EntityMoneyField from '../commons/EntityMoneyField';
import { mapGetters } from 'vuex';

export default {
	name: 'ProductOfferingPriceShortSummaryComponent',
	components: { EntityMoneyField },
	props: {
		productOffering: {
			type: Object,
		},
		selectionFetchMode: {
			type: String,
		},
		selectionFetchModeId: {
			type: String,
		},

		pricesOverride: {
			type: Array,
		},
	},
	data() {
		return {
			prices: [],
		};
	},
	computed: {
		...mapGetters('catalog', {
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
		route() {
			return EntityRouteResolver.prepareRoute(this.productOffering);
		},
	},
	watch: {
		productOffering: {
			handler(newValue, oldValue) {
				if (!this.pricesOverride) {
					this.fetch(newValue.id);
				} else {
					this.handleProductOfferingChange({ prodOfferingPriceChargeKey: this.pricesOverride });
				}
			},
			deep: true,
			immediate: true,
		},
		pricesOverride: {
			handler(newValue, oldValue) {
				this.handleProductOfferingChange({ prodOfferingPriceChargeKey: newValue });
			},
			deep: true,
		},
	},
	methods: {
		fetch(productOfferingId) {
			prepareAndExecuteGraphQLQuery(
				ConfigurationFactory.get('listProductOfferingPriceShortSummary', 'ui')['query'],
				'temporal',
				null,
				this.selectionFetchMode,
				this.selectionFetchModeId,
				true,
				productOfferingId
			).then((response) => {
				this.handleProductOfferingChange(response['data'][0]);
			});
		},
		handleProductOfferingChange(productOffering) {
			this.prices = [];
			if (productOffering['prodOfferingPriceChargeKey']) {
				for (let priceKey of productOffering['prodOfferingPriceChargeKey']) {
					let pk = {};
					if (priceKey['isDefault'] === true) {
						pk['id'] = priceKey.id;
						pk['priceSpecificationName'] = priceKey['prodOfferingPriceSpecification'][0]['name'];
						pk['currency'] = this.getStoreReferenceValue('Currency', priceKey['currencyId']);
						if (priceKey['prodOfferingPriceChargeItem']) {
							for (let priceItem of priceKey['prodOfferingPriceChargeItem']) {
								if (
									!priceItem['appliedFrom'] ||
									Date.parse(priceItem['appliedFrom']) < Date.now()
								) {
									pk['amount'] = priceItem['amount'];
									pk['isNoCharge'] = priceItem['isNoCharge'];
								} else {
									continue;
								}
							}
						} else {
							continue;
						}
						this.prices.push(pk);
					}
				}
			}
		},
	},
};
</script>

<style scoped></style>
