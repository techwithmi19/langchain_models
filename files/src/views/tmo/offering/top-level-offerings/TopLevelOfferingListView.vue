<template>
	<entity-list
		permission-type="TLOffering"
		hide-creation-button
		:auto-inject-actions="false"
		group-values-header-name="partners"
	/>
</template>

<script>
import EntityList from '@/components/commons/EntityList';

export default {
	name: 'TopLevelOfferingListView',
	components: {
		EntityList,
	},
};
</script>

<style scoped></style>
