<template>
	<entity-list
		v-if="ratingPlanType.id"
		entity-name="External Rating Plan"
		entity-short-name="External Rating Plan"
		permission-type="ExternalRatingPlan"
		disable-router-link
		:parent-entity-id="ratingPlanType.id"
		:parent-entity-change-request-id="ratingPlanType.changeRequestId"
		parent-entity-id-key="ratingPlanTypeId"
		create-button-name="Add"
		allow-add-sub-entity-to-active-parent
		entity-type="immutable"
		create-dialog-title-localization-key="app.label.ADD"
	/>
</template>

<script>
import EntityList from '../commons/EntityList';

export default {
	name: 'RatingPlanListComponent',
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
};
</script>

<style scoped></style>
