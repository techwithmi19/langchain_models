<template>
	<div>
		<div v-if="displayHeader" class="d-flex flex-row align-center justify-space-between">
			<div>
				<slot name="header"></slot>
			</div>
			<div>
				<v-btn icon @click="collapsed = !collapsed">
					<v-icon>
						{{ collapsed ? globalIcons.joystick.down : globalIcons.joystick.up }}
					</v-icon>
				</v-btn>
			</div>
		</div>
		<div v-show="!collapsed">
			<entity-form
				v-if="conditionType === 'price'"
				ref="details"
				details-fields-name="formProdOfferingPricePolicyConditionBulkCreation"
				action-override="create"
				disable-controls
				:default-values="{
					productOfferingTemplateId: templateId,
					name: conditionName,
				}"
				:dynamic-hide-config="{
					productOfferingTemplateId: () => {
						return !templateId;
					},
				}"
				@entity-updated-with-validators="handleDetailsUpdate"
			/>
			<v-row>
				<v-col class="layer-right-border mr-3">
					<div class="py-2 mx-1 d-flex flex-row align-center justify-space-between">
						<div class="body-1-5 font-weight-bold">
							{{ $t('app.label.AVAILABLE_STATEMENTS') }}
						</div>
						<div>
							<v-btn text color="primary" @click="displayCreateStatement = true">
								<v-icon size="20" class="mr-2">{{ globalIcons.actions.add }}</v-icon>
								{{ $t('app.label.ADD_PRICE_POLICY_STATEMENT') }}
							</v-btn>
						</div>
					</div>
					<div>
						<v-progress-linear v-if="loadingStatements" indeterminate />
					</div>
					<div v-if="recommendedStatements && recommendedStatements.length > 0">
						<business-rule-statement-render
							v-for="statement of recommendedStatements"
							:key="statement.id"
							:statement="statement"
							:disabled="selectedStatements.includes(statement)"
							class="ma-1"
							@click="selectRecommendedStatement(statement)"
						/>
					</div>
					<div v-else class="body-2 black--text mx-1">
						{{ $t('app.label.NONE') }}
					</div>
				</v-col>
				<v-col v-if="displayCreateStatement">
					<template v-if="conditionType === 'price'">
						<div class="py-2 body-1 mx-1 d-flex flex-row justify-space-between align-center">
							<div>
								{{ $t('app.label.NEW_STATEMENT') }}
							</div>
						</div>
						<price-policy-statement-form-component
							override-product-offering-characteristic-list
							:product-offering-characteristics="productOfferingCharacteristics"
							@entity-created="handlePricePolicyStatementCreated"
							@discard="discardCreatePolicyStatement"
						/>
					</template>
				</v-col>
				<v-col v-else>
					<div class="py-2 body-1 mx-1 d-flex flex-row justify-space-between align-center">
						<div class="body-1-5 font-weight-bold">
							{{ $t('app.label.SELECTED_STATEMENTS') }}
						</div>
						<div>
							<v-btn text color="primary" @click="clearAllStatements">
								{{ $t('app.label.CLEAR_ALL') }}
							</v-btn>
						</div>
					</div>
					<div v-if="selectedStatements && selectedStatements.length > 0">
						<business-rule-statement-render
							v-for="selectedStatement of selectedStatements"
							:key="selectedStatement.id"
							:statement="selectedStatement"
							close
							class="ma-1"
							@close="deselectStatement(selectedStatement)"
						/>
						<div v-if="!statementsValid" class="px-1 py-3">
							<template v-if="conditionType === 'price'">
								<v-alert
									type="error"
									colored-border
									border="left"
									class="inner-card-shadow mr-1 body-2"
								>
									{{ $t('app.notification.PRICE_CONDITION_SINGLE_STATEMENT') }}
								</v-alert>
							</template>
							<template v-else></template>
						</div>
					</div>
					<div v-else class="body-2 black--text mx-1">
						<template v-if="conditionType === 'price'">
							<template v-if="!statementsValid">
								<v-alert
									type="error"
									colored-border
									border="left"
									class="inner-card-shadow mr-1 body-2"
								>
									{{ $t('app.notification.PRICE_CONDITION_SINGLE_STATEMENT') }}
								</v-alert>
							</template>
						</template>
						<template v-else>
							{{ $t('app.label.NONE') }}
						</template>
					</div>
				</v-col>
			</v-row>
		</div>
	</div>
</template>

<script>
import BusinessRuleStatementRender from '@/components/business-rule/business-policy-statement/BusinessRuleStatementRender';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { EventBus } from '@/plugins/event-bus';
import _toString from 'lodash-es/toString';
import { mapGetters } from 'vuex';
import PricePolicyStatementFormComponent from '@/components/product-offering-price-supplementary/price-policy-statement/components/PricePolicyStatementFormComponent';
import EntityForm from '@/components/commons/EntityForm';

