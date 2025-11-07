<template>
	<entity-list
		permission-type="ExtendedEntitySpec"
		entity-id-key="id"
		:dialog-max-width="800"
		:enable-advanced-filters="false"
		@entityCreated="handleChange"
		@entitySaved="handleChange"
		@entityDeleted="handleChange"
	/>
</template>

<script>
import EntityList from '@/components/commons/EntityList';
export default {
	name: 'ExtendedEntitySpecList',
	components: { EntityList },
	methods: {
		handleChange() {
			this.$store.dispatch('catalog/refreshExtendedEntitySpecs');
		},
	},
};
</script>

<style scoped></style>
