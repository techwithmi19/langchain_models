<template>
	<entity-list
		permission-type="ProdOfferingPriceChargePlanAllowanceUse"
		entity-type="immutable"
		create-button-name="Add"
		create-dialog-title-localization-key="app.label.Add"
		:card-wrapper="false"
		:disable-search="true"
		:enable-draft-tabs="false"
		:pre-filter-query="computedPreFilter"
		:default-values="{
			priceChargePlanId: pricePlan.id,
		}"
	/>
</template>

<script>
import { mapGetters } from 'vuex';
import EntityList from '@/components/commons/EntityList';

export default {
	name: 'ProductOfferingPricePlanAllowancesListComponent',
	components: { EntityList },
	props: {
		pricePlan: {
			type: Object,
		},
	},
	data() {
		return {
			loading: false,
			allowances: [],
		};
	},
	computed: {
		computedPreFilter() {
			return `priceChargePlanId==${this.pricePlan.id}`;
		},
	},
};
</script>

<style scoped></style>