export default {
	name: 'PolicyConditionManagementComponent',
	components: {
		EntityForm,
		PricePolicyStatementFormComponent,
		BusinessRuleStatementRender,
	},
	props: {
		productOfferingTemplateId: {
			type: String,
		},
		overrideRecommendedStatements: {
			type: Boolean,
		},
		inputRecommendedStatements: {
			type: Array,
		},
		inputProductOfferingCharacteristics: {
			type: Array,
		},
		displayHeader: {
			type: Boolean,
		},
	},
	data() {
		return {
			conditionType: 'price',
			selectedStatements: [],
			recommendedStatements: [],
			loadingStatements: false,
			displayCreateStatement: false,
			productOfferingCharacteristics: [],
			condition: null,
			templateId: null,
			detailsValid: false,
			statementsValid: false,
			valid: false,
			conditionName: null,
			collapsed: false,
		};
	},
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
	},
	mounted() {
		if (this.conditionType === 'business') {
		} else if (this.conditionType === 'price' && this.productOfferingTemplateId) {
			this.templateId = this.productOfferingTemplateId;
			if (this.overrideRecommendedStatements) {
				this.recommendedStatements = this.inputRecommendedStatements;
				this.productOfferingCharacteristics = this.inputProductOfferingCharacteristics;
			} else {
				this.fetchCharacteristics(this.templateId);
			}
		}

		this.$refs?.details?.handleEntityChange();
	},
	methods: {
		fetchCharacteristics(templateId) {
			RepositoryFactory.get(TypeMetaFactory.getRepoName('ProdOfferingCharInvolvement'))
				.list({
					parentId: templateId,
					fetchMode: this.getFetchMode,
					changeRequestId: this.getFetchModeId,
					branchId: this.getFetchModeId,
				})
				.then((response) => {
					let characteristics = response.data
						?.filter((el) => el['isPriceImpacting'])
						?.map((el1) => {
							return this.getStoreReferenceValue(
								'ProductOfferingCharacteristic',
								el1.prodOfferingCharId
							);
						});
					if (characteristics && characteristics.length > 0) {
						this.productOfferingCharacteristics = characteristics;
						this.fetchStatements(characteristics);
					} else {
						this.productOfferingCharacteristics = [];
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		fetchStatements(characteristics) {
			this.loadingStatements = true;
			RepositoryFactory.get(TypeMetaFactory.getRepoName('ProdOfferingPricePolicyStatement'))
				.list({
					fetchMode: this.getFetchMode,
					changeRequestId: this.getFetchModeId,
					branchId: this.getFetchModeId,
					filter: `variableProdOfferingCharacteristicId=in=(${_toString(
						characteristics.map((el) => el.id)
					)})`,
				})
				.then((response) => {
					this.recommendedStatements = response.data || [];
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.loadingStatements = false;
				});
		},
		handlePricePolicyStatementCreated(event) {
			this.displayCreateStatement = false;
			this.fetchStatements(this.productOfferingCharacteristics);
		},
		discardCreatePolicyStatement() {
			this.displayCreateStatement = false;
		},
		selectRecommendedStatement(statement) {
			this.selectedStatements.push(statement);
			this.displayCreateStatement = false;
			this.updateStatements();
		},
		deselectStatement(statement) {
			this.selectedStatements = this.selectedStatements.filter((el) => el.id !== statement.id);
			this.updateStatements();
		},
		clearAllStatements() {
			this.selectedStatements = [];
			this.updateStatements();
		},
		handleDetailsUpdate(event) {
			this.detailsValid = !!event?.validation?.valid;
			if (event?.entity) {
				this.condition = {
					...this.condition,
					...event.entity,
				};
				this.updateCondition();
			}
		},
		updateStatements() {
			this.conditionName = this.computeConditionName();
			this.statementsValid = this.validateStatements();
			this.$refs?.details?.handleEntityChange();
		},
		updateCondition() {
			if (this.conditionType === 'price') {
				let conditionTemp = {
					...(this.condition && this.condition),
					prodOfferingPricePolicyStatementIds: this.selectedStatements.map((el) => el.id),
				};

				this.condition = conditionTemp;
				this.$emit('updateCondition', {
					entity: this.condition,
					validation: {
						valid: this.detailsValid && this.statementsValid,
					},
				});
			}
		},
		validateStatements() {
			if (this.conditionType === 'price') {
				if (this.selectedStatements.length === 0) {
					return false;
				} else {
					for (let char of this.productOfferingCharacteristics) {
						let charStatementValid =
							this.selectedStatements?.filter(
								(el) => el['variableProdOfferingCharacteristicId'] === char.id
							)?.length === 1;
						if (!charStatementValid) return false;
					}
				}
			}

			return true;
		},
		computeConditionName() {
			let name = '[POPPC] ';

			for (let statement of this.selectedStatements) {
				name = name + `(${statement.name})&`;
			}

			return name.replace(/.$/, '');
		},
	},
};
</script>

<style scoped></style>
