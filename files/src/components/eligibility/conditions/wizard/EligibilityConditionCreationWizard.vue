<template>
	<v-card elevation="0">
		<advanced-stepper
			:permission-type="computedEntityType"
			:steps="computedAllSteps"
			:action-label="$t('app.label.CREATE_ACTION')"
			@stepSelected="validateFn"
			@stepperExecuteAction="createEntity"
			@cancel="handleCancelCreation"
		>
			<template v-slot:step.details="{ validate }">
				<entity-form
					ref="createForm"
					details-fields-name="formEligibilityConditionWizard"
					entity-repository-name="repoEligibilityCondition"
					action-override="create"
					wizard-mode
					:permission-type="computedEntityType"
					@entity-updated-with-validators="handleDetailsUpdate($event, validate)"
				/>
			</template>
			<template
				v-for="[idx, step] in computedSteps.entries()"
				v-slot:[`step.${step.type}`]="{ validate }"
			>
				<eligibility-condition-creation-tree-component
					:key="`step_content_${idx}`"
					:type="step.type"
					:repository="step.repository"
					:parent-id-field-name="step.parentIdKey"
					:items-include="true"
					:open-all="false"
					@selectItem="selectItemEvent($event, validate)"
				/>
			</template>
			<template v-slot:step.duplicateCheck> </template>
			<template v-slot:step.summary>
				<v-row>
					<v-col>
						<div class="pa-0 mb-2 mr-2 subtitle-1">
							{{ $t('app.label.CONDITION_NAME') }}
							{{ eligibilityCondition ? eligibilityCondition.name : null }}
						</div>

						<eligibility-condition-creation-result-tree-component
							:tree="computedFinalTree"
							:callback-error="callbackError"
							:callback-error-message="callbackErrorMessage"
						/>
					</v-col>
					<v-col>
						<div class="pb-3">
							<v-btn color="primary" :loading="checkingForDuplicates" @click="handleDuplicateCheck">
								{{ $t('app.label.CHECK_FOR_DUPLICATES') }}
							</v-btn>
						</div>
						<div>
							<entity-duplicates-render
								:duplicate-check-performed="duplicateCheckPerformed"
								:duplicates="duplicates"
							/>
						</div>
					</v-col>
				</v-row>
			</template>
		</advanced-stepper>
	</v-card>
</template>

<script>
import { mapGetters, mapState } from 'vuex';
import EntityForm from '../../../commons/EntityForm';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import icons from '@/utils/mixins/icons/icons-configuration';
import EligibilityConditionCreationTreeComponent from './tree/EligibilityConditionCreationTreeComponent';
import EligibilityConditionCreationResultTreeComponent from './tree/EligibilityConditionCreationResultTreeComponent';
import { EventBus } from '@/plugins/event-bus';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import set from 'lodash-es/set';
import AdvancedStepper from '@/components/commons/utils/AdvancedStepper';
import { generateFilterQueryFromEntity } from '@/components/commons/_CommonsHelpers';
import EntityDuplicatesRender from '@/components/commons/utils/EntityDuplicatesRender';

