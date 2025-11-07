<template>
	<div>
		<div>
			<advanced-stepper
				permission-type="BusinessPolicyRule"
				:steps="computedSteps"
				:action-label="$t('app.label.CREATE_ACTION')"
				@stepSelected="validateFn"
				@stepperExecuteAction="create"
				@cancel="handleCancelCreation"
			>
				<template v-slot:step.details="{ validate }">
					<entity-form
						ref="createForm"
						details-fields-name="formBusinessPolicyRule"
						:dynamic-disable-and-nullify-config="policyRuleDetailsDisableConfig"
						action-override="create"
						wizard-mode
						permission-type="BusinessPolicyRule"
						:draft-values="formDraftValues"
						@entityUpdatedForWizard="ruleUpdatedForWizard($event, validate)"
					>
						<template v-slot:pre-controls="{}">
							<v-alert
								v-if="selectedActionTypeDiscount"
								border="left"
								colored-border
								color="winter_sky"
								type="info"
								elevation="1"
								class="my-4 body-2"
							>
								<p v-html="$t('app.hint.EVENT_FIELD_DISABLED_DUE_DISCOUNT_ACTION')"></p>
							</v-alert>
						</template>
					</entity-form>
				</template>

				<template v-slot:step.filters="{ validate }">
					<div class="d-flex flex-row justify-start">
						<v-btn color="primary" text @click="addFilter">
							<v-icon left>{{ globalIcons.actions.add }}</v-icon>
							{{ $t('app.label.ADD_FILTER') }}
						</v-btn>
					</div>
					<v-form>
						<v-container fluid>
							<v-row v-for="(item, i) in filterItems" :key="i" align="center" class="pb-3">
								<v-col cols="1" class="d-flex justify-center">
									<v-btn icon class="mr-3" @click="filterItems.splice(i, 1)">
										<v-icon>{{ globalIcons.actions.remove }}</v-icon>
									</v-btn>
								</v-col>
								<v-col cols="3">
									<v-autocomplete
										v-model="item['selectedReferenceType']"
										:items="referenceType"
										label="Reference Type"
										class="mr-3"
										filled
										rounded
										dense
										hide-details
										@input="switchReferenceType($event, item)"
									/>
								</v-col>
								<v-col cols="4">
									<entity-reference-field-autocomplete
										v-if="item.config"
										v-model="item.filter[item.config.model]"
										:items="item.config.items"
										:label="item.config.label"
										filled
										rounded
										dense
										hide-details
										@input="validate()"
										@handleEntityReferenceFieldLookup="lookup(item)"
									/>
								</v-col>
								<v-col cols="2">
									<v-checkbox
										v-if="
											item.config &&
											(item.config.model === 'productCatalogId' ||
												item.config.model === 'technicalCategoryId')
										"
										v-model="item.filter.isIgnoreSubCategories"
										label="Ignore Sub Categories"
										color="primary"
										hint="Default Value: false"
										persistent-hint
									/>
								</v-col>
							</v-row>
						</v-container>
					</v-form>
				</template>

				<template v-slot:step.conditions="{ validate }">
					<div class="d-flex justify-start pb-3">
						<v-btn color="primary" text @click="addCondition">
							<v-icon left>{{ globalIcons.actions.add }}</v-icon>
							{{ $t('app.label.ADD_POLICY_CONDITION') }}
						</v-btn>
					</div>

					<v-row v-for="(item, i) in conditionItems" :key="i" align="center">
						<v-col cols="1" class="d-flex justify-center">
							<v-btn icon class="mr-3" @click="conditionItems.splice(i, 1)">
								<v-icon>{{ globalIcons.actions.remove }}</v-icon>
							</v-btn>
						</v-col>
						<v-col cols="11">
							<v-card flat class="inner-card-shadow pa-3">
								<business-rule-condition-use-form-component
									action-override="create"
									entity-repository-name=""
									details-fields-name="formBusinessPolicyRuleToConditionShort"
									disable-controls
									:draft-values="item"
									@update-with-validation="handleConditionListUpdate($event, i, validate)"
								/>
							</v-card>
						</v-col>

						<v-col cols="4"> </v-col>
					</v-row>
					<v-row v-if="isIBSAllHint">
						<v-col>
							<v-alert
								border="left"
								colored-border
								color="winter_sky"
								type="info"
								elevation="1"
								class="my-4 body-2"
								v-html="$t('app.hint.POLICY_CONDITION_CALC_MODE_HINT')"
							>
							</v-alert>
						</v-col>
					</v-row>
				</template>

				<template v-slot:step.expression="{ validate }">
					<expression-component
						v-model="query"
						class="my-2 py-3"
						:conditions="computedConditions"
						@expressionInvalid="handleExpressionEvent($event, validate)"
					/>
				</template>
			</advanced-stepper>
		</div>
	</div>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import EntityReferenceFieldAutocomplete from '../../commons/EntityReferenceFieldAutocomplete';
