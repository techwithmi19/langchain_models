<template>
	<div v-frag>
		<div class="d-flex flex-row justify-start pb-2">
			<entity-secure-button
				v-if="computedReadonly"
				action="update"
				permission-type="BusinessPolicyRule"
				color="primary"
				:label="$t('app.label.EDIT_ACTION')"
				content-class="mr-2"
				:disabled="computedEditDisabled"
				:disabled-message="computedEditMessage"
				@click="action = 'edit'"
			/>
			<entity-secure-button
				v-else-if="!computedReadonly"
				action="update"
				permission-type="BusinessPolicyRule"
				color="primary"
				:label="$t('app.label.SAVE_ACTION')"
				content-class="mr-2"
				:disabled="computedEditDisabled || expressionInvalid"
				:disabled-message="computedEditMessage"
				@click="create"
			/>
			<cancel-action-button v-if="!computedReadonly" @cancelAction="cancelAction" />
		</div>

		<expression-component
			v-model="query"
			class="my-2"
			:operators="operators"
			:conditions="conditions"
			:readonly="computedReadonly"
			@expressionInvalid="expressionInvalid = $event"
		/>
	</div>
</template>
<script>
import EntitySecureButton from '../../../commons/security/access-control/EntitySecureButton';
import ExpressionComponent from './expression-group/ExpressionComponent';
import { ManageableEntityChecker } from '@/utils/ManageableEntityChecker';
import { EventBus } from '@/plugins/event-bus';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { mapGetters } from 'vuex';
import CancelActionButton from '@/components/commons/utils/CancelActionButton';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';

export default {
	name: 'BusinessRuleExpressionWizardComponent',
	components: {
		CancelActionButton,
		EntitySecureButton,
		ExpressionComponent,
	},
	mixins: [globalFetchMixin],
	props: {
		rule: {
			type: Object,
			required: true,
		},
		conditions: {
			type: Array,
			default: () => [],
		},
		changeRequestId: {
			type: String,
		},
	},
	data: () => ({
		action: 'view',
		operators: ['AND', 'OR'],
		/*query: {
			children: [
				{
					value: null,
					not: false,
					operator: 'AND',
					type: 'rule',
				},
			],
			operator: 'AND',
			not: false,
			type: 'group',
		},*/
		query: {},
		expressionInvalid: false,
		showEditButton: true,
	}),
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
			getChangeRequestById: 'getChangeRequestById',
		}),
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		computedResolvedCR() {
			let cr = this.changeRequestId;
			return this.getChangeRequestById(cr);
		},
		computedReadonly() {
			return this.action === 'view';
		},
		computedEditDisabled() {
			let result = ManageableEntityChecker.checkEntityManageable(this.rule, 'update');
			return !result.isManageable;
		},
		computedDisabled() {
			return !(
				this.conditions.length &&
				this.getSelectedChangeRequest &&
				!this.getSelectedChangeRequest.branch.isActive &&
				!(
					this.rule['lockedByChangeRequestId'] &&
					this.rule['lockedByChangeRequestId'] !== this.getSelectedChangeRequest.id
				)
			);
		},
		computedMessage() {
			if (!this.getSelectedChangeRequest) {
				return this.$t('app.error.NO_SELECTED_CHANGE_REQUEST');
			} else if (this.getSelectedChangeRequest.branch.isActive) {
				return this.$t('app.error.SELECTED_CHANGE_REQUEST_IS_ACTIVE');
			} else if (this.computedReadonly) {
				return 'View mode';
			} else if (
				this.rule['lockedByChangeRequestId'] &&
				this.rule['lockedByChangeRequestId'] !== this.getSelectedChangeRequest.id
			) {
				return this.$t('app.error.ENTITY_IS_LOCKED');
			} else if (!this.conditions.length) {
				return 'There are no conditions links to add to expression';
			}
			return this.$t('app.error.UNKNOWN');
		},
		computedEditMessage() {
			if (!this.getSelectedChangeRequest) {
				return this.$t('app.error.NO_SELECTED_CHANGE_REQUEST');
			} else if (this.getSelectedChangeRequest.branch.isActive) {
				return this.$t('app.error.SELECTED_CHANGE_REQUEST_IS_ACTIVE');
			} else if (!this.rule) {
				return 'ERROR: No entity specified';
			} else if (
				this.rule['lockedByChangeRequestId'] &&
				this.rule['lockedByChangeRequestId'] !== this.getSelectedChangeRequest.id
			) {
				return this.$t('app.error.ENTITY_IS_LOCKED');
			} else if (this.expressionInvalid) {
				return 'Expression is invalid';
			}
			return this.$t('app.error.UNKNOWN');
		},
		computedAvailability() {
			return {
				disabled: this.computedDisabled,
				disabledMessage: this.computedMessage,
				readonly: this.computedReadonly,
			};
		},
		computedConditions() {
			let conditionsLinks = this.conditions.map((conditionLink) => {
				conditionLink.value = conditionLink.id;
				conditionLink.label = conditionLink.name;
				return conditionLink;
			});
			return conditionsLinks;
		},
	},
	watch: {
		'rule.conditionsBooleanExpression': {
			deep: true,
			handler(value) {
				if (value) {
					let expression = JSON.parse(value);
					this.query = expression;
				}
			},
		},
	},
	mounted() {
		if (this.rule.conditionsBooleanExpression) {
			let expression = JSON.parse(this.rule.conditionsBooleanExpression);
			this.query = expression;
		}
	},
	methods: {
		create() {
			let finalRule = Object.assign({}, this.rule, {
				conditionsBooleanExpression: JSON.stringify(this.query),
			});
			RepositoryFactory.get(TypeMetaFactory.getRepoName('BusinessPolicyRule'))
				.update(finalRule.id, finalRule)
				.then((response) => {
					this.$emit('expressionCreated', response.data);
					this.action = 'view';
					this.query = {
						children: [],
					};
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		cancelAction() {
			if (this.rule.conditionsBooleanExpression) {
				let expression = JSON.parse(this.rule.conditionsBooleanExpression);
				this.query = expression;
			}
			this.action = 'view';
		},
	},
};
</script>
<style scoped>
.scroll-area {
	position: relative;
	margin: 0;
	width: 100%;
	height: 45vh;
}
</style>
