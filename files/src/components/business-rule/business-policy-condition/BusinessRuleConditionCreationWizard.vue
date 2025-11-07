<template>
	<v-card elevation="0">
		<advanced-stepper
			permission-type="BusinessPolicyCondition"
			:steps="steps"
			:action-label="$t('app.label.CREATE_ACTION')"
			@stepSelected="validateFn"
			@stepperExecuteAction="handleCreate"
			@cancel="handleCancelCreation"
		>
			<template v-slot:step.details="{ validate }">
				<entity-form
					ref="main"
					disable-controls
					details-fields-name="formBusinessPolicyCondition"
					permission-type="BusinessPolicyCondition"
					action-override="create"
					:draft-values="statementToCreate"
					class="flex-grow-1"
					allow-reference-creation
					@entity-updated-with-validators="handleEntityUpdate($event, validate)"
				/>
			</template>

			<template v-slot:step.statements>
				<div class="">
					<v-btn text color="primary" @click="displayAddStatement = true">
						<v-icon>{{ globalIcons.actions.add }}</v-icon>
						{{ $t('app.label.ADD_BUSINESS_POLICY_STATEMENT_LINK') }}
					</v-btn>

					<v-row v-for="(statement, i) in statementsToAdd" :key="i" align="center">
						<v-col cols="1" class="d-flex justify-center">
							<v-btn icon class="mr-3" @click="statementsToAdd.splice(i, 1)">
								<v-icon>{{ globalIcons.actions.remove }}</v-icon>
							</v-btn>
						</v-col>
						<v-col cols="11">
							<v-card :key="statement.id" class="inner-card-shadow pa-2 mb-2 mt-3">
								<entity-flat-list-header
									:entity="statement"
									:headers-override="headers"
									no-delete
									no-edit
									hide-title
								>
									<template v-slot:item.valueFormatted="{ item, header }">
										<business-rule-statement-value-render :entity="item" :definition="header" />
									</template>

									<template v-slot:item.variableRef="{ item, header }">
										<business-rule-statement-variable-render :entity="item" :definition="header" />
									</template>
								</entity-flat-list-header>
							</v-card>
						</v-col>
					</v-row>

					<business-rule-condition-add-statement-component
						v-if="displayAddStatement"
						:added-statements="statementsToAdd"
						class="px-3"
						@addStatementDelegate="handleAddStatement"
						@discard="handleDiscardAddStatement"
					/>
				</div>
			</template>
		</advanced-stepper>
	</v-card>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import BusinessRuleConditionAddStatementComponent from '@/components/business-rule/business-policy-condition/BusinessRuleConditionAddStatementComponent';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { EventBus } from '@/plugins/event-bus';
import EntityFlatListHeader from '@/components/commons/EntityFlatListHeader';
import BusinessRuleStatementValueRender from '@/components/business-rule/business-policy-statement/list-utils/BusinessRuleStatementValueRender';
import BusinessRuleStatementVariableRender from '@/components/business-rule/business-policy-statement/list-utils/BusinessRuleStatementVariableRender';
import AdvancedStepper from '@/components/commons/utils/AdvancedStepper';

export default {
	name: 'BusinessRuleConditionCreationWizard',
	components: {
		AdvancedStepper,
		BusinessRuleStatementVariableRender,
		BusinessRuleStatementValueRender,
		EntityFlatListHeader,
		BusinessRuleConditionAddStatementComponent,
		EntityForm,
	},
	props: {
		draftData: {
			type: [Object, Array],
		},
	},
	data() {
		return {
			displayAddStatement: false,
			statementToCreate: null,
			statementsToAdd: [],
			mainFromValid: true,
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
			steps: [
				{
					textLocalizationKey: 'app.label.DETAILS',
					name: 'details',
					rules: [
						() => {
							return this.mainFromValid;
						},
					],
				},
				{
					textLocalizationKey: 'app.entity.STATEMENTS',
					name: 'statements',
				},
			],
		};
	},
	watch: {
		step() {
			this.validateFn();
		},
	},
	mounted() {
		if (this.draftData?.[0]) {
			this.statementToCreate = this.draftData[0];
		}

		if (this.draftData?.[1]) {
			this.statementsToAdd = this.draftData[1];
		}
	},
	methods: {
		handleEntityUpdate(event, validate) {
			this.mainFromValid = !!event?.validation?.valid;
			this.statementToCreate = event?.entity;
			this.updateDraft();
			validate();
		},
		handleAddStatement(event) {
			this.statementsToAdd.push(event);
			this.displayAddStatement = false;
			this.updateDraft();
		},
		handleDiscardAddStatement() {
			this.displayAddStatement = false;
		},
		validateFn() {
			this.$refs?.main?.handleEntityChange();
		},
		handleCreate() {
			this.validateFn();

			this.$nextTick(() => {
				if (this.mainFromValid) {
					RepositoryFactory.get(TypeMetaFactory.getRepoName('BusinessPolicyCondition'))
						.createWithOpts({
							payload: this.statementToCreate,
						})
						.then((response) => {
							if (this.statementsToAdd?.length > 0) {
								let promises = [];
								for (let statement of this.statementsToAdd) {
									promises.push(
										RepositoryFactory.get(
											TypeMetaFactory.getRepoName('BusinessPolicyConditionToStatement')
										).createWithOpts({
											payload: {
												policyConditionId: response.data.id,
												policyStatementId: statement.id,
											},
										})
									);

									Promise.all(promises)
										.then((_) => {
											EventBus.$emit('refreshEntityList', 'BusinessPolicyCondition');
											this.$emit('entityCreated', {
												navigateToEntity: true,
												entity: response.data,
											});
										})
										.catch((errorStatementLinks) => {
											EventBus.$emit('global-error', errorStatementLinks);
										});
								}
							} else {
								EventBus.$emit('refreshEntityList', 'BusinessPolicyCondition');
								this.$emit('entityCreated', {
									navigateToEntity: true,
									entity: response.data,
								});
							}
						})
						.catch((error) => {
							EventBus.$emit('global-error', error);
						});
				}
			});
		},
		handleCancelCreation() {
			this.$emit('actionDiscardCreateEditEntity');
		},
		updateDraft() {
			this.$emit('draftUpdated', [this.statementToCreate, this.statementsToAdd]);
		},
	},
};
</script>

<style scoped></style>
