<template>
	<v-row>
		<v-col cols="4">
			<div>
				<v-btn color="primary" class="mr-2 mt-2" @click="initLoadI18nConfig">
					{{ $t('app.label.LOAD_NEW') }}
				</v-btn>
				<v-btn color="primary" class="mt-2" @click="exportDefaultLocaleFile">
					{{ $t('app.label.EXPORT_DEFAULT_LOCALIZATION_FILE') }}
				</v-btn>
			</div>
			<v-list>
				<v-subheader>
					{{ $t('app.label.LOCALES') }}
				</v-subheader>
				<v-divider />
				<v-list-item-group
					v-if="computedUiLocaleConfigs.length > 0"
					v-model="selectedUiConfig"
					color="primary"
				>
					<template v-for="(config, index) in computedUiLocaleConfigs">
						<v-list-item :key="config.name" class="d-flex flex-row justify-space-between">
							<div class="flex-grow-1">{{ config.name.toUpperCase() }}</div>
							<entity-secure-button
								action="delete"
								:icon="globalIcons.actions.delete"
								:permission-type="enums.PERMISSIONS.LOCALE_CONFIGURATION"
								icon-small
								class="mr-2"
								@click="clickDelete(config)"
							/>
						</v-list-item>
						<v-divider v-if="index < computedUiLocaleConfigs.length - 1" :key="index" />
					</template>
				</v-list-item-group>
				<v-divider v-if="computedUiLocaleConfigs.length > 0" />
				<div v-else class="pa-4">
					{{ $t('app.label.NO_SECONDARY_LOCALES') }}
				</div>
			</v-list>
			<entity-delete
				:entity-delete-dialog="isDeleteDialog"
				:entity="itemToDelete"
				:custom-message="computedDeleteMessage"
				@disapprove-deletion="cancelDelete"
				@entityDeleteDelegate="deleteI18nConfig"
			/>
		</v-col>
		<v-col cols="8">
			<div v-if="i18nMode === 'load'">
				<validation-observer ref="i18nLoader">
					<v-form>
						<file-drag-and-drop :limit="1" @updateUploadFiles="updateI18nFile">
							<template v-slot:content>
								<div class="py-2">
									<validation-provider v-slot="{ errors }" vid="name" name="Name" rules="required">
										<v-text-field
											v-model="i18nName"
											:label="`${$t('app.label.LOCALE_NAME')}*`"
											filled
											rounded
											:error-messages="errors"
											:disabled="i18nNameDisabled"
										/>
									</validation-provider>
								</div>
							</template>

							<template v-slot:actions>
								<div class="d-flex justify-end py-2">
									<v-btn text outlined class="ml-2" @click="discardLoadI18nConfig">
										{{ $t('app.label.CANCEL_FILE_UPLOAD') }}
									</v-btn>
								</div>
							</template>
						</file-drag-and-drop>
					</v-form>
				</validation-observer>
			</div>

			<div v-if="i18nConfig" class="px-2">
				<configuration-json-editor :value="i18nConfig" show-controls @json-save="saveI18nConfig">
					<template
						v-if="selectedUiConfig !== null && selectedUiConfig !== undefined"
						v-slot:additionalActionsPrepend
					>
						<v-btn color="primary" class="mr-2" @click="initLoadUpdateI18nConfig">
							{{ $t('app.label.IMPORT') }}
						</v-btn>
						<v-btn
							color="primary"
							class="mr-2"
							@click="exportI18nFile(computedUiLocaleConfigs[selectedUiConfig])"
						>
							{{ $t('app.label.EXPORT') }}
						</v-btn>
					</template>
				</configuration-json-editor>
			</div>
			<div v-else></div>
		</v-col>
	</v-row>
</template>

<script>
import { ValidationObserver, ValidationProvider } from 'vee-validate';
import ConfigurationJsonEditor from '@/components/commons/ConfigurationJsonEditor';
import { EventBus } from '@/plugins/event-bus';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import FileDragAndDrop from '@/components/commons/utils/FileDragAndDrop';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import startCase from 'lodash-es/startCase';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import EntityDelete from '@/components/commons/EntityDelete';

