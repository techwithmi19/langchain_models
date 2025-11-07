<template>
	<v-expansion-panels v-model="panels" multiple>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.INFO') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<div class="text-body-2">
					{{
						$t('app.label.ENABLED_MODULES', {
							names: getSubModules.toString(),
						})
					}}
				</div>
				<div class="text-body-2">
					{{ $t('app.label.PIM_CORE_VERSION', { coreVersion: coreVersion }) }}
				</div>
				<div class="text-body-2">
					{{
						$t('app.label.DEFAULT_API_TIMEOUT', {
							value: getLongAPICallTimeout,
						})
					}}
				</div>
				<div class="text-body-2">
					{{
						$t('app.label.LONG_CALL_API_TIMEOUT', {
							value: getLongAPICallTimeout,
						})
					}}
				</div>
			</v-expansion-panel-content>
		</v-expansion-panel>

		<v-expansion-panel>
			<v-expansion-panel-header>{{ $t('app.label.FEATURES') }} </v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-data-table
					entity-headers-name="headersFeatureConfiguration"
					:entities="computedFeaturesList"
					:search="search"
					item-no-delete
					item-no-edit
					:auto-inject-actions="false"
					no-padding
					@refreshDataTableData="refreshDataTableData"
					@searchInput="search = $event"
				></entity-data-table>
			</v-expansion-panel-content>
		</v-expansion-panel>

		<v-expansion-panel>
			<v-expansion-panel-header>{{ $t('app.label.REFERENCES') }} </v-expansion-panel-header>
			<v-expansion-panel-content>
				<references-lists-component />
			</v-expansion-panel-content>
		</v-expansion-panel>
		<v-expansion-panel>
			<v-expansion-panel-header>{{ $t('app.label.ENTITY_TYPES') }}</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					entity-repository-name="repoEntityTypeList"
					entity-table-config-name="headersEntityTypeList"
					:card-wrapper="false"
					:auto-inject-actions="false"
					disable-router-link
					hide-creation-button
					item-no-edit
					item-no-create
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>
		<v-expansion-panel>
			<v-expansion-panel-header>{{ $t('app.label.PERMISSION_SUBJECTS') }}</v-expansion-panel-header>
			<v-expansion-panel-content>
				<permissions-subject-list-component />
			</v-expansion-panel-content>
		</v-expansion-panel>
	</v-expansion-panels>
</template>

<script>
import ReferencesListsComponent from '@/components/meta/references/ReferencesListsComponent';
import PermissionsSubjectListComponent from '@/components/meta/permissions-subject/PermissionsSubjectListComponent';
import { mapGetters } from 'vuex';
import EntityList from '@/components/commons/EntityList';
import EntityDataTable from '@/components/commons/EntityDataTable';

export default {
	name: 'SystemInfo',
	components: {
		EntityList,
		PermissionsSubjectListComponent,
		ReferencesListsComponent,
		EntityDataTable,
	},
	data() {
		return {
			panels: [0, 1, 2, 3, 4],
			coreVersion: null,
			search: '',
		};
	},
	computed: {
		...mapGetters('applicationState', {
			getSubModules: 'getSubModules',
			getLongAPICallTimeout: 'getLongAPICallTimeout',
			getDefaultAPICallTimeout: 'getDefaultAPICallTimeout',
			getFeatures: 'getFeatures',
		}),
		computedFeaturesList() {
			let featuresItems = [];
			this.getFeatures.forEach((el) => {
				featuresItems.push({
					name: el.name,
					isEnabled: el.isEnabled ? this.$t('app.label.YES') : this.$t('app.label.NO'),
					description: el.description,
				});
			});
			return featuresItems;
		},
	},
	mounted() {
		this.getActuatorInfo();
	},
	methods: {
		getActuatorInfo() {
			let promise = this.axios.get('/actuator/info', {
				timeout: this.getLongAPICallTimeout * 1000,
			});
			promise.then((resp) => {
				this.coreVersion = JSON.stringify(resp.data['build']);
			});
		},
		refreshDataTableData() {
			this.$store.dispatch('applicationState/refreshFeatures');
		},
	},
};
</script>

<style scoped></style>
