<template>
	<entity-list
		permission-type="SLOConfiguration"
		hide-creation-button
		:parent-entity-id="parentId"
		:auto-inject-actions="false"
		:custom-fuse-search-options="customFuseOptions"
		:emitEntityCollection="true"
		@entityListRefreshed="handleData"
	/>
</template>

<script>
import EntityList from '@/components/commons/EntityList';

export default {
	name: 'SecondLevelOfferingConfigurationView',
	components: {
		EntityList,
	},
	props: {
		parentId: {
			type: String,
		},
	},
	data() {
		return {
			customFuseOptions: {
				threshold: 0.0,
			},
		};
	},
	methods: {
		handleData(list) {
			this.$emit('handleSloList', list);
		},
	},
};
</script>

<style scoped></style>
