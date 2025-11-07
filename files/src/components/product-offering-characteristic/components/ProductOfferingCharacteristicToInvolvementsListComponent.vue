<template>
	<entity-list
		entity-list-config-name="listProductOfferingCharacteristicInvolvementDetails"
		item-no-create
		item-no-edit
		item-no-delete
		disable-search
		hide-creation-button
		:auto-inject-actions="false"
		:additional-filter="computedFilter"
		:enable-advanced-filters="false"
		permission-type="ProdOfferingCharInvolvement"
	/>
</template>

<script>
import EntityList from '@/components/commons/EntityList';
export default {
	name: 'ProductOfferingCharacteristicToInvolvementsListComponent',
	components: { EntityList },
	props: {
		productOfferingCharacteristicId: {
			type: String,
		},
	},
	computed: {
		computedFilter() {
			return {
				filter: `prodOfferingCharId==${this.productOfferingCharacteristicId}`,
			};
		},
	},
};
</script>

<style scoped></style>
