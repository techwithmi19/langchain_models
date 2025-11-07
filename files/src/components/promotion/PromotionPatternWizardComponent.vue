<template>
	<v-stepper v-model="stepper" non-linear class="elevation-0" style="border-radius: 0 !important">
		<v-divider />
		<v-stepper-header class="elevation-0">
			<v-stepper-step :step="1" editable :rules="[detailsRule]" @click="stepper--">
				{{ $t('app.label.DETAILS') }}
				<small v-if="detailsMessage">
					{{ detailsMessage }}
				</small>
			</v-stepper-step>
			<v-divider />
			<v-stepper-step :step="2" editable :rules="[filtersRule]" @click="nextStep">
				{{ $t('app.label.FILTERS') }}
				<small v-if="filtersMessage">
					{{ filtersMessage }}
				</small>
			</v-stepper-step>
			<v-divider />
			<v-stepper-step :step="3" editable :rules="[rulesRule]" @click="nextStep">
				{{ $t('app.entity.BUSINESS_RULES') }}
				<small v-if="businessRuleMessage">
					{{ businessRuleMessage }}
				</small></v-stepper-step
			>
		</v-stepper-header>
		<v-divider />
		<v-stepper-items>
			<v-stepper-content :step="1">
				<entity-form
					ref="detailsForm"
					details-fields-name="formPromotionPattern"
					action-override="create"
					:parent-entity-id="promotion.id"
					parent-entity-id-key="promotionId"
					wizard-mode
					permission-type="PromotionPattern"
					@entityUpdatedForWizard="detailsUpdated"
				/>

				<div class="d-flex flex-row justify-end py-1">
					<v-btn color="primary" @click="nextStep">
						{{ $t('app.label.NEXT') }}
					</v-btn>
				</div>
			</v-stepper-content>

			<v-stepper-content :step="2">
				<div class="d-flex flex-row justify-end">
					<v-btn color="primary" text @click="addFilter">
						<v-icon left>{{ globalIcons.actions.add }}</v-icon>
						{{ $t('app.label.ADD_FILTER') }}
					</v-btn>
				</div>
				<v-form>
					<v-container fluid>
						<div v-for="(filter, i) of filters" :key="i" class="d-flex flex-row align-start">
							<v-btn icon class="mr-3 mt-3" @click="filters.splice(i, 1)">
								<v-icon>{{ globalIcons.actions.remove }}</v-icon>
							</v-btn>
							<v-select
								v-model="filter.type"
								style="max-width: 250px"
								:items="computedFilterTypes"
								label="Reference Type*"
								item-text="text"
								item-value="value"
								filled
								rounded
								dense
								clearable
								:background-color="getFormGlobalInputsStyleConfig.backgroundColor"
								class="mx-1"
								@input="changeType($event, filter)"
							/>
							<template v-if="filter.type">
								<template v-if="computedFilterReferences[filter.type].details.type === 'reference'">
									<entity-form-reference-field
										v-model="filter.reference"
										:form-field="computedFilterReferences[filter.type].details"
										:label="$t('app.label.REFERENCE')"
										filled
										rounded
										dense
										class="mx-1"
										@input="changeRef($event, filter)"
									/>
								</template>
							</template>

							<v-checkbox
								v-if="filter.type && computedFilterReferences[filter.type].ignoreSub"
								v-model="filter.ignoreSub"
								label="Ignore Sub Categories"
								color="primary"
								hint="Default Value: false"
								persistent-hint
								dense
								class="mx-2"
							/>
						</div>
					</v-container>
				</v-form>
				<div class="d-flex flex-row justify-end py-1">
					<v-btn text outlined class="mr-2" @click="stepper--">
						{{ $t('app.label.BACK') }}
					</v-btn>
					<v-btn color="primary" @click="nextStep">
						{{ $t('app.label.NEXT') }}
					</v-btn>
				</div>
			</v-stepper-content>
			<v-stepper-content :step="3">
				<div class="d-flex flex-row justify-end">
					<v-btn color="primary" text @click="addRules">
						<v-icon left>{{ globalIcons.actions.add }}</v-icon>
						{{ $t('app.label.ADD_BUSINESS_RULE_LINK') }}
					</v-btn>
				</div>
				<v-form>
					<v-container fluid>
						<div v-for="(rule, i) of rules" :key="i" class="d-flex flex-row align-start">
							<v-btn icon class="mr-3 mt-3" @click="rules.splice(i, 1)">
								<v-icon>{{ globalIcons.actions.remove }}</v-icon>
							</v-btn>
							<entity-list-field
								v-model="rule.businessPolicyRuleBehaviour"
								label="Business Rule Behavior*"
								:items="computedRuleBehavior"
								filled
								rounded
								dense
								:background-color="getFormGlobalInputsStyleConfig.backgroundColor"
								class="mx-1"
								style="max-width: 250px"
							/>

							<entity-form-reference-field
								v-model="rule.businessPolicyRuleId"
								:disabled="!rule.businessPolicyRuleBehaviour"
								filled
								rounded
								dense
								class="mx-1"
								:label="$t('app.label.DISCOUNT_BUSINESS_RULE')"
								:form-field="{
									type: 'reference',
									referenceRepositoryName: 'repoBusinessPolicyRule',
									filterExpression: 'policyAction.policyActionType==DISCOUNT_RULE',
									vee: 'required',
								}"
							>
								<template v-slot:appendOuter>
									<v-tooltip right content-class="ma-0 pa-0" max-width="500px">
										<template v-slot:activator="{ on }">
											<v-icon size="20" class="ml-2" v-on="on">{{ globalIcons.label.hint }}</v-icon>
										</template>
										<span>
											<v-alert
												border="left"
												colored-border
												color="primary"
												class="text-justify body-2 ma-0 elevation-2"
											>
												{{
													$t(
														`app.tooltip.formPromotionPatternToBusinessPolicyRule.businessPolicyRuleId`
													)
												}}
											</v-alert>
										</span>
									</v-tooltip>
								</template>
							</entity-form-reference-field>
						</div>
						<v-alert
							v-if="!isRuleUnique"
							type="error"
							colored-border
							border="left"
							class="inner-card-shadow mr-1 body-2"
						>
							{{
								$t(
									'app.notification.PROMOTION_PATTERN_CANNOT_HAVE_SEVERAL_BUSINESS_RULES_WITH_THE_SAME_BEHAVIOR'
								)
							}}
						</v-alert>
					</v-container>
				</v-form>
				<div class="d-flex flex-row justify-end py-1">
					<v-btn text outlined class="mr-2" @click="stepper--">
						{{ $t('app.label.BACK') }}
					</v-btn>
					<entity-secure-button
						action="create"
						permission-type="Promotion"
						:label="$t('app.label.CREATE_ACTION')"
						color="primary"
						:disabled="busy || !createButtonRule()"
						:disabled-message="createButtonMessage"
						:small="false"
						@click="create"
					>
						<template v-slot:progress>
							<v-progress-circular
								v-if="busy"
								indeterminate
								color="white"
								class="ml-2"
								size="25"
								width="2"
							/>
						</template>
					</entity-secure-button>
				</div>
			</v-stepper-content>
		</v-stepper-items>
	</v-stepper>
