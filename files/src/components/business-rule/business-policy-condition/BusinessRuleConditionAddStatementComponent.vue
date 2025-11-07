<template>
	<v-container fluid class="pa-0 ma-0">
		<v-row>
			<v-col cols="5">
				<div class="py-2 my-2 text-h6">
					{{ $t('app.label.NEW_STATEMENT') }}
				</div>
				<business-rule-statement-management-component
					:create-button-name="$t('app.label.CREATE_AND_ADD')"
					@businessPolicyStatementUpdated="handleBusinessPolicyStatementUpdate"
					@entityCreated="handleAssignStatementToCondition"
					@discard="$emit('discard')"
				/>
			</v-col>
			<v-col cols="7">
				<div class="py-2 my-2 text-h6">
					{{ $t('app.label.SUGGESTIONS') }}
				</div>
				<vue-perfect-scrollbar
					style="
						max-height: 600px;
						margin-left: -15px;
						padding-left: 15px;
						padding-bottom: 10px;
						padding-top: 10px;
					"
				>
					<template v-if="computedSuggestions.length > 0">
						<template v-for="statement of computedSuggestions">
							<v-card
								:key="statement.id"
								:disabled="
									computedAlreadyAddedStatements &&
									computedAlreadyAddedStatements.includes(statement.id)
								"
								class="mb-2 mr-2 inner-card-shadow"
								@click="handleSelectStatement(statement)"
							>
								<entity-flat-list-header
									:entity="statement"
									:headers-override="headers"
									hide-title
									no-edit
									no-delete
									class="mb-2"
								>
									<template v-slot:item.valueFormatted="{ item, header }">
										<business-rule-statement-value-render :entity="item" :definition="header" />
									</template>

									<template v-slot:item.variableRef="{ item, header }">
										<business-rule-statement-variable-render :entity="item" :definition="header" />
									</template>
								</entity-flat-list-header>
								<div
									v-if="
										computedAlreadyAddedStatements &&
										computedAlreadyAddedStatements.includes(statement.id)
									"
									style="position: absolute; top: 20px; right: 15px"
								>
									<v-chip small color="green darken-2" dark>
										{{ $t('app.label.ALREADY_ADDED') }}
									</v-chip>
								</div>
							</v-card>
						</template>
					</template>
					<template v-else>
						<div class="d-flex py-5">
							<div class="mx-auto">
								{{ $t('app.label.NO_SUGGESTIONS') }}
							</div>
						</div>
					</template>
					<div
						v-if="computedSuggestions && computedSuggestions.length > 0"
						v-observe-visibility="handleVisibilityChange"
					></div>
				</vue-perfect-scrollbar>
			</v-col>
		</v-row>

		<entity-dialog
			v-if="tempStatement"
			v-model="dialog"
			:title="$t('app.label.BUSINESS_POLICY_STATEMENT_SELECTION')"
			@close="dialog = false"
		>
			<div v-if="tempStatement" class="body-1 black--text">
				{{
					$t('app.notification.BUSINESS_POLICY_STATEMENT_SELECTION_CONFIRMATION', {
						conditionName: businessPolicyCondition ? businessPolicyCondition.name : '(New)',
						statementName: tempStatement.name,
					})
				}}
			</div>
			<div class="pt-5 pb-2">
				<v-btn
					color="primary"
					class="mr-2"
					@click="handleAssignStatementToCondition(tempStatement)"
				>
					{{ $t('app.label.CONFIRM') }}
				</v-btn>
				<secondary-button @click="handleCancelSelectStatement">
					{{ $t('app.label.CANCEL_ACTION') }}
				</secondary-button>
			</div>
		</entity-dialog>
	</v-container>
</template>

<script>
import BusinessRuleStatementManagementComponent from '@/components/business-rule/business-policy-statement/BusinessRuleStatementManagementComponent';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import EntityFlatListHeader from '@/components/commons/EntityFlatListHeader';
import BusinessRuleStatementValueRender from '@/components/business-rule/business-policy-statement/list-utils/BusinessRuleStatementValueRender';
import BusinessRuleStatementVariableRender from '@/components/business-rule/business-policy-statement/list-utils/BusinessRuleStatementVariableRender';
import VuePerfectScrollbar from 'vue-perfect-scrollbar';
import EntityDialog from '@/components/commons/EntityDialog';
import SecondaryButton from '@/components/commons/utils/SecondaryButton';
import cloneDeep from 'lodash-es/cloneDeep';

