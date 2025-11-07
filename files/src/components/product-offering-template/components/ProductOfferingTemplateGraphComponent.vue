<template>
	<entity-structure-view-graph
		:entity-id="productOfferingTemplate.id"
		graph-type-fetch-strategy="productOfferingTemplate"
		:selection-fetch-mode="selectionFetchMode"
		:selection-fetch-mode-id="selectionFetchModeId"
		@graphItemSelected="$emit('graphItemSelected', $event)"
	/>
</template>

<script>
import EntityStructureViewGraph from '@/components/graph/EntityStructureViewGraph';

export default {
	name: 'ProductOfferingTemplateGraphComponent',
	components: { EntityStructureViewGraph },
	props: {
		productOfferingTemplate: {
			type: Object,
		},
		selectionFetchMode: {
			type: String,
		},
		selectionFetchModeId: {
			type: String,
		},
	},
};
</script>

<style scoped></style>
