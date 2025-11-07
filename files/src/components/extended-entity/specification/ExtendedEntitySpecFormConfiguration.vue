<template>
	<div v-frag>
		<v-card elevation="1">
			<v-container fluid>
				<v-row v-if="!remoteConfig">
					<v-col class="d-flex flex-row align-center">
						<entity-secure-button
							action="create"
							:permission-type="permissionType"
							button-name="createRemoteConfiguration"
							:label="$t('app.label.CREATE_ACTION')"
							color="primary"
							content-class="mr-2"
							:disabled="!entityProperties"
							:disabled-message="$t('app.error.EXTENDED_ENTITY_NO_PROPERTIES')"
							@click="createNewConfiguration"
						/>
						<v-spacer />
					</v-col>
				</v-row>

				<template v-else>
					<v-row>
						<v-col class="d-flex flex-row align-center">
							<entity-secure-button
								action="edit"
								:permission-type="permissionType"
								button-name="editRemoteConfiguration"
								:label="$t('app.label.EDIT_ACTION')"
								color="primary"
								content-class="mr-2"
								@click="editRemoteConfig"
							/>
							<entity-secure-button
								v-if="remoteConfig"
								action="edit"
								:permission-type="permissionType"
								button-name="resetRemoteConfiguration"
								:label="$t('app.label.RESET')"
								color="primary"
								content-class="mr-2"
								@click="initResetChangesToConfig"
							/>
							<entity-secure-button
								v-if="remoteConfig"
								action="delete"
								:permission-type="permissionType"
								button-name="deleteRemoteConfiguration"
								:label="$t('app.label.DELETE_ACTION')"
								color="primary"
								@click="initDeleteRemoteConfig"
							/>
						</v-col>
					</v-row>
					<v-row class="overline">
						<v-col class="d-flex flex-row align-center">
							<span>
								{{ $t('app.label.REMOTE_CONFIG') }}
							</span>
						</v-col>
					</v-row>
					<v-row>
						<v-col cols="12">
							<vue-perfect-scrollbar
								v-if="remoteConfig"
								class="scroll-area"
								:settings="scrollSettings"
							>
								<pre class="pa-1 diff-style" style="width: 100%">
                  {{ JSON.stringify(remoteConfig, null, 2).trim() }}
                </pre>
							</vue-perfect-scrollbar>
							<template v-else> {{ $t('app.label.CONFIGURATION_IS_EMPTY') }} </template>
						</v-col>
					</v-row>
				</template>
			</v-container>
		</v-card>

		<entity-dialog
			v-if="computedIfRemoteConfigExists"
			v-model="remoteConfigEditorDialog"
			:width="800"
			:title="$t('app.label.EDIT_REMOTE_CONFIG')"
			@close="dismissEditRemoteConfig"
		>
			<configuration-json-editor
				v-model="remoteConfig"
				:show-controls="true"
				@json-save="saveRemoteConfig"
			>
				<template v-slot:prepend>
					<div>
						<div class="overline">
							{{ $t('app.label.CONFIGURATION') }}
						</div>
						<div class="body-2">{{ computedRemoteConfigName }}</div>
					</div>
				</template>
			</configuration-json-editor>
		</entity-dialog>

		<entity-dialog
			v-if="computedRemoteConfigName"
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
						class="mr-2"
						color="primary"
						action="delete"
						:permission-type="permissionType"
						@click="deleteRemoteConfig(computedRemoteConfigName)"
					/>
					<cancel-action-button class="ml-2" @cancelAction="deleteRemoteConfigDialog = false" />
				</div>
			</div>
		</entity-dialog>

		<entity-dialog
			v-if="computedRemoteConfigName"
			v-model="resetChangesToConfigDialog"
			:title="$t('app.label.RESET_REMOTE_CONFIG')"
			@close="resetChangesToConfigDialog = false"
		>
			<div class="pt-4">
				<span class="body-1">
					{{ computedMessageReset }}
				</span>
				<div class="d-flex flex-row align-center pt-4">
					<entity-secure-button
						:label="$t('app.label.RESET')"
						class="mr-2"
						color="primary"
						action="restore"
						:permission-type="permissionType"
						@click="resetChangesToConfig"
					/>
					<cancel-action-button class="ml-2" @cancelAction="resetChangesToConfigDialog = false" />
				</div>
			</div>
		</entity-dialog>

		<div v-if="remoteConfig" class="mt-2">
			<entity-form-designer
				:input-form-config="remoteConfig"
				disable-parent-layout-config
				hide-controls
				drag-and-drop-group="null"
			/>
		</div>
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
import CancelActionButton from '@/components/commons/utils/CancelActionButton';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import EntityFormDesigner from '@/components/commons/form-designer/EntityFormDesigner';

