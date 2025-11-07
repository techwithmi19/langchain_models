<template>
	<div :elevation="1" class="d-flex flex-column pa-2 v-card v-sheet theme--light elevation-1">
		<master-revision-list-component />
	</div>
</template>

<script>
import MasterRevisionListComponent from '@/components/versioning/MasterRevisionListComponent';

export default {
	name: 'MasterRevisionsViewComponent',
	components: { MasterRevisionListComponent },
};
</script>

<style scoped></style>
