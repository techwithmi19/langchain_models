<template>
	<entity-form
		v-if="inputEntity"
		ref="form"
		action-override="create"
		:permission-type="permissionType"
		:details-fields-name="entityCopyFormConfigName"
		:create-button-name="$t('app.label.COPY_ACTION')"
		actions-no-disable
		:default-values="computedDefaultValues"
		:default-values-locked="false"
		@entityCreationDelegate="copyEntity"
		@actionDiscardCreateEditEntity="copyDiscard"
	/>
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

import EntityForm from './EntityForm';

export default {
	name: 'EntityCopyForm',
	components: {
		EntityForm,
	},
	props: {
		inputEntity: {
			type: Object,
			required: true,
		},
		entityRepositoryName: {
			type: String,
			required: true,
		},
		entityCopyFormConfigName: {
			type: String,
			required: true,
		},
		namePrefix: {
			type: String,
			default: 'Copy of ',
		},
		permissionType: {
			type: String,
		},
	},
	computed: {
		computedDefaultValues() {
			let name = `${this.namePrefix}${this.inputEntity.name}`;
			return Object.assign({}, this.inputEntity, { name: name, displayName: name });
		},
	},
	methods: {
		copyEntity(entity) {
			RepositoryFactory.get(this.entityRepositoryName)
				.copy(this.inputEntity.id, entity)
				.then((response) => {
					this.$emit('entityCopied', response.data);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		copyDiscard() {
			this.$emit('copyDiscard');
		},
	},
};
</script>

<style scoped></style>
