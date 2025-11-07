<template>
	<entity-list
		ref="list"
		entity-name="Rating Plan Mapping"
		entity-short-name="Rating Plan Mapping"
		entity-repository-name="repoProductOfferingUsagePrice"
		entity-table-config-name="headersProductOfferingUsagePrice"
		entity-form-config-name="formProductOfferingUsagePrice"
		entity-list-config-name="listPoUsagePrice"
		permission-type="ProductOfferingUsagePrice"
		:parent-entity-id="productOffering.id"
		parent-entity-id-key="productOfferingId"
		:parent-entity-change-request-id="productOffering.changeRequestId"
		entity-type="temporal"
		allow-add-sub-entity-to-active-parent
		custom-creation-button
	>
		<template v-slot:entityCreationButton="{ buttonDisabled, allowed }">
			<v-btn color="primary" :disabled="buttonDisabled || !allowed" @click="initCreate">
				{{ $t('app.label.ADD') + ' ' + $t('app.label.RATING_PLAN_MAPPING') }}
			</v-btn>
		</template>

		<template v-slot:entityListAppend>
			<entity-dialog
				v-model="dialog"
				:width="800"
				:title="$t('app.label.ADD') + ' ' + $t('app.label.RATING_PLAN_MAPPING')"
				@close="actionCancel"
			>
				<div v-if="tempEntity">
					<entity-form
						ref="usageForm"
						:default-values="tempEntity"
						:default-values-locked="false"
						details-fields-name="formProductOfferingUsagePrice"
						action-override="create"
						@entityCreationDelegate="actionCreate"
						@actionDiscardCreateEditEntity="actionCancel"
					>
						<template v-slot:pre-controls="{}">
							<v-row class="pa-0">
								<v-col>
									<entity-reference-field-autocomplete
										v-model="selectedPricePolicyConditions"
										:label="`${$t('app.label.PRICE_POLICY_CONDITIONS')}`"
										:items="availablePricePolicyConditions"
										item-value="id"
										item-text="name"
										multiple
										return-object
										clearable
										hide-details
										rounded
										filled
										dense
									/>
								</v-col>
							</v-row>
							<v-row class="pa-0">
								<v-container fluid>
									<v-row class="pl-3 pr-3">
										<v-col>
											<div>{{ $t('app.label.EVENT_TYPE_TO_RATING_PLAN_MAPPING') }}</div>
										</v-col>
									</v-row>
									<v-row v-if="productOfferingTemplate && !billingSpecification" class="pl-3 pr-3">
										<v-col>
											<label>
												{{
													`${$t('app.label.BILLING_SPEC_IS_NOT_ASSIGNED')}: ${
														productOfferingTemplate.name
													}`
												}}
											</label>
										</v-col>
									</v-row>
									<v-row
										v-if="
											billingSpecification &&
											availableEventTypes &&
											availableEventTypes.length === 0
										"
										class="pl-3 pr-3"
									>
										<v-col>
											<label>
												{{
													`${$t('app.label.NO_EVENT_TYPES_ASSIGNED')}: ${billingSpecification.name}`
												}}
											</label>
										</v-col>
									</v-row>
									<v-col v-if="availableEventTypes && availableEventTypes.length > 0">
										<div v-for="(eventType, index) in availableEventTypes" :key="eventType.id">
											<v-row>
												<v-col cols="4" class="d-flex flex-row align-center">
													<v-text-field
														v-model="eventType.name"
														disabled
														:label="$t('app.label.EVENT_TYPE')"
														rounded
														filled
														dense
													/>
												</v-col>
												<v-col>
													<entity-reference-field-autocomplete
														v-model="selectedRatingPlans[index]"
														:label="$t('app.label.RATING_PLAN')"
														:items="availableRatingPlans"
														item-value="id"
														item-text="name"
														return-object
														clearable
														hide-details
														rounded
														filled
														dense
													/>
												</v-col>
											</v-row>
										</div>
									</v-col>
								</v-container>
							</v-row>
						</template>
					</entity-form>
				</div>
			</entity-dialog>
		</template>
	</entity-list>
</template>

<script>
import { mapState, mapGetters } from 'vuex';
import EntityList from '../commons/EntityList';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { prepareAndExecuteGraphQLQuery } from '@/utils/graphql/GraphQLQueryGeneration';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import StoreReferenceList from '@/utils/mixins/StoreReferenceList';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import EntityForm from '@/components/commons/EntityForm';

