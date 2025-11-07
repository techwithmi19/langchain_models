<template>
	<entity-list
		entity-name="Override Context Key"
		entity-short-name="Override Context Key"
		entity-repository-name="repoProductOfferingContextKey"
		entity-form-config-name="formProductOfferingContextKey"
		entity-table-config-name="headersProductOfferingContextKey"
		entity-type="immutable"
		:parent-entity-id="productOffering.id"
		:parent-entity="productOffering"
		:parent-entity-change-request-id="productOffering.changeRequestId"
		parent-entity-id-key="productOfferingId"
		permission-type="ProductOfferingContextKey"
		:hide-title="hideTitle"
		disable-router-link
		allow-add-sub-entity-to-active-parent
		temporal-entity-check-parent-lock-on-create
		disable-auto-routing-on-create
		@entitySaved="notifyChange"
		@entityDeleted="notifyChange"
	/>
</template>

<script>
import EntityList from '../../commons/EntityList';

export default {
	name: 'ProductOfferingOverrideContextKeyListComponent',
	components: {
		EntityList,
	},
	props: {
		hideTitle: Boolean,
		productOffering: {
			type: Object,
			required: true,
		},
	},
	data() {
		return {};
	},
	methods: {
		notifyChange() {
			this.$emit('product-offering-configuration-changed');
		},
	},
};
</script>

<style scoped></style>
