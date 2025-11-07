<template>
	<div>
		<advanced-stepper
			:steps="steps"
			action-label="Create"
			permission-type="ProdOfferingPricePolicyCondition"
			@stepSelected="validate"
			@stepperExecuteAction="handleCreate"
			@cancel="handleCancelCreation"
		>
			<template v-slot:step.details>
				<entity-form
					ref="details"
					action-override="create"
					details-fields-name="formProdOfferingPricePolicyCondition"
					disable-controls
					@entity-updated-with-validators="handleDetailsUpdate"
				/>
			</template>

			<template v-slot:step.statements>
				<div v-if="templateId" class="pb-3">
					<template
						v-if="productOfferingCharacteristics && productOfferingCharacteristics.length > 0"
					>
						<policy-condition-management-component
							statement-type="price"
							:product-offering-template-id="templateId"
						/>
					</template>
					<template v-else>
						<v-alert type="error" colored-border border="left" class="inner-card-shadow">
							{{ $t('app.notification.NO_PRICE_IMPACTING_CHARACTERISTICS') }}
						</v-alert>
					</template>
				</div>
				<template v-else>
					<v-alert type="warning" colored-border border="left" class="inner-card-shadow">
						{{ $t('app.label.SELECT_PRODUCT_OFFERING_TEMPLATE') }}
					</v-alert>
				</template>
			</template>
		</advanced-stepper>
	</div>
</template>

<script>
import AdvancedStepper from '@/components/commons/utils/AdvancedStepper';
import EntityForm from '@/components/commons/EntityForm';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import _toString from 'lodash-es/toString';
import PolicyConditionManagementComponent from '@/components/policy/PolicyConditionManagementComponent';

export default {
	name: 'PricePolicyConditionCreationWizard',
	components: {
		PolicyConditionManagementComponent,
		EntityForm,
		AdvancedStepper,
	},
	data() {
		return {
			displayAddStatement: false,
			templateId: null,
			detailsData: null,
			detailsValid: true,
			statementsData: [],
			productOfferingCharacteristics: null,
			recommendedStatements: [],
			loadingStatements: false,
			steps: [
				{
					name: 'details',
					textLocalizationKey: 'app.label.DETAILS',
					rules: [
						() => {
							return this.detailsValid;
						},
					],
				},
				{
					name: 'statements',
					textLocalizationKey: 'app.entity.STATEMENTS',
					rules: [
						() => {
							return this.statementsData?.length > 0;
						},
					],
				},
			],
		};
	},
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
	},
	methods: {
		handleDetailsUpdate(event) {
			this.detailsData = event.entity;
			this.detailsValid = event.validation.valid;
			this.templateId = event.entity.productOfferingTemplateId;
			if (this.templateId) {
				this.fetchCharacteristics(this.templateId);
			}
		},
		validate() {
			this.$refs?.details?.handleEntityChange();
		},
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
		selectRecommendedStatement(statement) {
			this.statementsData.push(statement);
			this.displayAddStatement = false;
		},
		handleCreate() {},
		handleCancelCreation() {},
	},
};
</script>

<style scoped></style>
