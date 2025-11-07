<template>
	<entity-list
		ref="list"
		entity-type="temporal"
		:parent-entity-id="productOfferingTemplate.id"
		parent-entity-id-key="productOfferingTemplateId"
		:parent-entity-change-request-id="productOfferingTemplate.changeRequestId"
		permission-type="ProductOfferingTemplateAllowedBarring"
		create-button-name="Add"
		create-dialog-title-localization-key="app.label.ADD"
		fetch-references
		allow-add-sub-entity-to-active-parent
		:pre-filter-query="computedPreFilter"
	>
	</entity-list>
</template>

<script>
import EntityList from '../../commons/EntityList';

export default {
	name: 'ProductOfferingTemplateAllowedBarringListComponent',
	components: {
		EntityList,
	},
	props: {
		productOfferingTemplate: {
			type: Object,
			required: true,
		},
	},
	computed: {
		computedPreFilter() {
			return `productOfferingTemplateId==${this.productOfferingTemplate.id}`;
		},
	},
};
</script>

<style scoped></style>