export default {
	name: 'RatingPricesListComponent',
	components: {
		EntityForm,
		EntityDialog,
		EntityList,
		EntityReferenceFieldAutocomplete,
	},
	mixins: [StoreReferenceList],
	props: {
		productOffering: {
			type: Object,
			required: true,
		},
	},
	data() {
		return {
			//available values
			availablePricePolicyConditions: [],
			availableEventTypes: [],
			availableRatingPlans: [],
			//selected values
			selectedPricePolicyConditions: [],
			selectedPriceSpecification: [],
			selectedPriceList: null,
			selectedPriceEligibilityCondition: null,
			selectedIsBasePrice: false,
			selectedIsDefaultPrice: false,
			selectedRatingPlans: [],
			popObject: {
				availableTo: null,
				availableFrom: null,
			},
			//form
			dialog: false,
			tempEntity: null,
			billingSpecification: null,
			productOfferingTemplate: null,
			//graphQL
			graphQlQueryOptions: ConfigurationFactory.get('listPoUsagePriceConfiguration', 'ui')['query'],
			formCollection: [],
			formLoading: false,
		};
	},
	computed: {
		...mapState('catalog', ['fetchMode', 'fetchModeId']),
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
	},
	methods: {
		fetchAvailableValues() {
			this.formLoading = true;
			prepareAndExecuteGraphQLQuery(
				this.graphQlQueryOptions,
				'temporal',
				null,
				this.fetchMode,
				this.fetchModeId,
				true,
				this.productOffering.id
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
			if (this.formCollection?.productOfferingTemplate) {
				this.productOfferingTemplate = this.formCollection.productOfferingTemplate[0];
				if (
					this.productOfferingTemplate.prodOfferingPricePolicyCondition &&
					this.productOfferingTemplate.prodOfferingPricePolicyCondition.length > 0
				) {
					this.availablePricePolicyConditions =
						this.productOfferingTemplate.prodOfferingPricePolicyCondition;
				}
				if (
					this.productOfferingTemplate?.productOfferingTemplateToBillingSpecification[0]
						?.billingSpecification[0]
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
		actionCreate(entity) {
			if (this.selectedRatingPlans.length === 0) {
				EventBus.$emit('global-error', 'At least One Rating Plan should be Mapped');
				return;
			}
			RepositoryFactory.get('repoProductOfferingUsagePrice')
				.create(entity)
				.then((poUsagePriceResponse) => {
					let createdPoUsagePriceId = poUsagePriceResponse.data.id;

					let promises = [];

					this.selectedRatingPlans.forEach((ratingPlan, index) => {
						if (ratingPlan) {
							promises.push(
								RepositoryFactory.get('repoProductOfferingUsagePriceItem')
									.create(
										{
											externalRatingPlanId: ratingPlan.id,
											externalRatingEventTypeId: this.availableEventTypes[index].id,
										},
										createdPoUsagePriceId
									)
									.then((poUsagePriceItemResponse) => {
										let poUsagePriceItemId = poUsagePriceItemResponse.data.id;
									})
									.catch((errorPoUsagePriceItem) => {
										EventBus.$emit('global-error', errorPoUsagePriceItem);
									})
							);
						}
					});

					this.selectedPricePolicyConditions.forEach((poUsagePriceToPriceCondition) => {
						promises.push(
							RepositoryFactory.get('repoProductOfferingUsagePriceToPolicyCondition')
								.create(
									{
										prodOfferingPriceConditionId: poUsagePriceToPriceCondition.id,
									},
									createdPoUsagePriceId
								)
								.then((poUsagePriceToPriceConditionResponse) => {
									let poUsagePriceToPriceConditionId = poUsagePriceToPriceConditionResponse.data.id;
								})
								.catch((errorPoUsagePriceToPriceCondition) => {
									EventBus.$emit('global-error', errorPoUsagePriceToPriceCondition);
								})
						);
					});
					Promise.all(promises)
						.then((_) => {
							this.dialog = false;
							this.$refs.list.fetch();
							this.$emit('entityCreated');
						})
						.catch((errorPoUsagePrice) => {
							EventBus.$emit('global-error', errorPoUsagePrice);
						});
				})
				.catch((errorPoUsagePrice) => {
					EventBus.$emit('global-error', errorPoUsagePrice);
				});
		},
		initCreate() {
			this.fetchAvailableValues();
			this.clearTempVar();
			if (this.productOffering) {
				this.tempEntity = null;
				this.tempEntity = Object.assign({}, this.popObject, {
					name: `[RPM] ${this.productOffering.name}`,
					productOfferingId: this.productOffering.id,
				});
				this.dialog = true;
			} else {
				EventBus.$emit('global-error', 'Product Offering is not selected');
			}
		},
		clearTempVar() {
			this.selectedPriceSpecification = null;
			this.selectedPriceEligibilityCondition = null;
			this.selectedPriceList = null;
			this.selectedIsBasePrice = false;
			this.selectedIsDefaultPrice = false;
			this.selectedPricePolicyConditions = [];
			this.selectedRatingPlans = [];
		},
		actionCancel() {
			this.tempEntity = null;
			this.dialog = false;
			this.availableEventTypes = [];
		},
	},
};
</script>

<style scoped></style>
