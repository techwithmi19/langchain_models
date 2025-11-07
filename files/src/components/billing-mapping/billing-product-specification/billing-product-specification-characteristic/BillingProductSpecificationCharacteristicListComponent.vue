<template>
	<entity-list
		v-if="billingProductSpecification"
		entity-type="immutable"
		entity-type-name="BillingSpecificationCharacteristic"
		parent-entity-id-key="billingSpecificationId"
		permission-type="BillingSpecificationCharacteristic"
		:parent-entity-id="billingProductSpecification.id"
		:parent-entity-change-request-id="billingProductSpecification.changeRequestId"
		:disable-router-link="true"
		entity-name="Billing Product Specification Characteristic"
		entity-short-name="Characteristic"
	/>
</template>

<script>
import EntityList from '../../../commons/EntityList';

export default {
	name: 'BillingProductSpecificationCharacteristicListComponent',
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