export default {
	name: 'EligibilityConditionCreationWizard',
	components: {
		EntityDuplicatesRender,
		AdvancedStepper,
		EntityForm,
		EligibilityConditionCreationTreeComponent,
		EligibilityConditionCreationResultTreeComponent,
	},
	mixins: [icons],
	props: {
		conditionType: {
			type: String,
			default: 'pure',
		},
	},
	data() {
		return {
			steps: [
				{
					title: this.$t('app.entity.MARKETS'),
					textLocalizationKey: 'app.entity.MARKETS',
					message: null,
					rules: [this.marketsRule],
					type: 'market',
					name: 'market',
					parentIdKey: 'parentMarketId',
					repository: 'repoMarket',
				},
				{
					title: this.$t('app.entity.BRANDS'),
					textLocalizationKey: 'app.entity.BRANDS',
					rules: [],
					type: 'brand',
					name: 'brand',
					repository: 'repoBrand',
				},
				{
					title: this.$t('app.tab.DISTRIBUTION_CHANNELS'),
					textLocalizationKey: 'app.tab.DISTRIBUTION_CHANNELS',
					message: null,
					rules: [this.distributionChannelRule],
					type: 'distributionChannel',
					name: 'distributionChannel',
					parentIdKey: 'parentDistributionChannelId',
					repository: 'repoDistributionChannel',
				},
				{
					title: this.$t('app.tab.CUSTOMER_CATEGORIES'),
					textLocalizationKey: 'app.tab.CUSTOMER_CATEGORIES',
					message: null,
					rules: [this.customerCategoryRule],
					type: 'customerCategory',
					name: 'customerCategory',
					parentIdKey: 'parentCustomerCategoryId',
					repository: 'repoCustomerCategory',
				},
			],

			stepperStep: 1,
			mainMessage: null,
			eligibilityCondition: null,
			selectedBrands: [],
			includedMarkets: [],
			excludedMarkets: [],
			includedDistributionChannels: [],
			excludedDistributionChannels: [],
			includedCustomerCategories: [],
			excludedCustomerCategories: [],
			callbackError: null,
			callbackErrorMessage: null,
			detailsValid: true,
			marketMessage: null,
			distributionChannelMessage: null,
			customerCategoryMessage: null,
			eligibilityConditionCreateMessage: null,
			duplicates: [],
			duplicateCheckPerformed: false,
			checkingForDuplicates: false,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
			getChangeRequestById: 'getChangeRequestById',
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		...mapState('versioning', ['selectedChangeRequest']),
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		computedEntityType() {
			return this.conditionType === 'price'
				? 'ProdOfferingPriceEligibilityCondition'
				: 'EligibilityCondition';
		},
		computedFinalTree: function () {
			let result = {};

			let markets = this.includedMarkets?.map((item) => ({
				id: item.id,
				name: item.name,
				icon: this.globalIcons.eligibility.market.field,
				isIncluded: true,
			}));
			markets = markets.concat(
				this.excludedMarkets?.map((item) => ({
					id: item.id,
					name: item.name,
					icon: this.globalIcons.eligibility.market.field,
					isIncluded: false,
				}))
			);
			result.market = {
				name: 'Market',
				icon: this.globalIcons.eligibility.market.header,
				values: markets,
			};
			let brands = this.selectedBrands?.map((item) => ({
				id: item.id,
				name: item.name,
				icon: this.globalIcons.eligibility.brand.field,
			}));
			result.brand = {
				name: 'Brand',
				icon: this.globalIcons.eligibility.brand.header,
				values: brands,
			};

			let distributionChannels = this.includedDistributionChannels?.map((item) => ({
				id: item.id,
				name: item.name,
				icon: this.globalIcons.eligibility.distributionChannel.field,
				isIncluded: true,
			}));
			distributionChannels = distributionChannels.concat(
				this.excludedDistributionChannels?.map((item) => ({
					id: item.id,
					name: item.name,
					icon: this.globalIcons.eligibility.distributionChannel.field,
					isIncluded: false,
				}))
			);
			result.distributionChannel = {
				name: 'Distribution Channel',
				icon: this.globalIcons.eligibility.distributionChannel.header,
				values: distributionChannels,
			};

			let customerCategories = this.includedCustomerCategories?.map((item) => ({
				id: item.id,
				name: item.name,
				icon: this.globalIcons.eligibility.customerCategory.field,
				isIncluded: true,
			}));
			customerCategories = customerCategories.concat(
				this.excludedCustomerCategories?.map((item) => ({
					id: item.id,
					name: item.name,
					icon: this.globalIcons.eligibility.customerCategory.field,
					isIncluded: false,
				}))
			);
			result.customerCategory = {
				name: 'Customer Category',
				icon: this.globalIcons.eligibility.customerCategory.header,
				values: customerCategories,
			};

			return result;
		},
		computedRepository() {
			if (this.conditionType === 'pure') {
				return RepositoryFactory.get(TypeMetaFactory.getRepoName('EligibilityCondition'));
			} else if (this.conditionType === 'price') {
				return RepositoryFactory.get(
					TypeMetaFactory.getRepoName('ProdOfferingPriceEligibilityCondition')
				);
			} else {
				return null;
			}
		},
		computedSteps() {
			if (this.conditionType === 'pure') {
				return this.steps;
			} else if (this.conditionType === 'price') {
				return this.steps.filter((el) => ['market', 'customerCategory'].includes(el.type));
			} else {
				return [];
			}
		},
		computedAllSteps() {
			return [
				{
					textLocalizationKey: 'app.label.DETAILS',
					name: 'details',
					rules: [
						() => {
							return this.detailsValid;
						},
					],
				},
				...this.computedSteps,
				// {
				// 	textLocalizationKey: 'app.label.DUPLICATE_CHECK',
				// 	name: 'duplicateCheck',
				// },
				{
					textLocalizationKey: 'app.label.SUMMARY',
					name: 'summary',
					rules: [this.eligibilityConditionCreateRule],
				},
			];
		},
	},
	methods: {
		eligibilityConditionCreateRule() {
			let result = true;
			if (!this.eligibilityCondition) {
				this.eligibilityConditionCreateMessage = this.$t(
					'app.error.ELIGIBILITY_CONDITION_CONFIGURATION_NOT_COMPLETE'
				);
				result = false;
			} else if (!this.marketsRule()) {
				this.eligibilityConditionCreateMessage = this.marketMessage;
				result = false;
			} else if (!this.distributionChannelRule() && this.conditionType !== 'price') {
				this.eligibilityConditionCreateMessage = this.distributionChannelMessage;
				result = false;
			} else if (!this.customerCategoryRule()) {
				this.eligibilityConditionCreateMessage = this.customerCategoryMessage;
				result = false;
			}
			return result;
		},
		marketsRule() {
			if (
				this.eligibilityCondition &&
				!this.includedMarkets.length &&
				!this.excludedMarkets.length
			) {
				this.marketMessage = this.$t('app.error.ELIGIBILITY_CONDITION_CONFIGURATION_NOT_COMPLETE');
				set(
					this.steps,
					'[0].message',
					this.$t('app.error.ELIGIBILITY_CONDITION_CONFIGURATION_NOT_COMPLETE')
				);
				return false;
			}
			this.marketMessage = null;
			set(this.steps, '[0].message', null);
			return true;
		},
		distributionChannelRule() {
			if (
				this.conditionType !== 'price' &&
				this.eligibilityCondition &&
				!this.excludedDistributionChannels.length &&
				!this.includedDistributionChannels.length
			) {
				this.distributionChannelMessage = this.$t(
					'app.error.ELIGIBILITY_CONDITION_CONFIGURATION_NOT_COMPLETE'
				);
				set(
					this.steps,
					'[2].message',
					this.$t('app.error.ELIGIBILITY_CONDITION_CONFIGURATION_NOT_COMPLETE')
				);
				return false;
			}
			this.distributionChannelMessage = null;
			set(this.steps, '[2].message', null);
			return true;
		},
		customerCategoryRule() {
			if (
				this.eligibilityCondition &&
				!this.excludedCustomerCategories.length &&
				!this.includedCustomerCategories.length
			) {
				this.customerCategoryMessage = this.$t(
					'app.error.ELIGIBILITY_CONDITION_CONFIGURATION_NOT_COMPLETE'
				);
				set(
					this.steps,
					'[3].message',
					this.$t('app.error.ELIGIBILITY_CONDITION_CONFIGURATION_NOT_COMPLETE')
				);
				return false;
			}
			this.customerCategoryMessage = null;
			set(this.steps, '[3].message', null);
			return true;
		},
		eligibilityConditionDetailsRule() {
			if (this.eligibilityCondition && this.detailsValid) {
				this.mainMessage = this.$t('app.error.ELIGIBILITY_CONDITION_CONFIGURATION_NOT_COMPLETE');
				return false;
			}
			this.mainMessage = null;
			return true;
		},
		handleDetailsUpdate(event, validate) {
			this.detailsValid = !!event?.validation?.valid;
			this.eligibilityCondition = event.entity;
			this.$emit('update');
			validate();
		},
		selectItemEvent(event, validate) {
			if ('market' === event.type) {
				this.includedMarkets = event.includedItems;
				this.excludedMarkets = event.excludedItems;
			}
			if ('brand' === event.type) {
				this.selectedBrands = event.includedItems;
			}
			if ('distributionChannel' === event.type) {
				this.includedDistributionChannels = event.includedItems;
				this.excludedDistributionChannels = event.excludedItems;
			}
			if ('customerCategory' === event.type) {
				this.includedCustomerCategories = event.includedItems;
				this.excludedCustomerCategories = event.excludedItems;
			}

			this.duplicateCheckPerformed = false;
			validate();
		},
		resetErrors() {
			this.callbackError = null;
			this.callbackErrorMessage = null;
		},
		reset() {
			this.includedMarkets = [];
			this.excludedMarkets = [];
			this.selectedBrands = [];
			this.includedDistributionChannels = [];
			this.excludedDistributionChannels = [];
			this.includedCustomerCategories = [];
			this.excludedCustomerCategories = [];
			this.stepperStep = 1;
			this.eligibilityCondition = null;
			this.duplicateCheckPerformed = false;
		},
		getEligibilityConditionPayload() {
			let payload = {
				...this.eligibilityCondition,
				includedMarketIds: this.includedMarkets?.map((el) => el.id),
				excludedMarketIds: this.excludedMarkets?.map((el) => el.id),
				includedCustomerCategoryIds: this.includedCustomerCategories?.map((el) => el.id),
				excludedCustomerCategoryIds: this.excludedCustomerCategories?.map((el) => el.id),
			};

			if (this.conditionType === 'pure') {
				payload = {
					...payload,
					includedBrandIds: this.selectedBrands?.map((el) => el.id),
					includedDistributionChannelIds: this.includedDistributionChannels?.map((el) => el.id),
					excludedDistributionChannelIds: this.excludedDistributionChannels?.map((el) => el.id),
				};
			}
			return payload;
		},
		createEntity() {
			let repo = this.computedRepository;
			let payload = this.getEligibilityConditionPayload();

			repo
				.createWithOpts({
					payload: payload,
				})
				.then((response) => {
					this.resetErrors();
					this.$emit('entityCreated', {
						navigateToEntity: true,
						entity: response.data,
					});
					this.$emit('closeWizard');
					EventBus.$emit('refreshEntityList', this.computedEntityType);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
					this.callbackError = error;
					this.callbackErrorMessage = error;
				});
		},
		handleCancelCreation() {
			this.$emit('actionDiscardCreateEditEntity');
			this.$emit('closeWizard');
		},
		validateFn() {
			this.$refs?.createForm?.handleEntityChange();
		},
		handleDuplicateCheck() {
			let fields = [
				{ value: 'includedMarketIds', type: 'reference' },
				{ value: 'excludedMarketIds', type: 'reference' },
				{ value: 'includedCustomerCategoryIds', type: 'reference' },
				{ value: 'excludedCustomerCategoryIds', type: 'reference' },
			];
			if (this.conditionType === 'pure') {
				fields.push(
					...[
						{ value: 'includedBrandIds', type: 'reference' },
						{ value: 'includedDistributionChannelIds', type: 'reference' },
						{ value: 'excludedDistributionChannelIds', type: 'reference' },
					]
				);
			}

			let filter = generateFilterQueryFromEntity(this.getEligibilityConditionPayload(), fields);

			if (filter) {
				this.checkingForDuplicates = true;
				this.computedRepository
					.list({
						changeRequestId: this.getSelectedChangeRequestId,
						fetchMode: 'mergedChangeRequest',
						filter: filter,
					})
					.then((response) => {
						this.duplicates = response.data;
						this.duplicateCheckPerformed = true;
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					})
					.finally(() => {
						this.checkingForDuplicates = false;
					});
			}
		},
	},
};
</script>

<style scoped></style>
