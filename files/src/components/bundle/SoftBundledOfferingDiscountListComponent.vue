<template>
	<entity-list
		v-if="softBundledOffering.id"
		enable-entity-list
		entity-name="Promotion Link"
		entity-short-name="Promotion Link"
		entity-type-name="SoftBundledOfferingDiscount"
		disable-router-link
		permission-type="SoftBundledOfferingDiscount"
		:parent-entity-id="softBundledOffering.id"
		:parent-entity-change-request-id="softBundledOffering.changeRequestId"
		parent-entity-id-key="softBundledOfferingId"
		allow-add-sub-entity-to-active-parent
		create-button-name="Add"
		create-dialog-title-localization-key="app.label.ADD"
		:table-no-padding="true"
		:card-wrapper="false"
		entity-type="immutable"
	/>
</template>

<script>
import EntityList from '../commons/EntityList';

export default {
	name: 'SoftBundledOfferingDiscountListComponent',
	components: {
		EntityList,
	},
	props: {
		softBundledOffering: {
			type: Object,
			required: true,
		},

		hideTitle: Boolean,
	},
};
</script>

<style scoped></style>
