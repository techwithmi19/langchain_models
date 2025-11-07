<template>
	<div>
		<v-card class="pa-3" elevation="1">
			<v-row>
				<v-col :cols="$vuetify.breakpoint.smAndDown ? 12 : 4">
					<v-row>
						<v-col>
							<v-autocomplete
								v-model="selectedProductOfferingPriceType"
								:items="productOfferingPriceTypes"
								filled
								rounded
								hide-details
								dense
								:label="$t('app.label.PRODUCT_OFFERING_PRICING_TYPE')"
								@input="handleProductOfferingPriceTypeChange"
							/>
						</v-col>
					</v-row>
				</v-col>
				<v-col :cols="$vuetify.breakpoint.smAndDown ? 12 : 8">
					<v-row>
						<v-col :cols="$vuetify.breakpoint.smAndDown ? 12 : 6">
							<v-autocomplete
								:value="selectedProductReferenceType"
								:items="productReferences"
								return-object
								filled
								rounded
								hide-details
								dense
								:label="$t('app.label.PRODUCT_FILTER_TYPE')"
								@input="handleProductReferenceTypeChange"
							/>
						</v-col>
						<v-col
							v-if="selectedProductReferenceType"
							:key="selectedProductReferenceType.value"
							:cols="$vuetify.breakpoint.smAndDown ? 12 : 6"
						>
							<entity-form-reference-field
								v-model="selectedProductReferences"
								:form-field="computedSelectedProductReferenceField"
								filled
								rounded
								multiple
								hide-details
								:override-fetch-mode="getFetchMode"
								:override-fetch-mode-id="getFetchModeId"
								dense
								form-action="edit"
								:label="$t(`app.dynamic.fields.${selectedProductReferenceType.text}`)"
							/>
						</v-col>
					</v-row>
					<v-row>
						<v-col :cols="$vuetify.breakpoint.smAndDown ? 12 : 6">
							<v-autocomplete
								:value="selectedPromoReferenceType"
								:items="promoReferences"
								return-object
								filled
								rounded
								hide-details
								dense
								:label="$t('app.label.PROMOTION_FILTER_TYPE')"
								@input="handlePromoReferenceTypeChange"
							/>
						</v-col>
						<v-col
							v-if="selectedPromoReferenceType"
							:key="selectedPromoReferenceType.value"
							:cols="$vuetify.breakpoint.smAndDown ? 12 : 6"
						>
							<entity-form-reference-field
								v-model="selectedPromoReferences"
								:form-field="selectedPromoReferenceType"
								filled
								rounded
								multiple
								:override-fetch-mode="getFetchMode"
								:override-fetch-mode-id="getFetchModeId"
								hide-details
								dense
								:label="$t(`app.dynamic.fields.${selectedPromoReferenceType.text}`)"
							/>
						</v-col>
					</v-row>
					<v-row>
						<v-col :cols="$vuetify.breakpoint.smAndDown ? 12 : 6"></v-col>
						<v-col :cols="$vuetify.breakpoint.smAndDown ? 12 : 6">
							<entity-date-picker
								v-model="selectedEffectiveDate"
								:label="$t('app.label.EFFECTIVE_DATE')"
								filled
								rounded
								dense
							/>
						</v-col>
					</v-row>
				</v-col>
			</v-row>

			<v-row>
				<v-col class="d-flex flex-row align-center justify-end">
					<div>
						<v-btn color="primary" class="mr-2" :loading="loading" @click="fetch">
							{{ $t('app.label.FETCH') }}
						</v-btn>
					</div>
					<div class="d-flex flex-row align-center">
						<v-btn color="primary" :loading="jobInProgress" @click="fetchAsync">
							{{ $t('app.label.FETCH_ASYNC') }}
						</v-btn>
						<div v-if="job" class="px-3">
							{{ `${$t('app.label.JOB')}: ${job.id} / ${job.status}` }}
							<span v-if="job && job.status === 'Completed'" class="ml-1">
								<a @click="downloadJobResult">{{ $t('app.label.SHOW_RESULT') }}</a>
							</span>
						</div>
					</div>
				</v-col>
			</v-row>
		</v-card>
		<template v-if="treeItems">
			<v-card class="pa-3 mt-3" elevation="1">
				<price-promotion-view-tree-component
					:headers="selectedProductOfferingPriceType === 'Plan' ? treeHeadersPlan : treeHeadersOTC"
					:entities="treeItems"
				/>
			</v-card>
		</template>
		<template v-else>
			<div class="text-center py-5 text-h4 niagara--text">
				{{ $t('app.label.SET_FILTERS') }}
			</div>
		</template>
	</div>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { mapGetters } from 'vuex';
