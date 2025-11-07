<template>
	<entity-form
		details-fields-name="environment"
		:action-override="actionOverride"
		permission-type="ConfigurationEnvironment"
		:actions-no-disable="true"
		:input-entity="inputEntity"
		:dynamic-hide-and-nullify-config="hideNullifyConfig"
		:read-only-cols="2"
		@entityCreationDelegate="entityCreationDelegate"
		@entitySavingDelegate="entitySavingDelegate"
		@actionDiscardCreateEditEntity="actionDiscardCreateEditEntity"
	/>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';

export default {
	name: 'EnvironmentFormComponent',
	components: {
		EntityForm,
	},
	props: {
		actionOverride: {
			type: String,
		},
		inputEntity: {
			type: Object,
		},
	},
	computed: {
		hideNullifyConfig() {
			return {
				publicGateway: (entity) =>
					entity.type !== 'masterECAEnvironment' && entity.type !== 'distributionECAEnvironment',
				runtimeCatalogEndpoint: (entity) =>
					entity.type !== 'masterECAEnvironment' && entity.type !== 'distributionECAEnvironment',
			};
		},
	},
	methods: {
		entityCreationDelegate(value) {
			this.$store.dispatch('config/uploadEnvironmentConfiguration', value).then((_) => {
				this.$emit('entityCreated');
			});
		},
		entitySavingDelegate(value) {
			this.$store.dispatch('config/uploadEnvironmentConfiguration', value).then((_) => {
				this.$emit('entitySaved');
			});
		},
		actionDiscardCreateEditEntity() {
			this.$emit('actionDiscardCreateEditEntity');
		},
	},
};
</script>

<style scoped></style>
