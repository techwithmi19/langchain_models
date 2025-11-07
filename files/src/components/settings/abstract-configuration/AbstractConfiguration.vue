<template>
	<div v-frag>
		<v-card elevation="1">
			<v-container fluid>
				<v-row class="d-flex flex-row align-center">
					<v-col>
						<v-autocomplete
							v-model="selectedConfigItem"
							:items="computedConfigItems"
							:label="$t('app.label.CONFIGURATION')"
							:placeholder="$t('app.label.CONFIGURATION')"
							clearable
							filled
							rounded
							hide-details
							dense
						>
							<template v-if="showOverridden" v-slot:item="{ item, on }">
								<div class="d-flex flex-row justify-space-between flex-grow-1" :on="on">
									{{ item }}
									<v-spacer />
									<v-chip
										v-if="isConfigurationOverridden(item)"
										dark
										small
										color="red"
										v-text="$t('app.label.OVERRIDDEN')"
									/>
								</div>
							</template>
						</v-autocomplete>
					</v-col>
					<v-col>
						<entity-secure-button
							action="read"
							color="primary"
							:permission-type="permissionType"
							:label="$t('app.label.DOWNLOAD_ALL_UI_CONFIGURATIONS')"
							@click="getAllUIConfigurations"
						/>
					</v-col>
				</v-row>

				<v-row v-if="selectedConfigItem" class="overline">
					<v-col class="d-flex flex-row align-center" cols="6">
						{{ $t('app.label.EMBEDDED_CONFIG') }}
						<entity-secure-button
							action="create"
							:permission-type="permissionType"
							icon="mdi-cloud-upload-outline"
							@click="uploadEmbeddedConfig(selectedConfigItem)"
						/>
					</v-col>
					<v-col class="d-flex flex-row align-center" cols="6">
						<span>
							{{ $t('app.label.REMOTE_CONFIG') }}
						</span>
						<entity-secure-button
							v-if="remoteConfig"
							action="create"
							:permission-type="permissionType"
							icon="mdi-file-cloud-outline"
							class="mx-1"
							@click="editRemoteConfig(selectedConfigItem)"
						/>

						<entity-secure-button
							v-if="remoteConfig"
							action="delete"
							:permission-type="permissionType"
							:icon="globalIcons.actions.delete"
							class="mx-1"
							@click="initDeleteRemoteConfig(selectedConfigItem)"
						/>
					</v-col>
				</v-row>
				<v-row v-if="selectedConfigItem">
					<v-col cols="6"></v-col>
					<v-col cols="6">
						<v-switch
							v-if="computedRemoteConfig"
							v-model="diffHideUnchanged"
							class="ma-0"
							:label="$t('app.label.HIDE_UNCHANGED')"
							@click="toggleHideDiffUnchanged"
						/>
					</v-col>
				</v-row>
				<v-row v-if="selectedConfigItem">
					<v-col cols="6">
						<vue-perfect-scrollbar class="scroll-area" :settings="scrollSettings">
							<pre class="pa-1 diff-style" style="width: 100%">
								{{ JSON.stringify(computedEmbeddedConfig, null, 2).trim() }}
							</pre
							>
						</vue-perfect-scrollbar>
					</v-col>
					<v-col cols="6">
						<vue-perfect-scrollbar
							v-if="remoteConfig"
							class="scroll-area"
							:settings="scrollSettings"
						>
							<div id="visualDiff" ref="visualDiff" class="diff-style"></div>
						</vue-perfect-scrollbar>
					</v-col>
				</v-row>
			</v-container>
		</v-card>

		<div v-if="selectedConfigItem && remoteConfig && remoteConfig.formRows" class="mt-2">
			<entity-form-designer
				:input-form-config="remoteConfig"
				drag-and-drop-group="test"
				:enable-manageable-entity="false"
				even-rendering
				disable-parent-layout-config
				@updateFormConfiguration="handleUpdateRemoteConfig"
				@saveFormConfigurationDelegate="saveRemoteConfig"
			/>
		</div>

		<entity-dialog
			v-if="remoteConfig"
			v-model="remoteConfigEditorDialog"
			:width="800"
			:title="$t('app.label.EDIT_REMOTE_CONFIG')"
			@close="dismissEditRemoteConfig"
		>
			<configuration-json-editor
				v-if="remoteConfig"
				v-model="remoteConfig"
				:show-controls="true"
				@json-save="saveRemoteConfig"
			>
				<template v-slot:prepend>
					<div>
						<div class="overline">
							{{ $t('app.label.CONFIGURATION') }}
						</div>
						<div class="body-2">{{ remoteConfigName }}</div>
					</div>
				</template>
			</configuration-json-editor>
		</entity-dialog>

		<entity-dialog
			v-if="selectedConfigItem"
			v-model="deleteRemoteConfigDialog"
			:title="$t('app.label.REMOVE_REMOTE_CONFIG')"
			@close="deleteRemoteConfigDialog = false"
		>
			<div class="pt-4">
				<span class="body-1">
					{{ computedMessageDelete }}
				</span>
				<div class="d-flex flex-row align-center pt-4">
					<entity-secure-button
						:label="$t('app.label.DELETE_ACTION')"
						content-class="mr-2"
						color="primary"
						action="delete"
						:permission-type="permissionType"
						@click="deleteRemoteConfig(selectedConfigItem)"
					/>
					<cancel-action-button @cancelAction="deleteRemoteConfigDialog = false" />
				</div>
			</div>
		</entity-dialog>
	</div>
