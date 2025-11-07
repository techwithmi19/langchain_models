<template>
	<v-container v-if="condition" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="condition" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>
					<v-tab>{{ $t('app.tab.EXTENSIONS') }}</v-tab>

					<v-tab-item>
						<v-expansion-panels v-model="panels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										details-fields-name="formBusinessPolicyCondition"
										entity-repository-name="repoBusinessPolicyRuleToCondition"
										permission-type="BusinessPolicyCondition"
										:input-entity="condition"
										@entitySaved="conditionChanged"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.entity.STATEMENTS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										ref="list"
										:parent-entity-id="condition.id"
										:parent-entity-change-request-id="condition.changeRequestId"
										parent-entity-id-key="policyConditionId"
										entity-name="Business Policy Statement Link"
										entity-short-name="Statement Link"
										entity-type-name="BusinessPolicyConditionToStatement"
										permission-type="BusinessPolicyConditionToStatement"
										create-button-name="Add"
										create-dialog-title-localization-key="app.label.ADD"
										disable-router-link
										entity-type="temporal"
										item-no-edit
										:card-wrapper="false"
										allow-add-sub-entity-to-active-parent
										@entityCreated="conditionChanged"
										@entitySaved="conditionChanged"
										@entityDeleted="conditionChanged"
									>
										<template v-slot:customCreationHeader>
											<div>
												<entity-creation-button
													:label="$t('app.label.ADD_BUSINESS_POLICY_STATEMENT_LINK')"
													permission-type="BusinessPolicyConditionToStatement"
													:parent-entity="condition"
													allow-add-sub-entity-to-active-parent
													@click="dialog = true"
												/>
											</div>
										</template>

										<template v-slot:customTableCol="{ entity, customHeader }">
											<business-rule-statement-value-render
												v-if="customHeader.value === 'value'"
												:entity="entity['policyStatement']"
												:definition="customHeader"
											/>

											<business-rule-statement-variable-render
												v-else-if="customHeader.value === 'variableRef'"
												:entity="entity['policyStatement']"
												:definition="customHeader"
											/>
										</template>
									</entity-list>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>
					<v-tab-item>
						<entity-extensions-wrapper
							:input-entity="condition"
							input-entity-repo-name="repoBusinessPolicyRuleToCondition"
							reference-type="BusinessPolicyCondition"
							@extendedParametersUpdated="conditionChanged"
							@extendedParametersDeleted="conditionChanged"
							@refresh="fetch"
						/>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>

		<entity-dialog
			v-model="dialog"
			:width="1000"
			:title="$t('app.label.BUSINESS_POLICY_STATEMENT_ASSIGNMENT')"
			@close="dialog = false"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<business-rule-condition-add-statement-component
					v-if="dialog"
					:business-policy-condition="condition"
					@statementAdded="handleStatementAdded"
					@update="requestClosureConfirmation(true)"
					@discard="dialog = false"
				/>
			</template>
		</entity-dialog>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import { mapGetters } from 'vuex';

import EntityForm from '@/components/commons/EntityForm';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';
import EntityList from '@/components/commons/EntityList';
import BusinessRuleConditionAddStatementComponent from '@/components/business-rule/business-policy-condition/BusinessRuleConditionAddStatementComponent';
import EntityDialog from '@/components/commons/EntityDialog';
import BusinessRuleStatementValueRender from '@/components/business-rule/business-policy-statement/list-utils/BusinessRuleStatementValueRender';
import BusinessRuleStatementVariableRender from '@/components/business-rule/business-policy-statement/list-utils/BusinessRuleStatementVariableRender';
import EntityExtensionsWrapper from '@/components/commons/utils/EntityExtensionsWrapper';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import EntityCreationButton from '@/components/commons/EntityCreationButton';

export default {
	name: 'BusinessRuleConditionView',
	components: {
		EntityCreationButton,
		EntityExtensionsWrapper,
		BusinessRuleStatementVariableRender,
		BusinessRuleStatementValueRender,
		EntityDialog,
		BusinessRuleConditionAddStatementComponent,
		EntityList,
		EntityForm,
		EntityViewLoader,
		EntityDetailsViewHeader,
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
	},
	data: () => ({
		panels: [0, 1],
		condition: null,

		dialog: false,
	}),
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		isCustom() {
			if (!this.condition) return false;
			return !!this.condition['customCondition'];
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
			value: this.condition,
		});
	},
	methods: {
		conditionChanged(entity) {
			if (entity && this.changeRequestId) {
				this.handleEntityChangeForGlobalTabs(entity, this.changeRequestId);
				this.fetch();
			}
		},
		fetch() {
			RepositoryFactory.get(TypeMetaFactory.getRepoName('BusinessPolicyCondition'))
				.get(this.id, this.changeRequestId)
				.then((response) => {
					if (response.data && response.data.length > 1) {
						EventBus.$emit(
							'global-info',
							'More than one Business Policy Condition was fetched - the first one is picked'
						);
					}
					this.condition = response.data[0];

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
		handleStatementAdded(event) {
			this.dialog = false;
			this.$refs.list.fetch();
		},
	},
};
</script>

<style scoped></style>
