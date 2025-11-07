<template>
	<entity-list
		permission-type="SLOffering"
		hide-creation-button
		:auto-inject-actions="false"
		:default-filters="{
			filters: { status: ['7021759771013444981'] },
			query: 'status=in=(7021759771013444981)',
		}"
	/>
</template>

<script>
import EntityList from '@/components/commons/EntityList';

export default {
	name: 'SecondLevelOfferingListView',
	components: {
		EntityList,
	},
};
</script>

<style scoped></style>