</template>

<script>
import { mapState } from 'vuex';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import ConfigurationJsonEditor from '../../commons/ConfigurationJsonEditor';
import VuePerfectScrollbar from 'vue-perfect-scrollbar';
import EntitySecureButton from '../../commons/security/access-control/EntitySecureButton';
import EntityDialog from '@/components/commons/EntityDialog';
import icons from '@/utils/mixins/icons/icons-configuration';
import { diff, formatters } from 'jsondiffpatch';
import CancelActionButton from '@/components/commons/utils/CancelActionButton';
import EntityFormDesigner from '@/components/commons/form-designer/EntityFormDesigner';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import cloneDeep from 'lodash-es/cloneDeep';
import { saveAs } from 'file-saver';

export default {
	name: 'AbstractConfiguration',
	components: {
		EntityFormDesigner,
		CancelActionButton,
		EntityDialog,
		EntitySecureButton,
		ConfigurationJsonEditor,
		VuePerfectScrollbar,
	},
	mixins: [icons],
	props: {
		configurationType: {
			type: String,
			required: true,
		},
		permissionType: {
			type: String,
		},
		showOverridden: {
			type: Boolean,
		},
	},
	data() {
		return {
			settings: {
				maxScrollbarLength: 60,
			},
			refreshKey: Math.random(),
			headers: [
				{
					value: 'name',
					text: 'Name',
					align: 'left',
					display: true,
				},
				{
					value: 'config',
					text: 'Embedded Configuration',
					align: 'left',
					display: true,
				},
			],
			remoteConfigEditorDialog: false,
			tempRemoteConfig: null,
			tempRemoteConfigName: null,
			selectedConfigItem: null,
			scrollSettings: {
				maxScrollbarLength: 60,
				wheelSpeed: 0.5,
				suppressScrollX: true,
			},
			diffHideUnchanged: false,
			deleteRemoteConfigDialog: false,
			remoteConfig: null,
			remoteConfigName: null,
		};
	},
	computed: {
		...mapState('config', {
			configuration: 'configuration',
		}),
		computedAllEmbeddedConfiguration() {
			return ConfigurationFactory.getAllEmbedded(this.configurationType);
		},
		computedEmbeddedConfig() {
			return ConfigurationFactory.getEmbedded(this.selectedConfigItem, this.configurationType);
		},
		computedRemoteConfig() {
			return ConfigurationFactory.getRemote(this.selectedConfigItem);
		},
		computedConfigItems() {
			let items = Object.keys(this.computedAllEmbeddedConfiguration);
			if (!this.showOverridden) {
				return items;
			}
			return items.sort((first, second) => {
				let firstOverridden = !!ConfigurationFactory.getRemote(first);
				let secondOverridden = !!ConfigurationFactory.getRemote(second);
				if (firstOverridden && secondOverridden) {
					if (first > second) {
						return 1;
					} else if (first < second) {
						return -1;
					} else {
						return 0;
					}
				} else if (!firstOverridden && !secondOverridden) {
					if (first > second) {
						return 1;
					} else if (first < second) {
						return -1;
					} else {
						return 0;
					}
				} else if (firstOverridden) {
					return -1;
				} else {
					return 1;
				}
			});
		},
		computedMessageDelete() {
			return this.$t('app.notification.PERMANENT_DELETION_OF_CONFIGURATION', {
				name: this.selectedConfigItem,
			});
		},
	},
	watch: {
		configuration: {
			handler(value) {
				this.refreshKey = Math.random();
			},
			deep: true,
		},
		selectedConfigItem: {
			handler(value) {
				if (value) {
					this.remoteConfigName = value;
					this.remoteConfig = cloneDeep(ConfigurationFactory.getRemote(value));
					this.drawDiff(this.computedEmbeddedConfig, this.remoteConfig);
				}
			},
		},
		remoteConfig: {
			handler(value) {
				if (value) {
					this.drawDiff(this.computedEmbeddedConfig, value);
				}
			},
			deep: true,
		},
	},
	methods: {
		drawDiff(source, target) {
			if (source && target) {
				let diffForVisual = diff(source, target);
				this.$nextTick((_) => {
					if (diffForVisual) {
						this.$refs.visualDiff.innerHTML = formatters.html.format(diffForVisual, source);
					} else {
						this.$refs.visualDiff.innerHTML = `No Diff`;
					}
				});
			}
		},
		toggleHideDiffUnchanged() {
			if (this.diffHideUnchanged) {
				formatters.html.hideUnchanged();
			} else {
				formatters.html.showUnchanged(true);
			}
		},
		isConfigurationOverridden(name) {
			return !!ConfigurationFactory.getRemote(name);
		},
		getEmbeddedConfig(name) {
			return ConfigurationFactory.getEmbedded(name, this.configurationType);
		},
		getRemoteConfig(name) {
			return this.remoteConfig;
		},
		uploadEmbeddedConfig(name) {
			this.$store
				.dispatch('config/uploadConfiguration', {
					name: name,
					value: cloneDeep(this.getEmbeddedConfig(name, this.configurationType)),
					type: this.configurationType,
				})
				.then((_) => {
					this.remoteConfig = cloneDeep(ConfigurationFactory.getRemote(name));
				});
		},
		editRemoteConfig(config) {
			this.remoteConfigEditorDialog = true;
		},
		saveRemoteConfig(config) {
			if (this.configuration.find((el) => el.name === this.remoteConfigName)) {
				RepositoryFactory.get('repoConfiguration')
					.update(this.remoteConfigName, {
						name: this.remoteConfigName,
						type: 'ui',
						value: config,
					})
					.then((response) => {
						this.$store.dispatch('config/loadConfiguration');
						this.dismissEditRemoteConfig();
						this.remoteConfig = response?.data?.value;
						this.drawDiff();
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			} else {
				RepositoryFactory.get('repoConfiguration')
					.create({
						name: this.remoteConfigName,
						type: 'ui',
						value: config,
					})
					.then((response) => {
						this.$store.dispatch('config/loadConfiguration');
						this.dismissEditRemoteConfig();
						this.remoteConfig = response?.data?.value;
						this.drawDiff();
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			}
		},
		initDeleteRemoteConfig(config) {
			this.deleteRemoteConfigDialog = true;
		},
		deleteRemoteConfig(config) {
			this.$store
				.dispatch('config/removeConfiguration', {
					name: config,
					value: null,
				})
				.then((_) => {
					this.deleteRemoteConfigDialog = false;
					this.remoteConfig = null;
					this.drawDiff();
				});
		},
		dismissEditRemoteConfig() {
			this.remoteConfigEditorDialog = false;
		},
		handleUpdateRemoteConfig(event) {
			this.remoteConfig = event;
		},
		getAllUIConfigurations() {
			const contentType = 'application/json';
			let resultConfig = {};

			for (let item in this.computedAllEmbeddedConfiguration) {
				resultConfig = {
					...resultConfig,
					[item]: this.computedAllEmbeddedConfiguration[item],
				};
			}

			let blob = new Blob([JSON.stringify(resultConfig, null, 2)], {
				type: contentType,
			});
			saveAs(
				blob,
				`all_embedded_configurations_${this.$moment(new Date()).format('DD_MM_YYYY')}.json`
			);
		},
	},
};
</script>

<style scoped>
@import '../../../../node_modules/vue-json-editor/assets/jsoneditor.css';
@import '../../../../node_modules/jsondiffpatch/dist/formatters-styles/html.css';
@import '../../../../node_modules/jsondiffpatch/dist/formatters-styles/annotated.css';

>>> .scroll-area {
	position: relative !important;
	height: 400px !important;
	width: 100% !important;
}

>>> .diff-style .jsondiffpatch-delta {
	font-family: 'Noto Sans', sans-serif !important;
	font-size: 12px !important;
}

>>> .diff-style {
	font-size: 12px !important;
}
</style>