export default {
	name: 'UserInterfaceLocalizationConfiguration',
	components: {
		FileDragAndDrop,
		ValidationObserver,
		ValidationProvider,
		ConfigurationJsonEditor,
		EntitySecureButton,
		EntityDelete,
	},
	data() {
		return {
			i18nMode: 'view',
			selectedUiConfig: null,
			i18nFile: null,
			i18nName: null,
			i18nConfig: null,
			i18nNameDisabled: true,
			isDeleteDialog: false,
			itemToDelete: null,
		};
	},
	computed: {
		computedUiLocaleConfigs() {
			return ConfigurationFactory.getAllRemote('i18n')?.filter((el) => {
				return !!el.value;
			});
		},
		computedDeleteMessage() {
			if (!this.itemToDelete) return 'select locale';
			return `Localization configuration for locale ${this.itemToDelete.name} will be deleted`;
		},
	},
	watch: {
		selectedUiConfig(newValue) {
			if (newValue !== null && newValue !== undefined && this.computedUiLocaleConfigs[newValue]) {
				if (this.i18nMode !== 'load') {
					this.i18nName = this.computedUiLocaleConfigs[newValue]['name'];
					this.i18nConfig = this.computedUiLocaleConfigs[newValue]['value'];
				}
				this.i18nMode = 'view';
			} else {
				this.i18nName = null;
				this.i18nConfig = null;
				this.i18nMode = 'view';
			}
		},
	},
	methods: {
		exportI18nFile(config) {
			let a = document.createElement('a');
			let fileData = JSON.stringify(config.value);
			let file = new Blob([fileData], { type: 'text/plain' });
			let fileName = `${config.name}.json`;

			a.href = URL.createObjectURL(file);
			a.download = fileName;
			a.click();
		},
		initLoadI18nConfig() {
			if (this.selectedUiConfig !== null && this.selectedUiConfig !== undefined) {
				this.selectedUiConfig = null;
			}
			this.i18nNameDisabled = false;
			this.$nextTick(() => {
				this.i18nMode = 'load';
			});
		},
		initLoadUpdateI18nConfig() {
			this.i18nName = this.computedUiLocaleConfigs[this.selectedUiConfig]['name'];
			this.i18nNameDisabled = true;
			this.$nextTick(() => {
				this.i18nMode = 'load';
			});
		},
		discardLoadI18nConfig() {
			this.i18nMode = 'view';
			this.i18nFile = null;

			if (this.selectedUiConfig) {
				this.i18nConfig = this.computedUiLocaleConfigs[this.selectedUiConfig]['value'];
			} else {
				this.i18nConfig = null;
			}
		},
		saveI18nConfig(json) {
			if (this.i18nMode === 'load') {
				this.$refs.i18nLoader.validate().then((result) => {
					if (result === true) {
						this.$store
							.dispatch('config/uploadConfiguration', {
								name: this.i18nName,
								value: json,
								type: 'i18n',
							})
							.then((_) => {
								EventBus.$emit('reload-ui-locales');
								if (!this.selectedUiConfig) {
									if (
										this.computedUiLocaleConfigs.length &&
										this.computedUiLocaleConfigs.length > 0
									) {
										this.selectedUiConfig = this.computedUiLocaleConfigs.length;
									} else {
										this.selectedUiConfig = 0;
									}
								}
							});
					}
				});
			} else {
				this.$store
					.dispatch('config/uploadConfiguration', {
						name: this.i18nName,
						value: json,
						type: 'i18n',
					})
					.then((_) => {
						EventBus.$emit('reload-ui-locales');
					});
			}
		},
		updateI18nFile(files) {
			if (files && files.length === 1) {
				this.i18nFile = files[0];
				if (this.i18nFile.type !== 'application/json') {
					EventBus.$emit('global-error', this.$t('app.error.LOADER_FILE_WRONG_FORMAT'));
					this.i18nFile = null;
					return;
				}

				this.i18nFile.text().then((res) => {
					try {
						this.i18nConfig = JSON.parse(res);
					} catch (e) {
						EventBus.$emit(
							'global-error',
							this.$t('app.error.BROKEN_JSON_FILE', {
								error: e,
							})
						);
						this.i18nFile = null;
					}
				});
			} else if (files && !files.length) {
				this.i18nFile = null;
				this.i18nConfig = null;
			}
		},
		exportDefaultLocaleFile() {
			let a = document.createElement('a');
			let localeMessages = this.$i18n.getLocaleMessage('en');
			let dynamicFields = this.makeDefaultLocaleFileTextLabels();
			let types = this.makeDefaultLocaleFileTypes();

			localeMessages.app.dynamic.fields = dynamicFields;
			localeMessages.app.dynamic.types.full = types;

			for (let shortType of Object.keys(types)) {
				if (!localeMessages.app.dynamic.types.short?.[shortType]) {
					localeMessages.app.dynamic.types.short[shortType] = startCase(shortType);
				}
			}

			let fileData = JSON.stringify(localeMessages);
			let file = new Blob([fileData], { type: 'text/plain' });
			let fileName = `en.json`;

			a.href = URL.createObjectURL(file);
			a.download = fileName;
			a.click();
		},
		makeDefaultLocaleFileTextLabels() {
			let result = {
				sections: {},
			};
			let allConfigs = ConfigurationFactory.getAllEmbedded('ui');
			for (let configName of Object.keys(allConfigs)) {
				if (allConfigs[configName].formRows) {
					let form = allConfigs[configName];
					for (let row of form.formRows) {
						for (let col of row.formRowCols) {
							for (let field of col.formFields) {
								if (field.text) {
									result[field['text']] = field['text'];
								}
							}
						}
						if (row['title']) {
							result['sections'][row['title']] = row['title'];
						}
					}
				} else if (Array.isArray(allConfigs[configName])) {
					for (let el of allConfigs[configName]) {
						if (el.text) {
							result[el.text] = el.text;
						}
					}
				} else if (allConfigs[configName]['headers']) {
					for (let header of allConfigs[configName]['headers']) {
						if (header.text) {
							result[header.text] = header.text;
						}
					}
				}
			}
			return result;
		},
		makeDefaultLocaleFileTypes() {
			let result = {};

			let allTypes = TypeMetaFactory.getAllTypes();
			for (let type of Object.keys(allTypes)) {
				result[type] = startCase(type);
			}

			return result;
		},
		clickDelete(config) {
			this.isDeleteDialog = true;
			this.itemToDelete = Object.assign({}, config);
		},
		cancelDelete() {
			this.itemToDelete = Object.assign({}, null);
			this.isDeleteDialog = false;
		},
		deleteI18nConfig() {
			this.$store
				.dispatch('config/removeConfiguration', {
					name: this.itemToDelete.name,
					value: null,
				})
				.then((_) => {
					EventBus.$emit('reload-ui-locales');
					this.cancelDelete();
					if (!this.selectedUiConfig) {
						if (this.computedUiLocaleConfigs.length && this.computedUiLocaleConfigs.length > 0) {
							this.selectedUiConfig = this.computedUiLocaleConfigs.length;
						} else {
							this.selectedUiConfig = 0;
						}
					}
				});
		},
	},
};
</script>

<style scoped></style>
