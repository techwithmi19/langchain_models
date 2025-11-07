<template>
	<v-container fluid>
		<v-row>
			<v-col class="d-flex flex-row align-center">
				<dashboard-view-header :guide-page="'07__Tags/tags'" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-expansion-panels v-model="panels" multiple>
					<v-expansion-panel>
						<v-expansion-panel-header>
							{{ $t('app.tags.TAGS') }}
						</v-expansion-panel-header>
						<v-expansion-panel-content>
							<entity-list
								permission-type="Tag"
								:disable-router-link="true"
								entity-name="Tag"
								entity-short-name="Tag"
								:show-title="false"
								:card-wrapper="false"
								:dialog-max-width="400"
								:actions-no-disable="true"
								:non-version-actions="true"
								:item-no-edit="true"
								:auto-inject-actions="true"
								table-no-padding
								:enable-advanced-filters="false"
							/>
						</v-expansion-panel-content>
					</v-expansion-panel>

					<v-expansion-panel>
						<v-expansion-panel-header>
							{{ $t('app.tags.TAG_GROUPS') }}
						</v-expansion-panel-header>
						<v-expansion-panel-content>
							<entity-list
								ref="list"
								permission-type="TagGroup"
								:disable-router-link="true"
								entity-name="Tag Group"
								entity-short-name="Tag Group"
								:show-title="false"
								:card-wrapper="false"
								:dialog-max-width="400"
								:actions-no-disable="true"
								:non-version-actions="true"
								item-no-edit
								table-no-padding
								:enable-advanced-filters="false"
								:custom-actions="extendedParamsAction"
							>
								<template v-slot:entityListAppend>
									<entity-dialog
										v-model="extendedParamsDialog"
										:title="$t('app.label.EXTENDED_PARAMS')"
										:width="900"
										@close="closeExtendedParamsDialog"
									>
										<entity-extensions-management
											v-if="extendedParamsEntity"
											:input-entity="extendedParamsEntity"
											:card-wrapper="false"
											@refresh="refreshTagGroup"
											@extendedParametersUpdateDelegate="extendedParametersActionDelegate"
											@extendedParametersDeleteDelegate="extendedParametersActionDelegate"
										/>
									</entity-dialog>
								</template>
							</entity-list>
						</v-expansion-panel-content>
					</v-expansion-panel>
				</v-expansion-panels>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import DashboardViewHeader from '@/components/commons/utils/DashboardViewHeader';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import EntityList from '@/components/commons/EntityList';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityExtensionsManagement from '@/components/commons/EntityExtensionsManagement';

export default {
	name: 'TagDashboard',
	components: {
		EntityExtensionsManagement,
		EntityDialog,
		EntityList,
		DashboardViewHeader,
	},
	data() {
		return {
			panels: [0, 1],
			extendedParamsDialog: false,
			extendedParamsEntity: null,
		};
	},
	computed: {
		extendedParamsAction() {
			return [
				{
					type: 'extended',
					action: 'read',
					visible: true,
					icon: this.globalIcons.actions.extended,
					disable: false,
					label: this.$t('app.label.EXTENDED_PARAMS_ACTION'),
					actionFunction: (entity) => this.openExtendedParams(entity),
				},
			];
		},
	},
	methods: {
		openExtendedParams(entity) {
			this.extendedParamsEntity = entity;
			this.extendedParamsDialog = true;
		},
		closeExtendedParamsDialog() {
			this.extendedParamsEntity = null;
			this.extendedParamsDialog = false;
		},
		extendedParametersActionDelegate(payload) {
			RepositoryFactory.get('repoTagGroup')
				.update(this.extendedParamsEntity.name, payload)
				.then((_) => {
					this.$refs.list.fetch();
					this.closeExtendedParamsDialog();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		refreshTagGroup() {
			RepositoryFactory.get('repoTagGroup')
				.get(this.extendedParamsEntity.name)
				.then((response) => {
					this.extendedParamsEntity = response.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
	},
};
</script>

<style scoped></style>
