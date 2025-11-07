<template>
	<entity-list
		v-if="currency"
		entity-name="Invoicing Companies Link"
		entity-short-name="Invoicing Companies Link"
		entity-type-name="CurrencyToInvoicingCompany"
		entity-form-config-name="formInvoicingCompanyToCurrency"
		entity-table-config-name="headersCurrencyToInvoicingCompany"
		entity-repository-name="repoCurrencyToInvoicingCompany"
		entity-type="immutable"
		parent-entity-id-key="currencyId"
		:parent-entity-id="currency.id"
		:parent-entity-change-request-id="currency.changeRequestId"
		permission-type="InvoicingCompanyToCurrency"
		allow-add-sub-entity-to-active-parent
		create-button-name="Add"
	/>
</template>

<script>
import EntityList from '../../commons/EntityList';

export default {
	name: 'CurrencyToInvoicingCompanyListComponent',
	components: {
		EntityList,
	},
	props: {
		currency: {
			type: Object,
			required: true,
		},
	},
};
</script>

<style scoped></style>
