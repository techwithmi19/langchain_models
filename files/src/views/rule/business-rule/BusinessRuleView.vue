<template>
	<v-container v-if="rule" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="rule" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class-name="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>
					<v-tab>{{ $t('app.label.CONDITIONS') }}</v-tab>
					<v-tab>{{ $t('app.label.EXTENSIONS') }}</v-tab>
					<v-tab v-if="computedIsAdvancedMode">{{
						$t('app.tab.PRODUCTION_TESTING_ADVANCED')
					}}</v-tab>
					<!-- <v-tab v-if="showGraph">Graph</v-tab> -->

					<v-tab-item>
						<v-expansion-panels v-model="panel">
							<v-expansion-panel>
								<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										details-fields-name="formBusinessPolicyRule"
										entity-repository-name="repoBusinessPolicyRule"
										permission-type="BusinessPolicyRule"
										:input-entity="rule"
										@entitySaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
							<v-expansion-panel>
								<v-expansion-panel-header
									v-if="
										rule['policyAction']
											? rule['policyAction']['policyActionType'] !== 'DISCOUNT_RULE'
											: true
									"
								>
									{{ $t('app.label.FILTERS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content
									v-if="
										rule['policyAction']
											? rule['policyAction']['policyActionType'] !== 'DISCOUNT_RULE'
											: true
									"
								>
									<entity-list
										ref="list"
										enable-entity-list
										:parent-entity-id="rule.id"
										:parent-entity-change-request-id="rule.changeRequestId"
										parent-entity-id-key="policyRuleId"
										entity-name="Business Rule Filter"
										entity-short-name="Filter"
										permission-type="BusinessPolicyRuleFilter"
										create-button-name="Add"
										create-dialog-title-localization-key="app.label.ADD"
										disable-router-link
										:card-wrapper="false"
										:table-no-padding="true"
										entity-type="immutable"
										allow-add-sub-entity-to-active-parent
										:enable-advanced-filters="false"
										:dynamic-disable-and-nullify-config="filterDynamicDisableConfig"
										@entityCreated="entitySaved"
										@entitySaved="entitySaved"
										@entityDeleted="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab-item>
						<business-rule-view-condition-list-component
							:rule="rule"
							:change-request-id="changeRequestId"
							@ruleUpdated="entitySaved"
						/>
					</v-tab-item>

					<v-tab-item>
						<entity-extensions-wrapper
							:input-entity="rule"
							input-entity-repo-name="repoBusinessPolicyRule"
							reference-type="BusinessPolicyRule"
							@extendedParametersUpdated="entitySaved"
							@extendedParametersDeleted="entitySaved"
							@refresh="fetch"
						/>
					</v-tab-item>

					<v-tab-item v-if="computedIsAdvancedMode">
						<entity-production-test-view :entity="rule" @ruleUpdated="entitySaved" />
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>
<script>
import { EventBus } from '@/plugins/event-bus';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { mapGetters } from 'vuex';

import EntityForm from '@/components/commons/EntityForm';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import BusinessRuleViewConditionListComponent from '@/components/business-rule/business-policy-rule/components/BusinessRuleViewConditionListComponent';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';
import EntityList from '@/components/commons/EntityList';
import EntityExtensionsWrapper from '@/components/commons/utils/EntityExtensionsWrapper';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import EntityProductionTestView from '@/components/versioning/entity-test/EntityProductionTestView';
import store from '@/store/store';

export default {
	name: 'BusinessRuleView',
	components: {
		EntityProductionTestView,
		EntityExtensionsWrapper,
		EntityList,
		EntityForm,
		EntityViewLoader,
		EntityDetailsViewHeader,
		BusinessRuleViewConditionListComponent,
	},
	mixins: [globalFetchMixin, EntitySelectionFetchMode, GlobalTabsMixin],
	props: {
		id: {
			type: String,
			required: true,
		},
		changeRequestId: {
			type: String,
		},
		showGraph: {
			type: Boolean,
			default: true,
		},
	},
	data: () => ({
		rule: null,
		panel: 0,
		filters: [],
		conditions: [],
		selectionFetchMode: null,
		selectionFetchModeId: null,
		filterDynamicDisableConfig: {
			isIgnoreSubCategories: (entity) =>
				(!!entity.technicalCategoryId || !!entity.productCatalogId) &&
				!entity.productOfferingId &&
				!entity.hCategoryId,
		},
	}),
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		computedIsAdvancedMode() {
			return store.getters['config/getAdvancedMode'];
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
			value: this.rule,
		});
	},
	methods: {
		fetch() {
			RepositoryFactory.get(TypeMetaFactory.getRepoName('BusinessPolicyRule'))
				.get(this.id, this.changeRequestId)
				.then((response) => {
					if (response.data && response.data.length > 1) {
						EventBus.$emit(
							'global-info',
							'More than one Business Policy Rule was fetched - the first one is picked'
						);
					}
					this.rule = response.data[0];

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
		entitySaved(entity) {
			if (entity) {
				if (entity.type === 'BusinessPolicyRule') {
					this.handleEntityChangeForGlobalTabs(entity, this.changeRequestId);
					this.fetch();
				} else {
					this.handleEntityChangeForGlobalTabs(
						Object.assign({}, this.rule, {
							changeRequestId: entity.changeRequestId,
						}),
						this.changeRequestId
					);
					this.fetch();
				}
			}
		},
	},
};
</script>