import EntityForm from '../../commons/EntityForm';
import ExpressionComponent from './components/expression-group/ExpressionComponent';
import cloneDeep from 'lodash-es/cloneDeep';
import AdvancedStepper from '@/components/commons/utils/AdvancedStepper';
import BusinessRuleConditionUseFormComponent from '@/components/business-rule/business-policy-rule/components/BusinessRuleConditionUseFormComponent';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';

export default {
	name: 'BusinessRuleWizardComponent',
	components: {
		BusinessRuleConditionUseFormComponent,
		AdvancedStepper,
		EntityForm,
		ExpressionComponent,
		EntityReferenceFieldAutocomplete,
	},
	mixins: [globalFetchMixin],
	props: {
		draftData: {
			type: [Object, Array],
		},
	},
	data() {
		return {
			rule: null,
			query: {},
			filterItems: [],
			conditionItems: [],
			invalid: null,
			referenceType: [
				'Product Offering',
				'Technical Category',
				'Product Catalog',
				'Hierarchical Category',
			],
			productOfferings: [],
			productCatalogs: [],
			technicalCategories: [],
			hierarchicalCategories: [],
			businessRuleMessage: null,
			businessRuleFilterMessage: null,
			businessRuleConditionMessage: null,
			businessRuleExpressionMessage: null,
			businessRuleCreateMessage: null,
			conditions: [],
			expressionInvalid: false,
			selectedActionTypeDiscount: false,
			draftCollection: {},
			formDraftValues: null,
			steps: [
				{
					textLocalizationKey: 'app.label.DETAILS',
					name: 'details',
					rules: [() => this.businessRuleDetailsRule()],
				},
				{
					textLocalizationKey: 'app.label.DEFINE_FILTERS',
					name: 'filters',
					rules: [() => this.businessRuleFilterRule()],
				},
				{
					textLocalizationKey: 'app.label.CHOOSE_CONDITIONS',
					name: 'conditions',
					rules: [
						() => {
							return this.conditionsValid;
						},
					],
				},
				{
					textLocalizationKey: 'app.label.CONDITIONS_BOOLEAN_EXPRESSION',
					name: 'expression',
					rules: [() => this.businessRuleExpression()],
				},
			],
			conditionsValid: true,
		};
	},
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
		}),
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
		...mapGetters('applicationState', {
			getFormGlobalInputsStyleConfig: 'getFormGlobalInputsStyleConfig',
		}),
		policyRuleDetailsDisableConfig() {
			return {
				event: (_) => {
					return !this.selectedActionTypeDiscount;
				},
			};
		},
		computedSteps() {
			if (!this.selectedActionTypeDiscount) {
				return this.steps;
			} else {
				return this.steps.filter((el) => el.name !== 'filters');
			}
		},
		computedConditionScopes() {
			return this.getDictionaryListValues('BusinessPolicyRuleConditionScope', true);
		},
		// computedCalculationMode() {
		// 	return this.getDictionaryListValues('BusinessPolicyConditionCalculationMode', true);
		// },
		computedFilters() {
			return this.filterItems
				.filter((item) => item.config && item.filter[item.config.model])
				.map((item) => item.filter);
		},
		computedConditions() {
			return this.conditionItems.filter((item) => item.policyConditionId && item.conditionScope);
		},
		isIBSAllHint() {
			return !!this.conditionItems.find((el) => {
				return el.calculationMode === 'IBS' || el.calculationMode === 'ALL';
			});
		},
	},
	watch: {
		rule: {
			handler(value) {
				if (value && value['policyActionId']) {
					this.loadPolicyAction(value['policyActionId']);
				}
			},
			deep: true,
		},
		selectedActionTypeDiscount(value) {
			if (value) {
				this.filterItems = [];
			}
		},
		filterItems: {
			handler(value) {
				this.draftCollection['1'] = value;
				this.updateDraft();
			},
			deep: true,
		},
		conditionItems: {
			handler(value) {
				this.draftCollection['2'] = value;
				this.updateDraft();
			},
			deep: true,
		},
		query: {
			handler(value) {
				this.draftCollection['3'] = value;
				this.updateDraft();
			},
			deep: true,
		},
	},
	created() {
		if (this.draftData) {
			this.initDraftData();
		}
	},
	mounted() {
		this.fetchProductOfferings();

		this.fetchTechnicalCategories();
		this.fetchProductCatalogs();
		this.fetchHierarchicalCategories();
	},
	methods: {
		businessRuleDetailsRule() {
			if (this.invalid === null || this.invalid === undefined) {
				this.$refs?.createForm?.handleEntityChange();
			}
			if (this.rule && this.invalid) {
				this.businessRuleMessage = 'Business Policy Rule configuration is incomplete';
				return false;
			}
			this.businessRuleMessage = null;
			return true;
		},
		businessRuleFilterRule() {
			if (this.selectedActionTypeDiscount) {
				this.businessRuleFilterMessage = null;
				return true;
			}
			if (!this.selectedActionTypeDiscount && this.filterItems.length === 0 && this.rule) {
				this.businessRuleFilterMessage = this.$t('app.error.BUSINESS_POLICY_FILTER_REQUIRED');
				return false;
			}

			if (this.filterItems.length === 0) {
				this.businessRuleFilterMessage = null;
				return true;
			} else if (!this.computedFilters.length) {
				this.businessRuleFilterMessage = 'Business Policy Rule Filter configuration is incomplete';
				return false;
			} else {
				let result = true;
				let message = null;

				this.filterItems.forEach((item) => {
					if (!item['selectedReferenceType'] || !item.filter[item.config.model]) {
						result = false;
						message = 'Business Policy Rule Filter configuration is incomplete';
						return;
					}
				});

				this.businessRuleFilterMessage = message;
				return result;
			}
		},
		businessRuleConditionRule() {
			let result = true;
			let resultMessage;

			for (let item of this.conditionItems) {
				if (
					!item.name ||
					!item.policyConditionId ||
					!item.conditionScope ||
					!item['calculationMode']
				) {
					result = false;
					resultMessage = 'Business Policy Rule Condition configuration is incomplete';
					break;
				}
			}

			this.businessRuleConditionMessage = resultMessage;
			return result;
		},
		businessRuleExpression() {
			if (this.rule && this.expressionInvalid) {
				this.businessRuleExpressionMessage = 'Conditions Boolean Expression is invalid';
				return false;
			}
			this.businessRuleExpressionMessage = null;
			return true;
		},
		businessRuleCreateRule() {
			let result = true;
			if (!this.rule) {
				this.businessRuleCreateMessage = 'Business Policy Rule configuration is incomplete';
				result = false;
			} else if (!this.businessRuleDetailsRule()) {
				this.businessRuleCreateMessage = this.businessRuleMessage;
				result = false;
			} else if (!this.businessRuleFilterRule()) {
				this.businessRuleCreateMessage = this.businessRuleFilterMessage;
				result = false;
			} else if (!this.businessRuleConditionRule()) {
				this.businessRuleCreateMessage = this.businessRuleConditionMessage;
				result = false;
			} else if (!this.businessRuleExpression()) {
				this.businessRuleCreateMessage = this.businessRuleExpressionMessage;
				result = false;
			}
			return result;
		},
		fetchProductOfferings() {
			RepositoryFactory.get('repoProductOffering')
				.getReferenceList()
				.then((resp) => {
					this.productOfferings = resp.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		fetchTechnicalCategories() {
			RepositoryFactory.get('repoProductOfferingTechnicalCategory')
				.getReferenceList()
				.then((resp) => {
					this.technicalCategories = resp.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		fetchProductCatalogs() {
			RepositoryFactory.get('repoProductCatalog')
				.getReferenceList()
				.then((resp) => {
					this.productCatalogs = resp.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		fetchHierarchicalCategories() {
			RepositoryFactory.get('repoProductOfferingHierarchicalCategory')
				.getReferenceList()
				.then((resp) => {
					this.hierarchicalCategories = resp.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		switchReferenceType(selectedReferenceType, item) {
			let filter = item.filter;
			if (selectedReferenceType === 'Product Offering') {
				delete filter['technicalCategoryId'];
				delete filter['productCatalogId'];
				delete filter['hCategoryId'];
				item.config = {
					model: 'productOfferingId',
					items: this.productOfferings,
					label: 'Product Offering',
				};
			}
			if (selectedReferenceType === 'Technical Category') {
				delete filter['productOfferingId'];
				delete filter['productCatalogId'];
				delete filter['hCategoryId'];
				item.config = {
					model: 'technicalCategoryId',
					items: this.technicalCategories,
					label: 'Technical Category',
				};
			}
			if (selectedReferenceType === 'Product Catalog') {
				delete filter['productOfferingId'];
				delete filter['technicalCategoryId'];
				delete filter['hCategoryId'];
				item.config = {
					model: 'productCatalogId',
					items: this.productCatalogs,
					label: 'Product Catalog',
				};
			}
			if (selectedReferenceType === 'Hierarchical Category') {
				delete filter['productOfferingId'];
				delete filter['technicalCategoryId'];
				delete filter['productCatalogId'];
				item.config = {
					model: 'hCategoryId',
					items: this.hierarchicalCategories,
					label: 'Hierarchical Category',
				};
			}
		},
		ruleUpdatedForWizard(value, validate) {
			this.rule = Object.assign({}, value.entity);
			this.invalid = value.invalid;
			this.draftCollection['0'] = this.rule;
			this.updateDraft();
			this.$emit('update');
			validate();
		},
		addFilter() {
			this.filterItems.push({ filter: {} });
		},
		addCondition() {
			this.conditionItems.push({});
			this.conditionsValid = this.businessRuleConditionRule();
		},
		create() {
			let ruleRepository = RepositoryFactory.get(TypeMetaFactory.getRepoName('BusinessPolicyRule'));
			ruleRepository
				.create(this.rule)
				.then((resp) => {
					let rule = resp.data;
					let filterRepository = RepositoryFactory.get(
						TypeMetaFactory.getRepoName('BusinessPolicyRuleFilter')
					);
					let conditionToRepository = RepositoryFactory.get(
						TypeMetaFactory.getRepoName('BusinessPolicyRuleToCondition')
					);
					let promises = [];
					if (this.computedFilters.length) {
						promises.push(
							...this.computedFilters.map((filter) => filterRepository.create(filter, rule.id))
						);
					}
					if (this.computedConditions.length) {
						let conditionPromises = Promise.all(
							this.computedConditions.map((condition) =>
								conditionToRepository.create(condition, rule.id)
							)
						);
						promises.push(
							conditionPromises.then((responses) => {
								let conditionLinks = responses.map((response) => response.data);
								this.resolveQueryConditions(this.query, conditionLinks);
								rule.conditionsBooleanExpression = JSON.stringify(this.query);
								return ruleRepository.update(rule.id, rule);
							})
						);
					}
					if (promises.length) {
						Promise.all(promises)
							.then((_) => {
								EventBus.$emit('refreshEntityList', 'BusinessPolicyRule');
								this.$emit('created', {
									navigateToEntity: true,
									entity: rule,
								});
							})
							.catch((error) => {
								EventBus.$emit('global-error', error);
							});
					} else {
						this.$emit('created', {
							navigateToEntity: true,
							entity: rule,
						});
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		lookup(item) {
			if (item['selectedReferenceType'] === 'Product Offering') {
				this.fetchProductOfferings();
			}
			if (item['selectedReferenceType'] === 'Technical Category') {
				this.fetchTechnicalCategories();
			}
			if (item['selectedReferenceType'] === 'Product Catalog') {
				this.fetchProductCatalogs();
			}
			if (item['selectedReferenceType'] === 'Hierarchical Category') {
				this.fetchHierarchicalCategories();
			}
		},

		resolveQueryConditions(query, conditions) {
			let children = query.children;
			if (!children || !children.length) {
				return;
			}
			for (let i = 0; i < children.length; i++) {
				let child = children[i];
				if (child && child.type === 'rule' && child.value) {
					children[i].value = {
						id: conditions.find(
							(condition) => condition.policyConditionId === child.value.policyConditionId
						).id,
						name: children[i].value.name,
					};
				} else if (child && child.type === 'group') {
					this.resolveQueryConditions(child, conditions);
				}
			}
		},
		loadPolicyAction(id) {
			RepositoryFactory.get('repoBusinessPolicyAction')
				.get(id, this.getSelectedChangeRequestId)
				.then((response) => {
					this.selectedActionTypeDiscount =
						response.data && response.data[0]
							? response.data[0]['policyActionType'] === this.enums.ACTION_TYPE.DISCOUNT_RULE
							: false;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		handleConditionListUpdate(event, index, validate) {
			this.$set(this.conditionItems, index, cloneDeep(event.entity)); //https://vuejs.org/v2/guide/reactivity.html#Change-Detection-Caveats
			this.conditionsValid = this.businessRuleConditionRule();
			validate();
		},
		updateDraft() {
			this.$emit('draftUpdated', this.draftCollection);
		},
		initDraftData() {
			if (this.draftData) {
				if (this.draftData['0']) {
					this.formDraftValues = this.draftData['0'];
				}
				if (this.draftData['1']) {
					this.filterItems.push(...this.draftData['1']);
				}
				if (this.draftData['2']) {
					this.conditionItems.push(...this.draftData['2']);
				}
				if (this.draftData['3']) {
					this.query = this.draftData['3'];
				}
			}
		},
		validateFn() {
			this.$refs?.createForm?.handleEntityChange();
		},
		handleCancelCreation() {
			this.$emit('actionDiscardCreateEditEntity');
		},
		handleExpressionEvent(event, validate) {
			this.expressionInvalid = event;
			validate();
		},
	},
};
</script>
