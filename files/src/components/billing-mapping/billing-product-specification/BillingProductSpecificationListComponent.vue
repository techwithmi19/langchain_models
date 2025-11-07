<template>
	<entity-list
		entity-name="Billing Product Specification"
		entity-short-name="Billing Product Specification"
		entity-type="immutable"
		permission-type="BillingSpecification"
		:disable-router-link="false"
		@entityCreated="refreshStore"
		@entitySaved="refreshStore"
	/>
</template>
<script>
import EntityList from '../../commons/EntityList';

export default {
	name: 'BillingProductSpecificationListComponent',
	components: {
		EntityList,
	},
	methods: {
		refreshStore() {
			this.$store.dispatch('catalog/refreshBilling');
		},
	},
};
</script>

<style scoped></style>