export default {
	name: 'BusinessRuleConditionAddStatementComponent',
	components: {
		SecondaryButton,
		EntityDialog,
		BusinessRuleStatementVariableRender,
		EntityFlatListHeader,
		BusinessRuleStatementValueRender,
		BusinessRuleStatementManagementComponent,
		VuePerfectScrollbar,
	},
	props: {
		businessPolicyCondition: {
			type: Object,
		},
		addedStatements: {
			type: Array,
		},
	},
	data() {
		return {
			statementSuggestions: [],
			limit: 10,
			pageForPanelView: 1,
			isNoMoreStatements: false,
			offset: 0,
			filter: null,
			dialog: false,
			tempStatement: null,
			tempValue: null,
			alreadyAddedStatements: [],
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'name',
					text: 'Name',
					align: 'left',
					type: 'text',
					display: true,
					link: true,
					linkRouteName: 'rule-statement',
				},
				{
					value: 'variableType',
					text: 'Variable Type',
					align: 'left',
					listName: 'BusinessPolicyRuleStatementVariableType',
					type: 'list',
					display: true,
				},
				{
					value: 'variableRef',
					text: 'Variable Ref',
					align: 'left',
					type: 'custom',
					display: true,
				},
				{
					value: 'operator',
					text: 'Operator',
					align: 'left',
					listName: 'businessPolicyStatementOperator',
					type: 'list',
					display: true,
				},
				{
					value: 'valueFormatted',
					text: 'Value',
					align: 'left',
					type: 'custom',
					display: true,
				},
				{
					value: 'value',
					text: 'Value Raw',
					type: 'json',
					display: true,
					additionalDetails: true,
				},
				{
					value: 'isIgnoreSubCategories',
					text: 'Ignore Sub Categories',
					type: 'bool',
					align: 'left',
					display: true,
					additionalDetails: true,
				},
			],
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
		computedAlreadyAddedStatements() {
			if (this.businessPolicyCondition?.id) {
				return this.alreadyAddedStatements ? this.alreadyAddedStatements : [];
			} else {
				return this.addedStatements ? this.addedStatements.map((el) => el.id) : [];
			}
		},
		computedSuggestions() {
			return this.statementSuggestions;

			/*		if (
				!this.tempValue ||
				!(
					this.tempValue.value ||
					this.tempValue.valueId ||
					this.tempValue.valueIds ||
					this.tempValue.values ||
					this.tempValue.valueFrom ||
					this.tempValue.valueTo
				)
			) {
				return this.statementSuggestions;
			}*/

			/*	return this.statementSuggestions.filter((el) => {
				if (this.tempValue?.valueId) {
					return this.tempValue.valueId === el?.value?.valueId;
				}

				if (this.tempValue?.valueIds) {
					return this.tempValue.valueIds === el?.value?.valueIds;
				}

				if (this.tempValue?.value) {
					return this.tempValue.value === el?.value?.value;
				}

				if (this.tempValue?.values) {
					return this.tempValue.values === el?.value?.values;
				}

				// if (this.tempValue?.valueFrom && this.tempValue?.valueTo) {
				// 	return (
				// 		this.tempValue.valueFrom === el?.value?.valueFrom &&
				// 		this.tempValue.valueTo === el?.value?.valueTo
				// 	);
				// } else if (this.tempValue?.valueFrom && !this.tempValue?.valueTo) {
				// 	return this.tempValue.valueFrom === el?.value?.valueFrom;
				// } else if (!this.tempValue?.valueFrom && this.tempValue?.valueTo) {
				// 	return this.tempValue.valueTo === el?.value?.valueTo;
				// }

				if (this.tempValue?.valueFrom !== undefined || this.tempValue?.valueTo !== undefined) {
					return true;
				}

				return false;
			});*/
		},
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			if (this.businessPolicyCondition?.id) {
				RepositoryFactory.get(TypeMetaFactory.getRepoName('BusinessPolicyCondition'))
					.getWithOpts({
						id: this.businessPolicyCondition.id,
						fetchMode: 'mergedChangeRequest',
						changeRequestId: this.getSelectedChangeRequestId,
					})
					.then((response) => {
						if (response?.data?.length > 0) {
							this.alreadyAddedStatements = response.data[0]?.['policyStatementIds'] || [];
						}
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			}
		},
		handleBusinessPolicyStatementUpdate(event) {
			this.$emit('update', event);

			this.tempValue = null;

			let filterTemp;

			if (event['variableType']) {
				filterTemp = `variableType==${event['variableType']}`;

				if (event['operator']) {
					filterTemp = `${filterTemp ? filterTemp + ';' : ''}operator==${event['operator']}`;
				}
			}

			if (event['variableRef']) {
				filterTemp = `${filterTemp ? filterTemp + ';' : ''}variableRef==${event['variableRef']}`;
			}

			if (event['value']) {
				this.tempValue = event['value'];
			}

			if (
				this.tempValue &&
				(this.tempValue.value ||
					this.tempValue.valueId ||
					this.tempValue.valueIds ||
					this.tempValue.values ||
					this.tempValue.valueFrom ||
					this.tempValue.valueTo)
			) {
				let tvFilter = 0; // to prevent possible bugs -> make only 1 filter by tempValue
				if (this.tempValue.value) {
					filterTemp = `${filterTemp ? filterTemp + ';' : ''}value.value==${this.tempValue.value}`;
					tvFilter = 1;
				}

				if (this.tempValue.valueId && tvFilter === 0) {
					filterTemp = `${filterTemp ? filterTemp + ';' : ''}value.valueId==${
						this.tempValue.valueId
					}`;
					tvFilter = 1;
				}

				/*	if (this.tempValue.values && tvFilter === 0 && this.tempValue.values.length !== 0) {
					filterTemp = `${filterTemp ? filterTemp + ';' : ''}value.values==${
						this.tempValue.values
					}`;
					tvFilter = 1;
				}
				if (this.tempValue.valueIds && tvFilter === 0) {
					filterTemp = `${filterTemp ? filterTemp + ';' : ''}value.valueIds==${
						this.tempValue.valueIds
					}`;
					tvFilter = 1;
				}*/ //Not supported by API
			}

			if (event['name'] && event['name'].length > 2) {
				let localName = event['name'].replaceAll(' ', '*');
				localName = localName.replaceAll('"', '\\"');
				localName = encodeURIComponent(localName);

				filterTemp = `${filterTemp ? '(' + filterTemp + '),' : ''}name==*${localName}*`;
			}

			if (filterTemp && filterTemp !== '') {
				if (this.filter !== filterTemp) {
					this.filter = filterTemp;
					this.pageForPanelView = 1;
					this.offset = 0;
					this.isNoMoreStatements = false;
					this.fetchStatements(false);
				}
			} else {
				this.filter = null;
				this.statementSuggestions = [];
			}
		},
		fetchStatements(isAppend = false) {
			RepositoryFactory.get(TypeMetaFactory.getRepoName('BusinessPolicyStatement'))
				.list({
					fetchMode: 'mergedChangeRequest',
					changeRequestId: this.getSelectedChangeRequestId,
					filter: this.filter,
					limit: this.limit,
					offset: this.offset,
				})
				.then((response) => {
					if (!isAppend) {
						this.statementSuggestions = response.data;
					} else {
						this.statementSuggestions.push(...response.data);
						this.isNoMoreStatements = response.data.length === 0;
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		handleSelectStatement(event) {
			this.tempStatement = cloneDeep(event);
			this.dialog = true;
		},
		handleCancelSelectStatement() {
			this.dialog = false;
			this.tempStatement = null;
		},
		handleAssignStatementToCondition(event) {
			if (this.businessPolicyCondition?.id) {
				RepositoryFactory.get(TypeMetaFactory.getRepoName('BusinessPolicyConditionToStatement'))
					.createWithOpts({
						payload: {
							policyConditionId: this.businessPolicyCondition.id,
							policyStatementId: event.id,
						},
					})
					.then((response) => {
						this.$emit('statementAdded', response.data);
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			} else {
				this.$emit('addStatementDelegate', event);
				this.dialog = false;
			}
		},
		handleVisibilityChange() {
			if (!this.isNoMoreStatements) {
				this.pageForPanelView++;
				this.offset = (this.pageForPanelView - 1) * this.limit;
				this.fetchStatements(true);
			}
		},
	},
};
</script>

<style scoped></style>
