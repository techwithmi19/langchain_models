<template>
	<div>
		<v-file-input
			v-model="importFile"
			:disabled="!allowed"
			class="mt-0 mb-2"
			counter
			:accept="accept"
			:label="label"
			:placeholder="$t('app.files.SELECT_FILE')"
			prepend-icon=""
			append-icon="$file"
			:loading="importLoading"
			:show-size="1000"
			:dense="getFormGlobalInputsStyleConfig.dense"
			:filled="getFormGlobalInputsStyleConfig.filled"
			:rounded="getFormGlobalInputsStyleConfig.rounded"
			:outlined="getFormGlobalInputsStyleConfig.outlined"
			:background-color="getFormGlobalInputsStyleConfig.backgroundColor"
			@change="$emit('addedFile', $event)"
		/>
		<div v-if="!hideButtons" class="d-flex flex-row">
			<v-btn
				color="primary"
				:disabled="!importFile || importLoading || importFile.type !== accept"
				class="mr-2"
				@click="uploadFile"
			>
				{{ $t('app.label.UPLOAD') }}
			</v-btn>
			<cancel-action-button :disabled="importLoading" class="mr-2" @cancelAction="cancelImport" />
		</div>
	</div>
</template>
<script>
import CancelActionButton from '@/components/commons/utils/CancelActionButton';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { i18n } from '@/plugins/vuetify';
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';

export default {
	name: 'VersionImportFormComponent',
	components: { CancelActionButton },
	props: {
		accept: {
			type: String,
			default: 'application/json',
		},
		hideButtons: {
			type: Boolean,
			default: false,
		},
		permissionKey: {
			type: String,
		},
		tabRestriction: {
			type: String,
		},
		label: {
			type: String,
			default: i18n.t('app.files.FILE_INPUT'),
		},
		disabled: {
			type: Boolean,
			default: false,
		},
	},
	data: () => ({
		importFile: null,
		importLoading: null,
	}),
	computed: {
		...mapGetters('applicationState', ['getFormGlobalInputsStyleConfig']),
		...mapGetters('permission', ['isUserAllowedToClickButton']),
		allowed() {
			if (this.disabled) {
				return false;
			}
			return this.isUserAllowedToClickButton(this.permissionKey, null, this.tabRestriction);
		},
	},
	methods: {
		reloadAll() {
			this.$store.dispatch('versioning/refreshVersioning');
			this.$store.dispatch('config/loadDefaultConfiguration');
			this.$store.dispatch('config/loadLocaleConfiguration');
			this.$store.dispatch('config/loadConfiguration');

			this.$store.dispatch('dictionary/fetchDictionaries');
			this.$store.dispatch('catalog/refreshAllReferences');
		},
		uploadFile() {
			this.importLoading = true;
			let formData = new FormData();
			formData.append('file', this.importFile);
			RepositoryFactory.get('repoExportImportRepository')
				.import(formData)
				.then((_) => {
					this.reloadAll();
					this.$emit('imported');
				})
				.catch((error) => {
					this.$emit('import-error', error);
					EventBus.$emit('global-error', error);
				})
				.finally((_) => {
					this.importFile = null;
					this.importLoading = false;
				});
		},
		cancelImport() {
			this.importFile = null;
			this.$emit('cancelImport');
		},
	},
};
</script>
