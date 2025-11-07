<template>
	<entity-list
		v-if="invoicingCompany"
		entity-name="Currency Link"
		entity-short-name="Currency Link"
		entity-type="immutable"
		parent-entity-id-key="invoicingCompanyId"
		:parent-entity-id="invoicingCompany.id"
		:parent-entity-change-request-id="invoicingCompany.changeRequestId"
		permission-type="InvoicingCompanyToCurrency"
		create-button-name="Add"
		allow-add-sub-entity-to-active-parent
	/>
</template>

<script>
import EntityList from '../../../commons/EntityList';

export default {
	name: 'InvoicingCompanyToCurrencyListComponent',
	components: {
		EntityList,
	},
	props: {
		invoicingCompany: {
			type: Object,
			required: true,
		},
	},
};
</script>

<style scoped></style>