import EntityFormReferenceField from '@/components/commons/EntityFormReferenceField';
import { EventBus } from '@/plugins/event-bus';
import { priceAmountsDefinitionList } from '@/components/product-offering-price/ProductOfferingPriceUtils';
import PricePromotionViewTreeComponent from '@/components/product-offering-price/price-promotion/components/PricePromotionViewTreeComponent';
import cloneDeep from 'lodash-es/cloneDeep';
import set from 'lodash-es/set';
import EntityDatePicker from '@/components/commons/EntityDatePicker';

export default {
	name: 'PricesPromotionsViewComponent',
	components: {
		EntityDatePicker,
		PricePromotionViewTreeComponent,
		EntityFormReferenceField,
	},
	data() {
		return {
			productOfferingPriceTypes: [
				{
					value: 'OTC',
					text: 'One-Time',
				},
				{
					value: 'Plan',
					text: 'Periodic',
				},
			],
			productReferences: [
				{
					value: 'productOfferingIds',
					text: 'Product Offering',
					type: 'reference',
					referenceRepositoryName: 'repoProductOffering',
				},
				{
					value: 'templateIds',
					text: 'Product Offering Template',
					type: 'reference',
					referenceRepositoryName: 'repoProductOfferingTemplate',
				},
				{
					value: 'technicalCategoryIds',
					text: 'Technical Category',
					type: 'reference',
					referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
				},
			],
			promoReferences: [
				{
					value: 'promotionIds',
					text: 'Promotion',
					type: 'reference',
					referenceRepositoryName: 'repoPromotion',
				},
				{
					value: 'promotionGroupIds',
					text: 'Promotion Group',
					type: 'reference',
					referenceRepositoryName: 'repoPromotionGroup',
				},
			],
			selectedProductOfferingPriceType: 'Plan',
			selectedProductReferenceType: null,
			selectedPromoReferenceType: null,
			selectedProductReferences: [],
			selectedPromoReferences: [],
			selectedEffectiveDate: null,
			job: null,
			jobInProgress: false,
			jobTimer: null,
			treeItems: null,
			treeExpandedKeys: [],
			treeHeadersPlan: [
				{
					value: 'name',
					text: 'Name',
					type: 'text',
					link: true,
					displayLinkType: true,
					align: 'left',
					display: true,
					expander: true,
					cellClass: 'p-treetable-name',
					headerClass: 'p-treetable-name-header',
				},
				{
					value: 'productOfferingTemplate.name',
					text: 'Template',
					type: 'text',
					display: true,
					link: true,
				},
				{
					value: 'productOfferingTemplate.isOneTimeOffering',
					text: 'One-Time Offering',
					type: 'bool',
					display: false,
				},
				{
					value: 'availableFrom',
					text: 'Available From',
					align: 'left',
					display: true,
					type: 'datetime',
				},
				{
					value: 'availableTo',
					text: 'Available To',
					align: 'left',
					display: true,
					type: 'datetime',
				},
				{
					value: 'eligibilityConditionId',
					text: 'Eligibility Condition',
					align: 'left',
					display: true,
					type: 'reference',
					referenceRepositoryName: 'repoEligibilityCondition',
					link: true,
				},
				{
					value: 'contextTopOfferingId',
					text: 'Context Top Offering',
					type: 'reference',
					referenceRepositoryName: 'repoProductOfferingTLO',
					referenceType: 'ProductOffering',
					link: true,
					display: true,
				},
				{
					value: 'pricePolicyConditionIds',
					text: 'Price Policy Conditions',
					type: 'reference',
					referenceRepositoryName: 'repoProdOfferingPricePolicyCondition',
					referenceType: 'ProdOfferingPricePolicyCondition',
					display: true,
					multiple: true,
					link: true,
				},
				{
					value: 'prodOfferingPriceChargeComposite.appliedFrom',
					text: 'Applied From',
					align: 'left',
					display: false,
					type: 'datetime',
				},
				{
					value: 'currencyId',
					type: 'reference',
					referenceRepositoryName: 'repoCurrency',
					referenceType: 'Currency',
					text: 'Currency',
					link: true,
					display: false,
				},
				{
					value: 'name',
					text: 'Promotion Pattern',
					type: 'custom',
					link: true,
					display: true,
					treeEntityType: 'PromotionPattern',
				},
				{
					value: 'prodOfferingPriceSpecificationId',
					text: 'Price Alteration Target Price Specification',
					type: 'reference',
					referenceRepositoryName: 'repoProdOfferingPriceSpecification',
					referenceType: 'ProdOfferingPriceSpecification',
					display: false,
					treeEntityType: 'ProdOfferingPriceAlterationDiscount',
				},
				{
					value: 'amount',
					text: '($) Promotion Amount',
					type: 'money',
					cellClass: 'text-right',
					align: 'right',
					display: true,
					treeEntityType: 'ProdOfferingPriceAlterationDiscount',
				},
				{
					value: 'amountPercentage',
					text: '(%) Promotion Amount',
					type: 'percentage',
					cellClass: 'text-right',
					align: 'right',
					display: true,
					treeEntityType: 'ProdOfferingPriceAlterationDiscount',
				},
				{
					value: 'recurringAmount',
					text: 'Price Plan Recurring Amount',
					display: true,
					type: 'money',
					cellClass: 'text-right',
					align: 'right',
					customAlterationValue: 'recurringAlterationAmount',
				},
				{
					value: 'suspensionRecurringAmount',
					text: 'Price Plan Suspension Recurring Amount',
					display: true,
					type: 'money',
					cellClass: 'text-right',
					align: 'right',
					customAlterationValue: 'suspensionRecurringAlterationAmount',
				},
				{
					value: 'activationAmount',
					text: 'Price Plan Activation Amount',
					display: false,
					type: 'money',
					cellClass: 'text-right',
					align: 'right',
					customAlterationValue: 'activationAlterationAmount',
				},
				{
					value: 'suspensionAmount',
					text: 'Price Plan Suspension Amount',
					display: false,
					type: 'money',
					cellClass: 'text-right',
					align: 'right',
					customAlterationValue: 'suspensionAlterationAmount',
				},
				{
					value: 'reactivationAmount',
					text: 'Price Plan Reactivation Amount',
					display: false,
					type: 'money',
					cellClass: 'text-right',
					align: 'right',
					customAlterationValue: 'reactivationAlterationAmount',
				},
				{
					value: 'deactivationAmount',
					text: 'Price Plan Deactivation Amount',
					display: false,
					type: 'money',
					cellClass: 'text-right',
					align: 'right',
					customAlterationValue: 'deactivationAlterationAmount',
				},
			],
			treeHeadersOTC: [
				{
					value: 'name',
					text: 'Name',
					type: 'text',
					link: true,
					displayLinkType: true,
					align: 'left',
					display: true,
					expander: true,
					cellClass: 'p-treetable-name',
					headerClass: 'p-treetable-name-header',
				},
				{
					value: 'productOfferingTemplate.isOneTimeOffering',
					text: 'One-Time Offering',
					type: 'bool',
					display: false,
				},
				{
					value: 'availableFrom',
					text: 'Available From',
					align: 'left',
					display: true,
					type: 'datetime',
				},
				{
					value: 'availableTo',
					text: 'Available To',
					align: 'left',
					display: true,
					type: 'datetime',
				},
				{
					value: 'eligibilityConditionId',
					text: 'Eligibility Condition',
					align: 'left',
					display: true,
					type: 'reference',
					referenceRepositoryName: 'repoEligibilityCondition',
					link: true,
				},
				{
					value: 'contextTopOfferingId',
					text: 'Context Top Offering',
					type: 'reference',
					referenceRepositoryName: 'repoProductOfferingTLO',
					referenceType: 'ProductOffering',
					link: true,
					display: true,
				},
				{
					value: 'pricePolicyConditionIds',
					text: 'Price Policy Conditions',
					type: 'reference',
					referenceRepositoryName: 'repoProdOfferingPricePolicyCondition',
					referenceType: 'ProdOfferingPricePolicyCondition',
					display: true,
					multiple: true,
					link: true,
				},
				{
					value: 'tangibleProductSaleTypeId',
					text: 'Sale Type',
					type: 'reference',
					referenceRepositoryName: 'repoTangibleProductSaleType',
					referenceType: 'TangibleProductSaleType',
					link: true,
					display: true,
					align: 'left',
				},
				{
					value: 'prodOfferingPriceChargeComposite.appliedFrom',
					text: 'Applied From',
					align: 'left',
					display: false,
					type: 'datetime',
				},
				{
					value: 'currencyId',
					type: 'reference',
					referenceRepositoryName: 'repoCurrency',
					referenceType: 'Currency',
					text: 'Currency',
					link: true,
					display: true,
				},
				{
					value: 'name',
					text: 'Promotion Pattern',
					type: 'custom',
					link: true,
					display: true,
					treeEntityType: 'PromotionPattern',
				},

				{
					value: 'amount',
					text: '($) Promotion Amount',
					type: 'money',
					cellClass: 'text-right',
					align: 'right',
					display: true,
					treeEntityType: 'ProdOfferingPriceAlterationDiscount',
				},
				{
					value: 'amountPercentage',
					text: '(%) Promotion Amount',
					type: 'percentage',
					cellClass: 'text-right',
					align: 'right',
					display: true,
					treeEntityType: 'ProdOfferingPriceAlterationDiscount',
				},
				{
					value: 'activationAmount',
					text: 'One-Time Amount',
					type: 'money',
					display: true,
					cellClass: 'text-right',
					align: 'right',
					customAlterationValue: 'activationAlterationAmount',
				},
				{
					value: 'downPaymentAmount',
					text: 'Down Payment Amount',
					type: 'number-input',
					display: true,
					cellClass: 'text-right',
					align: 'right',
					treeEntityType: 'ProdOfferingPriceChargeOneTimePlan',
				},
				{
					value: 'downPaymentType',
					text: 'Down Payment Type',
					type: 'text',
					display: true,
					align: 'left',
					treeEntityType: 'ProdOfferingPriceChargeOneTimePlan',
				},
			],
			loading: false,
		};
	},
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		computedSelectedProductReferenceField() {
			let fieldConfig = cloneDeep(this.selectedProductReferenceType);
			if (this.selectedProductReferenceType.value === 'templateIds') {
				if (this.selectedProductOfferingPriceType === 'OTC') {
					set(fieldConfig, 'filterExpression', 'isOneTimeOffering==true');
				} else {
					set(fieldConfig, 'filterExpression', 'isOneTimeOffering==false');
				}
			}

			if (this.selectedProductReferenceType.value === 'productOfferingIds') {
				if (this.selectedProductOfferingPriceType === 'OTC') {
					set(fieldConfig, 'filterExpression', 'productOfferingTemplate.isOneTimeOffering==true');
				} else {
					set(fieldConfig, 'filterExpression', 'productOfferingTemplate.isOneTimeOffering==false');
				}
			}

			return fieldConfig;
		},
	},
	mounted() {
		this.setDefaults();
	},
	methods: {
		fetch() {
			this.job = null;
			this.loading = true;

			let params = this.prepareParams();
			if (params) {
				RepositoryFactory.get('repoProductOfferingPricesPromotions')
					.list({
						fetchMode: this.getFetchMode,
						changeRequestId: this.getFetchModeId,
						branchId: this.getFetchModeId,
						requestParamsAppend: params,
					})
					.then((response) => {
						this.transformFetchedPayload(response.data);
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					})
					.finally(() => {
						this.loading = false;
					});
			} else {
				this.loading = false;
			}
		},
		fetchAsync() {
			this.job = null;
			let params = this.prepareParams();
			if (params) {
				RepositoryFactory.get('repoProductOfferingPricesPromotions')
					.listAsync({
						fetchMode: this.getFetchMode,
						changeRequestId: this.getFetchModeId,
						branchId: this.getFetchModeId,
						requestParamsAppend: params,
					})
					.then((response) => {
						this.job = response.data;
						this.monitorJob();
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			}
		},
		transformFetchedPayload(data) {
			this.treeItems = data
				.filter((po) => {
					return (
						(this.selectedProductOfferingPriceType === 'OTC' &&
							!!po['productOfferingTemplate']['isOneTimeOffering']) ||
						(this.selectedProductOfferingPriceType === 'Plan' &&
							!po['productOfferingTemplate']['isOneTimeOffering'])
					);
				})
				.map((el) => {
					this.treeExpandedKeys.push(el.id);
					let result = {
						key: el.id,
						data: el,
						children: el?.['pricePlans']?.map((pricePlan) => {
							let resultingPricePlan = {
								...pricePlan,
								...(pricePlan?.['prodOfferingPriceChargePlan'] &&
									pricePlan['prodOfferingPriceChargePlan']),
								...(pricePlan?.['prodOfferingPriceChargeOneTimePlan'] &&
									pricePlan['prodOfferingPriceChargeOneTimePlan']),
							};

							let resultingPromoPatterns = [];
							if (resultingPricePlan?.['applicablePromotions']) {
								for (let promo of resultingPricePlan['applicablePromotions']) {
									for (let promoPattern of promo?.['promotionPatterns']) {
										resultingPromoPatterns.push({
											...promoPattern,
											promo: promo,
										});
									}
								}
							}

							return {
								key: resultingPricePlan.id,
								data: resultingPricePlan,
								children: resultingPromoPatterns?.map((promoPattern) => {
									return {
										key: `${resultingPricePlan.id}_${promoPattern.id}`,
										data: promoPattern,
										children: promoPattern?.['prodOfferingPriceAlterationDiscount']?.map(
											(disco) => {
												return {
													key: `${resultingPricePlan.id}_${promoPattern.id}_${disco.id}`,
													data: disco,
												};
											}
										),
									};
								}),
							};
						}),
					};

					return result;
				});
		},
		prepareParams() {
			if (
				!this.selectedProductOfferingPriceType ||
				!this.selectedProductReferences ||
				this.selectedProductReferences.length === 0
			) {
				EventBus.$emit('global-warning', 'Select all required Filters');
				return null;
			} else {
				let params = `offeringType=${this.selectedProductOfferingPriceType}`;
				this.selectedProductReferences.forEach((el) => {
					params = `${params}&${this.selectedProductReferenceType.value}=${el}`;
				});

				this.selectedPromoReferences.forEach((el) => {
					params = `${params}&${this.selectedPromoReferenceType.value}=${el}`;
				});

				if (this.selectedEffectiveDate) {
					params = `${params}&effectiveDateTime=${encodeURIComponent(
						this.selectedEffectiveDate + 'T12:00:00.000+00:00'
					)}`;
				}

				return params;
			}
		},
		setDefaults() {
			this.selectedProductOfferingPriceType = 'Plan';
			this.selectedProductReferenceType = this.productReferences.find(
				(el) => el.value === 'productOfferingIds'
			);
			this.selectedPromoReferenceType = this.promoReferences.find(
				(el) => el.value === 'promotionIds'
			);
		},
		monitorJob() {
			this.jobTimer = setInterval(this.fetchJobStatus, 2000);
			this.jobInProgress = true;
		},
		completeJobMonitoring() {
			clearInterval(this.jobTimer);
			this.jobInProgress = false;
		},
		fetchJobStatus() {
			RepositoryFactory.get('repoLoaderJobRepository')
				.getWithOpts({
					id: this.job.id,
				})
				.then((response) => {
					this.job = response.data;
					if (this.job.status === 'Completed') {
						this.completeJobMonitoring();
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		downloadJobResult() {
			RepositoryFactory.get('repoLoaderJobRepository')
				.getJobResult(this.job?.id)
				.then((response) => {
					response.data.text().then((result) => {
						this.transformFetchedPayload(JSON.parse(result));
						this.job = null;
						this.jobInProgress = false;
					});
				});
		},
		getPriceAmountDefinition(value) {
			return priceAmountsDefinitionList.find((el) => el.value === value);
		},
		handlePromoReferenceTypeChange(event) {
			this.selectedPromoReferences = null;
			this.selectedPromoReferenceType = event;
		},
		handleProductReferenceTypeChange(event) {
			this.selectedProductReferences = null;
			this.selectedProductReferenceType = event;
		},
		handleProductOfferingPriceTypeChange(event) {
			this.selectedProductReferences = null;
		},
	},
};
</script>

<style scoped></style>
