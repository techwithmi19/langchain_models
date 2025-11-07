<template>
	<entity-list
		v-if="billingProductSpecification"
		entity-type="immutable"
		entity-type-name="BillingSpecificationRelation"
		parent-entity-id-key="parentBillingSpecificationId"
		permission-type="BillingSpecificationRelation"
		:parent-entity-id="billingProductSpecification.id"
		:parent-entity-change-request-id="billingProductSpecification.changeRequestId"
		:disable-router-link="true"
		entity-name="Billing Product Specification Relation"
		entity-short-name="Relation"
	/>
</template>

<script>
import EntityList from '../../../commons/EntityList';

export default {
	name: 'BillingProductSpecificationRelationListComponent',
	components: {
		EntityList,
	},
	props: {
		billingProductSpecification: {
			type: Object,
			required: true,
		},
	},
};
</script>

<style scoped></style>
