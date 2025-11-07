<template>
	<div>
		<template v-if="entity['extendedParameters']">
			<code>
				{{ entity['extendedParameters'] }}
			</code>
		</template>
		<template v-else>
			{{ $t('app.label.EMPTY_VALUE') }}
		</template>

		<template v-if="enableUpdate" class="d-flex justify-end pr-2">
			<a class="hyperlink" @click="initUpdate">{{ $t('app.label.EDIT_ACTION') }}</a>
		</template>

		<entity-dialog
			v-if="enableUpdate"
			v-model="updateDialog"
			content-class="py-0 px-3"
			:title="$t('app.label.EXTENDED_PARAMS')"
			@close="discardUpdate"
		>
			<entity-extensions-management
				:input-entity="entity"
				:card-wrapper="false"
				:entity-repository-name="computedRepository"
				@extendedParametersUpdateDelegate="handleUpdateDelegate"
				@extendedParametersDeleteDelegate="handleUpdateDelegate"
				@extendedParametersUpdated="handleUpdate"
				@extendedParametersDeleted="handleUpdate"
			/>
		</entity-dialog>
	</div>
</template>

<script>
import EntityDialog from '@/components/commons/EntityDialog';
import EntityExtensionsManagement from '@/components/commons/EntityExtensionsManagement';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';

export default {
	name: 'EntityValueRendererExtendedParameters',
	components: { EntityExtensionsManagement, EntityDialog },
	props: {
		entity: {
			type: Object,
		},
		enableUpdate: {
			type: Boolean,
		},
		delegateUpdate: {
			type: Boolean,
		},
	},
	data() {
		return {
			updateDialog: false,
		};
	},
	computed: {
		computedRepository() {
			if (this.entity?.type && !this.delegateUpdate) {
				return TypeMetaFactory.getRepoName(this.entity.type);
			} else {
				return null;
			}
		},
	},
	methods: {
		initUpdate() {
			this.updateDialog = true;
		},
		discardUpdate() {
			this.updateDialog = false;
		},
		handleUpdateDelegate(event) {
			this.$emit('input', event);
			this.$emit('change', event);
		},
		handleUpdate(event) {
			this.$emit('entity-extended-parameters-updated', event);
		},
	},
};
</script>

<style scoped></style>
