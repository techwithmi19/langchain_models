<template>
	<v-expansion-panels v-model="panels" multiple>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.ENVIRONMENTS') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-data-table
					entity-headers-name="headersEnvironment"
					:entities="getEnvironmentConfiguration"
					permission-type="ConfigurationEnvironment"
					:non-version-actions="true"
					:item-no-delete="true"
					:search="search"
					@initEditingOfEntity="initEditingOfEntity"
					@refreshDataTableData="refreshEnvironment"
					@searchInput="search = $event"
				>
					<template v-slot:tableHeader>
						<v-row>
							<v-col class="py-0 px-0 d-flex flex-row align-center">
								<entity-creation-button
									:label="`${$t('app.label.NEW_ACTION')} ${$t('app.label.ENVIRONMENT')}`"
									permission-type="ConfigurationEnvironment"
									actions-no-disable
									@create="initCreationOfEntity"
								/>
							</v-col>
						</v-row>
					</template>
				</entity-data-table>

				<entity-dialog
					v-model="dialog"
					:width="500"
					:title="actionOverride === 'create' ? 'New Environment' : 'Edit Environment'"
					@close="actionDiscardCreateEditEntity"
				>
					<template v-slot:default="{ requestClosureConfirmation }">
						<entity-form
							details-fields-name="environment"
							:action-override="actionOverride"
							permission-type="ConfigurationEnvironment"
							:actions-no-disable="true"
							:input-entity="tempEntity"
							:dynamic-hide-and-nullify-config="hideNullifyConfig"
							@entityCreationDelegate="entityCreationDelegate"
							@entitySavingDelegate="entitySavingDelegate"
							@actionDiscardCreateEditEntity="actionDiscardCreateEditEntity"
							@entity-updated="requestClosureConfirmation(true)"
						/>
					</template>
				</entity-dialog>
			</v-expansion-panel-content>
		</v-expansion-panel>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.GITLAB_CONFIGURATION') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<git-lab-configuration />
			</v-expansion-panel-content>
		</v-expansion-panel>
	</v-expansion-panels>
</template>

<script>
import { mapGetters } from 'vuex';
import EntityForm from '../commons/EntityForm';
import EntityDataTable from '../commons/EntityDataTable';
import EntityCreationButton from '../commons/EntityCreationButton';
import GitLabConfiguration from './GitLabConfiguration';
import EntityDialog from '@/components/commons/EntityDialog';

export default {
	name: 'EnvironmentConfiguration',
	components: {
		EntityDialog,
		EntityCreationButton,
		EntityDataTable,
		EntityForm,
		GitLabConfiguration,
	},
	data() {
		return {
			dialog: false,
			search: null,
			tempEntity: null,
			actionOverride: 'create',
			panels: [0, 1],
		};
	},
	computed: {
		...mapGetters('config', {
			getEnvironmentConfiguration: 'getEnvironmentConfiguration',
		}),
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
		hideFunction(field, action, entity, entityDelta) {
			return (
				(field.value === 'publicGateway' || field.value === 'runtimeCatalogEndpoint') &&
				(entity.type === 'masterECAEnvironment' || entity.type === 'distributionECAEnvironment')
			);
		},

		initCreationOfEntity() {
			this.actionOverride = 'create';
			this.tempEntity = Object.assign({}, null);
			this.dialog = true;
		},
		refreshEnvironment() {
			this.$store.dispatch('config/loadEnvironmentConfiguration');
		},
		entityCreationDelegate(value) {
			this.$store.dispatch('config/createEnvironmentConfiguration', value).then((_) => {
				this.actionDiscardCreateEditEntity();
			});
		},
		initEditingOfEntity(value) {
			if (value) {
				this.actionOverride = 'edit';
				this.tempEntity = Object.assign({}, value);
				this.dialog = true;
			}
		},
		entitySavingDelegate(value) {
			this.$store.dispatch('config/uploadEnvironmentConfiguration', value).then((_) => {
				this.actionDiscardCreateEditEntity();
			});
		},
		actionDiscardCreateEditEntity() {
			this.actionOverride = 'create';
			this.tempEntity = Object.assign({}, null);
			this.dialog = false;
		},
	},
};
</script>

<style scoped></style>
