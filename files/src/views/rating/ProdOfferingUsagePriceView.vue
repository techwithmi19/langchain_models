<template>
	<v-container v-if="poUsagePrice" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="poUsagePrice" />
			</v-col>
		</v-row>

		<v-row>
			<v-col>
				<v-expansion-panels v-model="panels" multiple>
					<v-expansion-panel>
						<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
						<v-expansion-panel-content>
							<entity-form
								details-fields-name="formProductOfferingUsagePrice"
								entity-repository-name="repoProductOfferingUsagePrice"
								:input-entity="poUsagePrice"
								@entitySaved="entitySaved"
							/>
						</v-expansion-panel-content>
					</v-expansion-panel>
					<v-expansion-panel>
						<v-expansion-panel-header>
							{{ $t('app.entity.EXTERNAL_RATE_PLANS') }}
						</v-expansion-panel-header>
						<v-expansion-panel-content>
							<po-usage-price-item-list-component
								:po-usage-price="poUsagePrice"
								:available-event-types="availableEventTypes"
								:available-rating-plans="availableRatingPlans"
							/>
						</v-expansion-panel-content>
					</v-expansion-panel>
					<v-expansion-panel>
						<v-expansion-panel-header>
							{{ $t('app.entity.PRICE_POLICY_CONDITIONS') }}
						</v-expansion-panel-header>
						<v-expansion-panel-content>
							<po-usage-price-to-price-condition-list-component
								:po-usage-price="poUsagePrice"
								:available-price-policy-conditions="availablePricePolicyConditions"
								@lookupAvailableConditions="fetchAvailableValues"
							/>
						</v-expansion-panel-content>
					</v-expansion-panel>
				</v-expansion-panels>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import PoUsagePriceItemListComponent from '@/components/rating/PoUsagePriceItemListComponent';
import PoUsagePriceToPriceConditionListComponent from '@/components/rating/PoUsagePriceToPriceConditionListComponent';
import EntitySelectionFetchMode from '../../utils/mixins/EntitySelectionFetchMode';
import EntityForm from '@/components/commons/EntityForm';
import { prepareAndExecuteGraphQLQuery } from '@/utils/graphql/GraphQLQueryGeneration';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';

export default {
	name: 'ProdOfferingUsagePriceView',
	components: {
		EntityDetailsViewHeader,
		PoUsagePriceItemListComponent,
		PoUsagePriceToPriceConditionListComponent,
		EntityViewLoader,
		EntityForm,
	},
	mixins: [EntitySelectionFetchMode, GlobalTabsMixin],
	props: {
		id: {
			type: String,
			required: true,
		},
		changeRequestId: {
			type: String,
		},
	},
	data() {
		return {
			panels: [0, 1, 2],
			showGraph: true,
			poUsagePrice: null,
			selectionFetchMode: null,
			selectionFetchModeId: null,
			//available values
			availablePricePolicyConditions: [],
			availableEventTypes: [],
			availableRatingPlans: [],
			//graphQL
			billingSpecification: null,
			productOfferingTemplate: null,
			graphQlQueryOptions: ConfigurationFactory.get('listPoUsagePriceConfiguration', 'ui')['query'],
			formLoading: true,
		};
	},
	watch: {
		id(newVal, oldVal) {
			this.fetch();
		},
		changeRequestId(newVal, oldVal) {
			this.fetch();
		},
	},

	mounted() {
		this.fetch();
	},
	activated() {
		this.$store.dispatch('catalog/setContextEntity', {
			id: this.id,
			value: this.poUsagePrice,
		});
	},
	methods: {
		fetch() {
			let promise = RepositoryFactory.get('repoProductOfferingUsagePrice').getWithOpts({
				id: this.id,
				changeRequestId: this.changeRequestId,
			});

			promise
				.then((response) => {
					this.poUsagePrice = response.data[0];

					let fetchMode = this.calculateSelectionFetchMode(response.data[0]);
					if (fetchMode) {
						this.selectionFetchMode = fetchMode.selectionFetchMode;
						this.selectionFetchModeId = fetchMode.selectionFetchModeId;
					}

					this.$store.dispatch('catalog/setContextEntity', {
						id: this.id,
						value: response.data[0],
					});
					this.fetchAvailableValues();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		fetchAvailableValues() {
			this.formLoading = true;
			prepareAndExecuteGraphQLQuery(
				this.graphQlQueryOptions,
				'temporal',
				null,
				this.selectionFetchMode,
				this.selectionFetchModeId,
				true,
				this.poUsagePrice.productOfferingId
			)
				.then((response) => {
					this.formCollection = response.data[0];
					this.calculateValues();
					this.formLoading = false;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
					this.formLoading = false;
				});
		},
		calculateValues() {
			if (this.formCollection) {
				this.productOfferingTemplate = this.formCollection.productOfferingTemplate[0];
				if (
					this.productOfferingTemplate.prodOfferingPricePolicyCondition &&
					this.productOfferingTemplate.prodOfferingPricePolicyCondition.length > 0
				) {
					this.availablePricePolicyConditions =
						this.productOfferingTemplate.prodOfferingPricePolicyCondition;
				}
				if (
					this.productOfferingTemplate.productOfferingTemplateToBillingSpecification[0]
						.billingSpecification[0]
				) {
					this.billingSpecification =
						this.productOfferingTemplate.productOfferingTemplateToBillingSpecification[0].billingSpecification[0];
					if (
						this.billingSpecification.ratingEventType &&
						this.billingSpecification.ratingEventType.length > 0
					) {
						this.availableEventTypes = this.billingSpecification.ratingEventType;
						this.availableEventTypes.forEach((eventType) => {
							if (
								eventType.ratingPlanType &&
								eventType.ratingPlanType.length > 0 &&
								eventType.ratingPlanType[0].ratingPlan
							) {
								let ratingPlans = eventType.ratingPlanType[0].ratingPlan;
								this.availableRatingPlans.push(...ratingPlans);
							}
						});
					}
				}
			}
		},
		entitySaved(entity) {
			if (entity) {
				this.handleEntityChangeForGlobalTabs(entity, this.changeRequestId);
				this.fetch();
			}
		},
	},
};
</script>

<style scoped></style>