export default {
	name: 'ExtendedEntitySpecFormConfiguration',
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
		entityName: {
			type: String,
			required: true,
		},
		entityProperties: {
			type: Array,
		},
	},
	data() {
		return {
			settings: {
				maxScrollbarLength: 60,
			},
			remoteConfigEditorDialog: false,
			scrollSettings: {
				maxScrollbarLength: 60,
				wheelSpeed: 0.5,
				suppressScrollX: true,
			},
			deleteRemoteConfigDialog: false,
			remoteConfig: null,
			remoteConfigName: null,
			resetChangesToConfigDialog: false,
		};
	},
	computed: {
		...mapState('config', {
			configuration: 'configuration',
		}),
		computedRemoteConfigName() {
			return TypeMetaFactory.getFormConfigName(this.entityName);
		},
		computedIfRemoteConfigExists() {
			return !!this.configuration.find((el) => el.name === this.computedRemoteConfigName);
		},
		computedGenericForm() {
			const keyValueList = {
				text: 'text-input',
				'text-description': 'text-description',
				number: 'number-input',
				bool: 'checkbox',
			};

			if (this.entityProperties !== null) {
				let result = [];

				for (let field of this.entityProperties) {
					result.push({
						formRowCols: [
							{
								name: 'Col 1',
								formFields: [
									{
										value: `${field.name}`,
										type: `${keyValueList[field.dataType]}`,
										text: `${field.displayName}`,
										isExtended: true,
									},
								],
							},
						],
					});
				}

				return {
					formRows: [...result],
				};
			}
			return null;
		},
		computedMessageDelete() {
			return this.$t('app.notification.PERMANENT_DELETION_OF_CONFIGURATION', {
				name: this.computedRemoteConfigName,
			});
		},
		computedMessageReset() {
			return this.$t('app.notification.PERMANENT_RESET_OF_CONFIGURATION', {
				name: this.computedRemoteConfigName,
			});
		},
	},
	mounted() {
		this.getRemoteConfig();
	},
	methods: {
		createNewConfiguration() {
			if (this.computedIfRemoteConfigExists && !this.remoteConfig) {
				this.resetChangesToConfig();
			} else {
				RepositoryFactory.get('repoConfiguration')
					.create({
						name: this.computedRemoteConfigName,
						type: 'ui',
						value: this.computedGenericForm,
					})
					.then((response) => {
						this.$store.dispatch('config/loadConfiguration');
						this.dismissEditRemoteConfig();
						this.remoteConfig = response?.data?.value;
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			}
		},
		getRemoteConfig() {
			this.remoteConfig = ConfigurationFactory.getRemote(this.computedRemoteConfigName);
		},
		editRemoteConfig() {
			this.remoteConfigEditorDialog = true;
		},
		saveRemoteConfig(config) {
			if (this.configuration.find((el) => el.name === this.computedRemoteConfigName)) {
				RepositoryFactory.get('repoConfiguration')
					.update(this.computedRemoteConfigName, {
						name: this.computedRemoteConfigName,
						type: 'ui',
						value: config,
					})
					.then((response) => {
						this.$store.dispatch('config/loadConfiguration');
						this.dismissEditRemoteConfig();
						this.remoteConfig = response?.data?.value;
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			} else {
				RepositoryFactory.get('repoConfiguration')
					.create({
						name: this.computedRemoteConfigName,
						type: 'ui',
						value: config,
					})
					.then((response) => {
						this.$store.dispatch('config/loadConfiguration');
						this.dismissEditRemoteConfig();
						this.remoteConfig = response?.data?.value;
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			}
		},
		initDeleteRemoteConfig() {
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
				});
		},
		dismissEditRemoteConfig() {
			this.remoteConfigEditorDialog = false;
			this.getRemoteConfig();
		},
		handleUpdateRemoteConfig(event) {
			this.remoteConfig = event;
		},
		initResetChangesToConfig() {
			this.resetChangesToConfigDialog = true;
		},
		resetChangesToConfig() {
			RepositoryFactory.get('repoConfiguration')
				.update(this.computedRemoteConfigName, {
					name: this.computedRemoteConfigName,
					type: 'ui',
					value: this.computedGenericForm,
				})
				.then((response) => {
					this.$store.dispatch('config/loadConfiguration');
					this.remoteConfig = response?.data?.value;
					this.resetChangesToConfigDialog = false;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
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
