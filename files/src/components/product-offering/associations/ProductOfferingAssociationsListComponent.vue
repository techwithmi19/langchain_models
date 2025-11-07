<template>
	<entity-list
		ref="list"
		entity-name="Association"
		entity-short-name="Association"
		entity-repository-name="repoAssociationEffective"
		entity-form-config-name="formSubAssociation"
		entity-table-config-name="headersAssociation"
		:parent-entity-id="parentEntity.id"
		:parent-entity-change-request-id="parentEntity.changeRequestId"
		:parent-entity="parentEntity"
		permission-type="Association"
		entity-type="temporal"
		allow-add-sub-entity-to-active-parent
		fetch-references
		item-no-edit
		:enable-advanced-filters="false"
	>
		<template v-slot:entity-form="{ formEntity, action, destroyForm }">
			<product-offering-associations-form-component
				v-if="!destroyForm"
				:input-entity="formEntity"
				:parent-entity="parentEntity"
				:action-override="action"
				:type="type"
				@entityCreated="entityCreated"
			/>
		</template>
	</entity-list>
</template>

<script>
import EntityList from '@/components/commons/EntityList';
import ProductOfferingAssociationsFormComponent from '@/components/product-offering/associations/ProductOfferingAssociationsFormComponent';
export default {
	name: 'ProductOfferingAssociationsListComponent',
	components: {
		ProductOfferingAssociationsFormComponent,
		EntityList,
	},
	props: {
		parentEntity: {
			type: Object,
			required: true,
		},
		type: {
			type: String,
			required: true,
		},
	},
	methods: {
		entityCreated(entity) {
			this.$refs.list.entityCreated(entity);
		},
	},
};
</script>
