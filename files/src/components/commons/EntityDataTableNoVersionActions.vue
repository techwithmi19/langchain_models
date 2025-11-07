<template>
	<div class="d-flex flex-row align-center">
		<entity-secure-button
			v-if="!noEdit"
			action="update"
			:permission-type="permissionType ? permissionType : entity.type"
			:icon="globalIcons.actions.edit"
			icon-small
			class="mr-2"
			@click="editEntity"
		/>

		<entity-secure-button
			v-if="!noDelete"
			action="delete"
			:permission-type="permissionType ? permissionType : entity.type"
			:icon="globalIcons.actions.delete"
			icon-small
			class="mr-2"
			@click="deleteEntity"
		/>
	</div>
</template>

<script>
import EntitySecureButton from './security/access-control/EntitySecureButton';

export default {
	name: 'EntityTableNoVersionActions',
	components: { EntitySecureButton },
	props: {
		entity: {
			type: Object,
		},
		noEdit: {
			type: Boolean,
		},
		noDelete: {
			type: Boolean,
		},
		permissionType: {
			type: String,
		},
	},
	methods: {
		editEntity() {
			this.$emit('editDataTableItem', this.entity);
		},
		deleteEntity() {
			this.$emit('deleteDataTableItem', this.entity);
		},
	},
};
</script>

<style scoped></style>
