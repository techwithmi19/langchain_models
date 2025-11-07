<template>
	<div v-frag>
		<v-expansion-panels v-model="panels" multiple>
			<v-expansion-panel>
				<v-expansion-panel-header>
					{{ $t('app.label.LOCALIZATION_FILE') }}
				</v-expansion-panel-header>
				<v-expansion-panel-content>
					<entity-secure-button
						action="edit"
						:permission-type="enums.PERMISSIONS.LOCALIZATION_CONFIGURATION"
						color="primary"
						:label="$t('app.label.EDITING') + ' ' + $t('app.label.LOADER_CONFIGURATION')"
						@click="initEditBulkLocalizationConfig"
					/>
					<file-drag-and-drop ref="fileDND" :limit="1" @updateUploadFiles="updateUploadFiles">
						<template v-slot:actions>
							<v-row>
								<v-col cols="auto">
									<entity-secure-button
										action="create"
										:permission-type="enums.PERMISSIONS.LOCALIZATION_CONFIGURATION"
										color="primary"
										:label="$t('app.files.UPLOAD_FILE')"
										:disabled="file === null || file === undefined || actionProgress"
										disabled-message="Localization file is not specified or already being processed"
										@click="upload"
									/>
								</v-col>
								<v-col cols="auto">
									<entity-secure-button
										action="read"
										:permission-type="enums.PERMISSIONS.LOCALIZATION_CONFIGURATION"
										color="primary"
										:label="$t('app.files.DOWNLOAD_FILE')"
										text
										@click="download"
									/>
								</v-col>
							</v-row>
							<v-row v-if="callbackError" align="end">
								<v-col cols="6">
									<v-alert color="amaranth" dark dismissible class="body-2">
										{{ callbackError }}
									</v-alert>
								</v-col>
							</v-row>
						</template>
					</file-drag-and-drop>
				</v-expansion-panel-content>
			</v-expansion-panel>
		</v-expansion-panels>

		<v-snackbar v-model="snackbar" :timeout="2000">
			{{
				$t('app.label.FILE_UPLOADED', {
					name: emptySuccess,
				})
			}}
			<v-btn color="primary" text @click="snackbar = false">
				{{ $t('app.label.CLOSE') }}
			</v-btn>
		</v-snackbar>

		<entity-dialog
			v-model="dialogEditBulkLocalization"
			:title="$t('app.label.EDITING') + ' ' + $t('app.label.LOADER_CONFIGURATION')"
			@close="actionDiscardCreateEditBulkLocalization"
		>
			<v-row class="pa-4" dense>
				<v-col>
					<configuration-json-editor
						v-model="tempBulkConfig"
						show-controls
						@json-save="entitySavingDelegateBulkLocalizationConfig"
					/>
				</v-col>
			</v-row>
		</entity-dialog>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { saveAs } from 'file-saver';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import EntitySecureButton from '../commons/security/access-control/EntitySecureButton';
import FileDragAndDrop from '@/components/commons/utils/FileDragAndDrop';
import EntityDialog from '@/components/commons/EntityDialog';
import ConfigurationJsonEditor from '@/components/commons/ConfigurationJsonEditor';

const repository = RepositoryFactory.get('repoLocalization');

export default {
	name: 'LocalizationConfiguration',
	components: {
		FileDragAndDrop,
		EntitySecureButton,
		EntityDialog,
		ConfigurationJsonEditor,
	},
	mixins: [globalFetchMixin],
	data: () => ({
		panels: [0],
		file: null,
		localizationRepository: repository,
		selectedDownloadMode: '',
		callbackError: null,
		emptySuccess: null,
		snackbar: false,
		showHelp: false,
		actionProgress: false,
		localizationNotChanged: true,
		dialogEditBulkLocalization: false,
		tempBulkConfig: {},
	}),
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		...mapGetters('config', {
			getLocaleConfiguration: 'getLocaleConfiguration',
			getConfigurationByType: 'getConfigurationByType',
		}),
	},

	created() {
		this.$store.subscribe((mutation, state) => {
			if (mutation.type === 'catalog/setFetchMode') {
				this.selectedDownloadMode = this.getFetchMode;
			}
		});
	},
	mounted() {
		this.selectedDownloadMode = this.getFetchMode;
	},
	methods: {
		isDownloadDisabled() {
			return false;
			/*                    this.selectedDownloadMode !== "all" &&
                        this.selectedDownloadMode !== "master"*/
		},
		updateUploadFiles(files) {
			if (files && files.length > 0) {
				this.file = files[0];
			} else {
				this.file = null;
			}
		},
		download() {
			this.globalFetch('repoLocalization', this.getFetchMode, this.getFetchModeId)
				.then((response) => {
					let blob = new Blob([response.data], {
						type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
					});
					saveAs(blob, this.generateFileName());
					this.reset();
				})
				.catch((error) => {
					this.callbackError = error;
				});
		},
		upload() {
			this.actionProgress = true;
			let formData = new FormData();
			formData.append('file', this.file);
			this.localizationRepository
				.upload(formData)
				.then((response) => {
					if (response.status === 200) {
						this.emptySuccess = this.file.name;
						this.snackbar = true;
						this.file = null;
						this.reset();
					} else {
						let blob = new Blob([response.data], {
							type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
						});
						saveAs(blob, this.generateFileName());
						this.file = null;
						this.reset();
					}
					this.actionProgress = false;
					this.$refs.fileDND.resetFiles();
				})
				.catch((error) => {
					if (error.response && error.response.data) {
						this.callbackError =
							'Error: The received file cannot be parsed correctly, refer to an error column in the attached file';
						let blob = new Blob([error.response.data], { type: 'text/csv' });
						saveAs(blob, this.generateFileName());
					} else {
						this.callbackError = error;
					}
					this.actionProgress = false;
				});
		},
		generateFileName() {
			return `localization_${this.selectedDownloadMode}_${this.$moment(new Date()).format(
				'DD_MM_YYYY'
			)}.xlsx`;
		},
		reset() {
			this.callbackError = null;
		},
		initEditBulkLocalizationConfig() {
			this.tempBulkConfig = Object.assign(
				{},
				this.getConfigurationByType('bulk-localization-configuration')[0]?.value
			);
			this.dialogEditBulkLocalization = true;
		},
		actionDiscardCreateEditBulkLocalization() {
			this.tempBulkConfig = Object.assign({}, {});
			this.dialogEditBulkLocalization = false;
		},
		entitySavingDelegateBulkLocalizationConfig(value) {
			let payload = {
				name: 'Bulk Localization Configuration',
				value: { ...value },
				type: 'bulk-localization-configuration',
			};
			this.$store.dispatch('config/uploadConfiguration', payload).then((_) => {
				this.actionDiscardCreateEditBulkLocalization();
			});
		},
	},
};
</script>
