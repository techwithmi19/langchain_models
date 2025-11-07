<template>
	<entity-list permission-type="RatePlan" hide-creation-button :auto-inject-actions="false" />
</template>

<script>
import EntityList from '@/components/commons/EntityList';

export default {
	name: 'RatePlanListView',
	components: {
		EntityList,
	},
};
</script>

<style scoped></style>
