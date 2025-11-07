<template>
	<v-expansion-panels v-if="rule" v-model="panel" multiple>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.CONDITIONS_BOOLEAN_EXPRESSION') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<business-rule-expression-wizard-component
					:rule="rule"
					:conditions="conditionsLinks"
					:change-request-id="changeRequestId"
					@expressionCreated="expressionCreated"
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>
		<v-expansion-panel>
			<v-expansion-panel-header>{{ $t('app.label.CONDITIONS') }}</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					ref="list"
					:parent-entity-id="rule.id"
					:parent-entity-change-request-id="rule.changeRequestId"
					parent-entity-id-key="policyRuleId"
					entity-name="Policy Condition Link"
					entity-short-name="Policy Condition Link"
					entity-type-name="BusinessPolicyRuleToCondition"
					permission-type="BusinessPolicyRuleToCondition"
					create-button-name="Add"
					disable-router-link
					:card-wrapper="false"
					:enable-draft-tabs="false"
					entity-type="immutable"
					allow-add-sub-entity-to-active-parent
					item-no-edit
					create-dialog-title-localization-key="app.label.ADD"
					@entityDeleted="entityDeleted"
				>
					<template v-slot:entity-form="{ formEntity, action, parentEntityId }">
						<business-rule-condition-use-form-component
							:action-override="action"
							:input-entity="formEntity"
							:parent-entity-id="parentEntityId"
							@created="entityCreated"
							@saved="entitySaved"
							@discard="discard"
						/>
					</template>
				</entity-list>
			</v-expansion-panel-content>
		</v-expansion-panel>
	</v-expansion-panels>
</template>
<script>
import { EventBus } from '@/plugins/event-bus';
import { mapGetters, mapMutations } from 'vuex';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';

import EntityList from '../../../commons/EntityList';
import BusinessRuleExpressionWizardComponent from './BusinessRuleExpressionWizardComponent';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import BusinessRuleConditionUseFormComponent from '@/components/business-rule/business-policy-rule/components/BusinessRuleConditionUseFormComponent';

export default {
	name: 'BusinessRuleViewConditionListComponent',
	components: {
		BusinessRuleConditionUseFormComponent,
		EntityList,
		BusinessRuleExpressionWizardComponent,
	},
	mixins: [globalFetchMixin, EntitySelectionFetchMode],
	props: {
		rule: Object,
		changeRequestId: {
			type: String,
		},
	},
	data: () => ({
		panel: [0, 1],
		dialog: false,
		deleteDialog: false,
		search: '',
		conditions: [],
		subscription: null,
		conditionToDelete: null,
		conditionsLinks: [],
	}),
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
		}),
	},
	mounted() {
		this.fetchRuleConditions();
	},
	methods: {
		fetchRuleConditions() {
			let fetchMode = this.calculateNestedEntitySelectionFetchMode(this.rule, false);
			this.globalFetch(
				'repoBusinessPolicyRuleToCondition',
				fetchMode.selectionFetchMode,
				fetchMode.selectionFetchModeId,
				this.rule.id
			)
				/*			RepositoryFactory.get('repoRuleParentToPolicyConditionRepository')
				.getMergedByCRId(this.changeRequestId, this.rule.id)*/
				.then((response) => {
					let resp = response.data;
					this.conditionsLinks = resp.map((item) => {
						return { id: item.id, name: item.name };
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		expressionCreated(entity) {
			this.$emit('ruleUpdated', entity);
		},
		entityCreated(entity) {
			this.discard();
			this.$refs.list.fetch();
			this.fetchRuleConditions();
			this.$emit('ruleUpdated', entity);
		},
		entitySaved() {
			this.discard();
			this.$refs.list.fetch();
		},
		entityDeleted() {
			this.fetchRuleConditions();
		},
		discard() {
			this.$refs.list.discardEntityDetailsDialog();
		},
	},
};
</script>
