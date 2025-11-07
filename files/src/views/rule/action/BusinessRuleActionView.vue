<template>
	<v-container v-if="action" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="action" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>
					<v-tab>{{ $t('app.label.USED_BY') }}</v-tab>
					<v-tab>{{ $t('app.label.EXTENSIONS') }}</v-tab>

					<v-tab-item>
						<v-expansion-panels v-model="panels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.DETAILS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<business-rule-action-management-component
										:input-entity="action"
										action-override="view"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
							<v-expansion-panel v-if="getLocalizationState">
								<v-expansion-panel-header>
									<span>
										{{ $t('app.label.LOCALIZATION') }}
										<v-icon small>{{ globalIcons.actions.localize }}</v-icon>
									</span>
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-localization-form
										:input-entity="action"
										entity-repository-name="repoBusinessPolicyAction"
										@entityLocalizationSaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>
					<v-tab-item>
						<v-expansion-panels :value="0">
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.tab.BUSINESS_RULES') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										entity-type-name="BusinessPolicyRule"
										item-no-create
										:pre-filter-query="computedPreFilterUsedBy"
										:card-wrapper="false"
										table-no-padding
										item-no-delete
										item-no-edit
										:enable-advanced-filters="true"
										:auto-inject-actions="false"
										hide-creation-button
										entity-type="temporal"
										permission-type="BusinessPolicyRule"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>
					<v-tab-item>
						<entity-extensions-management
							:input-entity="action"
							entity-repository-name="repoBusinessPolicyAction"
							@extendedParametersUpdated="entitySaved"
							@extendedParametersDeleted="entitySaved"
							@refresh="fetch"
						/>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EntityLocalizationForm from '@/components/commons/EntityLocalizationForm';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntityExtensionsManagement from '@/components/commons/EntityExtensionsManagement';
import BusinessRuleActionManagementComponent from '@/components/business-rule/business-policy-action/BusinessRuleActionManagementComponent';
import EntityList from '@/components/commons/EntityList';

export default {
	name: 'BusinessRuleActionView',
	components: {
		EntityList,
		BusinessRuleActionManagementComponent,
		EntityViewLoader,
		EntityLocalizationForm,
		EntityDetailsViewHeader,
		EntityExtensionsManagement,
	},
	mixins: [EntitySelectionFetchMode, GlobalTabsMixin],
	props: {
		id: {
			type: String,
			required: true,
		},
		changeRequestId: {
			type: String,
			required: true,
		},
	},
	data: () => ({
		action: null,
		panels: [0],
		selectionFetchMode: null,
		selectionFetchModeId: null,
	}),
	computed: {
		...mapGetters('config', {
			getLocalizationState: 'getLocalizationState',
		}),
		computedPreFilterUsedBy() {
			return `policyActionId==${this.id}`;
		},
	},
	watch: {
		id() {
			this.fetch();
		},
		changeRequestId() {
			this.fetch();
		},
	},
	mounted() {
		this.fetch();
	},
	activated() {
		this.$store.dispatch('catalog/setContextEntity', {
			id: this.id,
			value: this.action,
		});
	},
	methods: {
		entitySaved(entity) {
			if (entity) {
				this.handleEntityChangeForGlobalTabs(entity, this.changeRequestId);
				this.fetch();
			}
		},
		fetch() {
			RepositoryFactory.get('repoBusinessPolicyAction')
				.get(this.id, this.changeRequestId)
				.then((response) => {
					this.action = response.data[0];

					let fetchMode = this.calculateSelectionFetchMode(response.data[0]);
					if (fetchMode) {
						this.selectionFetchMode = fetchMode.selectionFetchMode;
						this.selectionFetchModeId = fetchMode.selectionFetchModeId;
					}

					this.$store.dispatch('catalog/setContextEntity', {
						id: this.id,
						value: response.data[0],
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
	},
};
</script>

<style scoped></style>
