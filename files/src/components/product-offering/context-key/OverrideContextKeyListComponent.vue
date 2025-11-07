<template>
	<entity-list
		entity-name="Override Context Key"
		entity-short-name="Override Context Key"
		entity-repository-name="repoOverrideContextKey"
		entity-form-config-name="formProductOfferingContextKey"
		entity-table-config-name="headersProductOfferingContextKey"
		entity-type="immutable"
		permission-type="ProductOfferingContextKey"
		:hide-title="hideTitle"
		disable-router-link
		disable-auto-routing-on-create
	/>
</template>

<script>
//Component show all context keys
//Not used anywhere
import EntityList from '../../commons/EntityList';

export default {
	name: 'OverrideContextKeyListComponent',
	components: {
		EntityList,
	},
	props: {
		hideTitle: Boolean,
	},
	data() {
		return {};
	},
	methods: {},
};
</script>

<style scoped></style>
