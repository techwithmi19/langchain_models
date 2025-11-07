<template>
	<entity-list
		v-if="ratingPlanType.id"
		entity-name="External Event Type Link"
		entity-type-name="ExternalEventTypeLink"
		entity-short-name="External Event Type Link"
		disable-router-link
		permission-type="ExternalRatingPlanTypeToEventType"
		:parent-entity-id="ratingPlanType.id"
		:parent-entity-change-request-id="ratingPlanType.changeRequestId"
		parent-entity-id-key="ratingPlanTypeId"
		create-button-name="Add"
		allow-add-sub-entity-to-active-parent
		entity-type="temporal"
		temporal-entity-allow-delete-only-first-version
		create-dialog-title-localization-key="app.label.ADD"
		@entityCreated="refreshStore"
		@entitySaved="refreshStore"
		@entityListEntityDeleted="refreshStore"
	/>
</template>

<script>
import EntityList from '../commons/EntityList';

export default {
	name: 'RatingPlanTypeToEventTypeListComponent',
	components: {
		EntityList,
	},
	props: {
		ratingPlanType: {
			type: Object,
			required: true,
		},

		hideTitle: Boolean,
	},
	methods: {
		refreshStore() {
			this.$store.dispatch('catalog/refreshReferenceByType', 'ExternalRatingEventType');
		},
	},
};
</script>

<style scoped></style>
