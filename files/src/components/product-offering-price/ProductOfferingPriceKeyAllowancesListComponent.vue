<template>
	<div v-if="computedPriceKeyMonthly" v-frag>
		<div class="d-flex flex-row align-center">
			<span class="pr-3 overline">
				{{ $t('app.label.ALLOWANCES') }}
			</span>
			<v-divider />
		</div>
		<entity-list
			permission-type="ProductOfferingPriceChargeKeyAllowanceUse"
			entity-type="immutable"
			create-button-name="Add"
			create-dialog-title-localization-key="app.label.Add"
			:card-wrapper="false"
			:enable-draft-tabs="false"
			:pre-filter-query="computedPreFilter"
			:default-values="{
				priceChargeKeyId: priceKey.id,
			}"
		/>
	</div>
	<div v-else></div>
</template>

<script>
import { mapGetters } from 'vuex';
import EntityList from '@/components/commons/EntityList';

export default {
	name: 'ProductOfferingPriceKeyAllowancesListComponent',
	components: { EntityList },
	props: {
		priceKey: {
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
		...mapGetters('catalog', {
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
		computedPriceKeyMonthly() {
			return (
				this.getStoreReferenceValue(
					'ProdOfferingPriceSpecification',
					this.priceKey.prodOfferingPriceSpecId
				)?.['staticConfiguration'] === 'MONTHLY_CHARGE'
			);
		},
		computedPreFilter() {
			return `priceChargeKeyId==${this.priceKey.id}`;
		},
	},
};
</script>

<style scoped></style>
