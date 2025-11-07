<template>
	<v-menu
		v-if="computedPriceValue !== null && computedPriceValue !== undefined"
		offset-y
		:nudge-right="32"
		open-on-hover
	>
		<template v-slot:activator="{ on }">
			<!--			<v-chip label color="white" style="width: 100%" v-on="on" @click="$emit('select')">-->
			<!--			<div class="flex-grow-1 d-flex flex-column" v-on="on">-->
			<div class="flex-grow-1 d-flex flex-row align-center justify-space-between" v-on="on">
				<v-btn icon @click="$emit('select')">
					<v-icon v-if="computedCompositePriceOverridable" size="15" color="primary">
						{{ globalIcons.actions.editCircle }}
					</v-icon>
					<v-icon v-else size="15">{{ globalIcons.label.menu }}</v-icon>
				</v-btn>
				<entity-money-field
					class="body-2 ml-2"
					:value="computedPriceValue"
					:currency="computedCurrency"
					:suffix="computedPriceSuffix"
				/>
			</div>
			<!--			</div>-->
			<!--			</v-chip>-->
		</template>
		<v-card class="inner-card-shadow pa-2" width="350">
			<product-offering-price-composite-details-component
				:price-plan="pricePlan"
				:price-composite="computedPriceComposite"
				:price-charge-type-definition="priceAmountDefinition"
				@select="$emit('select')"
			/>
		</v-card>
	</v-menu>
	<div v-else-if="computedPriceAmountModifier === 'NO_CHARGE'" class="pigeon--text flex-grow-1">
		<!--		<span>{{ $t('app.label.NO_CHARGE') }}</span>-->
		<!-- eslint-disable-next-line -->
		<span>&mdash;</span>
	</div>
	<span v-else class="pigeon--text flex-grow-1">
		<span>
			{{ $t('app.label.ERROR') }}
		</span>
	</span>
</template>

<script>
import EntityMoneyField from '@/components/commons/EntityMoneyField';
import {
	chargeTypeMap,
	chargeTypeRequiresSuffix,
	getPriceAmountSuffix,
	getPriceCompositeDetails,
} from '@/components/product-offering-price/ProductOfferingPriceUtils';
import ProductOfferingPriceCompositeDetailsComponent from '@/components/product-offering-price/price-plans/components/ProductOfferingPriceCompositeDetailsComponent';
import get from 'lodash-es/get';
import { mapGetters } from 'vuex';

export default {
	name: 'ProductOfferingPriceCompositeQuantityModifierAmountRender',
	components: { ProductOfferingPriceCompositeDetailsComponent, EntityMoneyField },
	props: {
		quantityModifier: {
			type: Object,
		},
		priceComposites: {
			type: Array,
		},
		pricePlan: {
			type: Object,
		},
		priceAmountDefinition: {
			type: Object,
		},
	},
	computed: {
		...mapGetters('catalog', {
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
		computedPriceComposite() {
			return this.priceComposites?.find(
				(el) => el.id === this.quantityModifier['prodOfferingPriceChargeCompositeId']
			);
		},
		computedPriceValue() {
			return get(this.quantityModifier, this.priceAmountDefinition.value);
		},
		computedPriceAmountModifier() {
			return get(this.quantityModifier, this.priceAmountDefinition.amountTypeValue);
		},
		computedCurrency() {
			return this.getStoreReferenceValue('Currency', this.pricePlan.currencyId)?.name;
		},
		computedCompositePriceDetails() {
			return this.computedPriceComposite?.['priceCompositeDetails']?.find(
				(el) => el['chargeType'] === chargeTypeMap[this.priceAmountDefinition.value]
			);
		},
		computedCompositePriceOverridable() {
			return !!this.computedCompositePriceDetails?.overrideType;
		},
		computedPriceSuffix() {
			if (chargeTypeRequiresSuffix.includes(this.priceAmountDefinition.value)) {
				return getPriceAmountSuffix(get(this.computedPriceComposite, 'recurringChargeType'));
			} else {
				return null;
			}
		},
	},
};
</script>

<style scoped></style>