</template>
<script>
import { mapGetters } from 'vuex';
import StoreReferenceList from '@/utils/mixins/StoreReferenceList';
import EntityForm from '@/components/commons/EntityForm';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import EntityListField from '@/components/commons/EntityListField';
import EntityFormReferenceField from '@/components/commons/EntityFormReferenceField';

export default {
	name: 'PromotionPatternWizardComponent',
	components: {
		EntityFormReferenceField,
		EntityListField,
		EntityForm,
		EntitySecureButton,
	},
	mixins: [StoreReferenceList],
	props: {
		promotion: {
			type: Object,
			required: true,
		},
	},
	data: () => ({
		busy: false,
		stepper: 1,
		details: null,
		detailsInvalid: false,
		detailsMessage: null,
		createButtonMessage: null,
		businessRules: [],
		//filters
		filters: [],
		filtersMessage: null,
		//Business Rules Links
		rules: [],
		businessRuleMessage: null,
		isRuleUnique: true,
	}),
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
		}),
		...mapGetters('applicationState', {
			getFormGlobalInputsStyleConfig: 'getFormGlobalInputsStyleConfig',
		}),
		//Filters
		computedFilterReferences() {
			return {
				TECHNICAL_CATEGORY: {
					type: 'ProductOfferingTechnicalCategory',
					field: 'productOfferingTechnicalCategoryId',
					ignoreSub: true,
					details: {
						type: 'reference',
						referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
						referenceType: 'ProductOfferingTechnicalCategory',
						vee: 'required',
					},
				},
				PRODUCT_OFFERING: {
					type: 'ProductOffering',
					field: 'productOfferingId',
					details: {
						type: 'reference',
						referenceRepositoryName: 'repoProductOfferingTLO',
						referenceType: 'ProductOffering',
						vee: 'required',
					},
				},
				PRODUCT_CATALOG: {
					type: 'ProductCatalog',
					field: 'productCatalogId',
					ignoreSub: true,
					details: {
						type: 'reference',
						referenceType: 'ProductCatalog',
						referenceRepositoryName: 'repoProductCatalog',
						vee: 'required',
					},
				},
			};
		},
		computedFilterTypes() {
			return Object.entries(this.computedFilterReferences).map((entry) => ({
				value: entry[0],
				text: this.$t(`app.dynamic.types.short.${entry[1].type}`),
			}));
		},
		//Business Rules Links
		computedRuleBehavior() {
			return this.getDictionaryListValues('businessPolicyRuleBehaviour', true);
		},
	},
	mounted() {},
	methods: {
		nextStep() {
			this.$refs.detailsForm.handleEntityChange();
			this.stepper++;
		},
		detailsRule() {
			if (this.details && this.detailsInvalid) {
				this.detailsMessage = this.$t('app.error.CONFIGURATION_NOT_COMPLETE', {
					type: this.$t('app.entity.PROMOTION'),
				});
				return false;
			}
			this.detailsMessage = null;
			return true;
		},
		filtersRule() {
			if (
				this.filters.length !== 0 &&
				this.filters.some((filter) => !filter.type || !filter.reference)
			) {
				this.filtersMessage = this.$t('app.error.CONFIGURATION_NOT_COMPLETE', {
					type: this.$t('app.entity.PROMOTION_FILTER'),
				});
				return false;
			}
			this.filtersMessage = null;
			return true;
		},
		//TODO Rename it
		rulesRule() {
			if (
				this.rules.length !== 0 &&
				this.rules.some((rule) => !rule.businessPolicyRuleId || !rule.businessPolicyRuleBehaviour)
			) {
				this.businessRuleMessage = this.$t('app.error.CONFIGURATION_NOT_COMPLETE', {
					type: this.$t('app.entity.BUSINESS_RULE_LINK'),
				});
				return false;
			}
			this.ruleUniqueValidation();
			if (!this.isRuleUnique) {
				this.businessRuleMessage = this.$t(
					'app.notification.PROMOTION_PATTERN_CANNOT_HAVE_SEVERAL_BUSINESS_RULES_WITH_THE_SAME_BEHAVIOR'
				);
				return false;
			}
			this.businessRuleMessage = null;
			return true;
		},
		createButtonRule() {
			let result = true;
			if (!this.details) {
				this.createButtonMessage = this.$t('app.error.CONFIGURATION_NOT_COMPLETE', {
					type: this.$t('app.entity.PROMOTION'),
				});
				result = false;
			} else if (!this.detailsRule()) {
				this.createButtonMessage = this.detailsMessage;
				result = false;
			} else if (!this.filtersRule()) {
				this.createButtonMessage = this.filtersMessage;
				result = false;
			} else if (!this.rulesRule()) {
				this.createButtonMessage = this.businessRuleMessage;
				result = false;
			}
			return result;
		},
		detailsUpdated(value) {
			this.details = Object.assign({}, value.entity);
			this.detailsInvalid = value.invalid;
		},
		create() {
			this.busy = true;
			this.createButtonMessage = this.$t('app.error.CREATION_IN_PROGRESS', {
				type: this.$t('app.entity.PROMOTION'),
			});
			RepositoryFactory.get('repoPromotionPattern')
				.create(this.details, this.promotion.id)
				.then((response) => {
					let promotion = response.data;
					let promises = [];
					if (this.filters.length) {
						let rep = RepositoryFactory.get('repoPromotionFilter');
						promises.push(
							...this.filters.map((filter) => {
								let result = {};
								let config = this.computedFilterReferences[filter.type];
								result[config.field] = filter.reference;
								result['promotionPatternId'] = promotion.id;
								if (config.ignoreSub) {
									result.isIgnoreSubCategories = filter.ignoreSub;
								}
								return rep.create(result, promotion.id);
							})
						);
					}
					if (this.rules.length) {
						let rep = RepositoryFactory.get('repoPromotionPatternToBusinessPolicyRule');
						this.rules.forEach((el) => {
							el['promotionPatternId'] = promotion.id;
						});
						promises.push(...this.rules.map((rule) => rep.create(rule, promotion.id)));
					}
					if (promises.length) {
						Promise.all(promises)
							.then((_) => {
								this.entityCreated(promotion);
							})
							.catch((error) => {
								EventBus.$emit('global-error', error);
							});
					} else {
						this.entityCreated(promotion);
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally((_) => {
					this.busy = false;
				});
		},
		entityCreated(promotion) {
			this.details = null;
			this.detailsInvalid = false;

			//filters
			this.filters = [];

			//Business Rules Links
			this.rules = [];

			this.createButtonMessage = null;
			this.$emit('entityCreated', promotion);
		},
		//Filter
		addFilter() {
			this.filters.push({});
		},
		changeType(type, entity, references) {
			if (type === entity.type) {
				return;
			}
			entity.reference = null;
			if (type && references[type].ignoreSub) {
				entity.ignoreSub = false;
			} else {
				entity.ignoreSub = null;
			}
		},
		changeRef(ref, entity) {
			if (ref === entity.reference) {
				return;
			}
			entity.ignoreSub = null;
		},
		//Business Rules
		addRules() {
			this.rules.push({});
		},
		getRules(rule) {
			if (!this.businessRules.length) {
				return [];
			}
			if (!this.rules.length) {
				return this.businessRules;
			}
			let sameRulesBehavior = this.rules.filter(
				(selectedRule) =>
					selectedRule.businessPolicyRuleBehaviour === rule.businessPolicyRuleBehaviour
			);
			let result = [];
			if (rule['businessPolicyRuleId']) {
				result.push(this.businessRules.find((el) => el.id === rule['businessPolicyRuleId']));
			}
			result.push(
				...this.businessRules.filter((el) =>
					sameRulesBehavior.every((selectedRule) => selectedRule['businessPolicyRuleId'] !== el.id)
				)
			);
			return result;
		},
		ruleUniqueValidation() {
			if (!this.rules || this.rules.length === 0) {
				this.isRuleUnique = true;
				return;
			}

			let isValid = true;
			for (let [index, element] of this.rules.entries()) {
				isValid = true;
				for (let i = index + 1; i < this.rules.length; i++) {
					if (
						element['businessPolicyRuleId'] === this.rules[i]['businessPolicyRuleId'] &&
						element['businessPolicyRuleBehaviour'] === this.rules[i]['businessPolicyRuleBehaviour']
					) {
						isValid = false;
						break;
					}
				}
				if (!isValid) break;
			}
			this.isRuleUnique = isValid;
		},
	},
};
</script>
<style scoped></style>
