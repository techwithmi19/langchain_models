<template>
	<v-container v-if="productOffering" fluid>
		<v-row>
			<v-col class="d-flex flex-row align-center justify-space-between">
				<entity-details-view-header
					:entity="productOffering"
					:enable-tags="true"
					enable-history
					show-refresh-button
					@entityTagsUpdated="fetch"
					@refreshEntity="fetch"
				>
					<template v-if="computedRTCDUrl" v-slot:iconAppend>
						<v-tooltip bottom>
							<template v-slot:activator="{ on }">
								<v-btn color="primary" icon target="_blank" :href="computedRTCDUrl" v-on="on">
									<v-icon>
										{{ globalIcons.link.field }}
									</v-icon>
								</v-btn>
							</template>
							<span>{{ $t('app.hint.VIEW_RECOMMENDATION_CONFIGURATION') }}</span>
						</v-tooltip>
					</template>
				</entity-details-view-header>
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<div class="d-flex flex-row align-center">
					<entity-tabs-menu v-model="tab" :tabs="computedTabs" />
					<div v-if="computedMaxWidth === 95">
						<v-menu>
							<template v-slot:activator="{ on }">
								<v-btn icon v-on="on">
									<v-icon>{{ globalIcons.actions.moreHorizontal }}</v-icon>
								</v-btn>
							</template>
							<v-list>
								<v-list-item
									v-for="tabItem of computedTabs"
									:key="tabItem.id"
									@click="switchTab(tabItem)"
								>
									{{ `${tabItem.text} ${tabItem.advanced ? ' (Advanced)' : ''}` }}
								</v-list-item>
							</v-list>
						</v-menu>
					</div>
				</div>

				<v-tabs-items v-model="tab">
					<v-tab-item v-if="checkTabShow('details')">
						<v-expansion-panels v-model="panels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.DETAILS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										details-fields-name="formProductOffering"
										entity-repository-name="repoProductOffering"
										:input-entity="productOffering"
										permission-type="ProductOffering"
										@entitySaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.entity.PRODUCT_OFFERING_TEMPLATE') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										v-if="productOfferingTemplate"
										details-fields-name="formProductOfferingTemplate"
										entity-repository-name="repoProductOfferingTemplate"
										permission-type="ProductOfferingTemplate"
										:input-entity="productOfferingTemplate"
										action-override="view"
										disable-actions
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
							<v-expansion-panel v-if="getLocalizationState">
								<v-expansion-panel-header>
									<span>
										{{ $t('app.label.LOCALIZATION') }}
										<v-icon small>{{ globalIcons.actions.localize }}</v-icon>
									</span>
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-localization-form
										:input-entity="productOffering"
										entity-repository-name="repoProductOffering"
										@entityLocalizationSaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab-item v-if="checkTabShow('structure')">
						<product-offering-structure-component
							v-if="productOffering"
							:product-offering="productOffering"
							:change-request-id="localChangeRequest"
							:selection-fetch-mode="selectionFetchMode"
							:selection-fetch-mode-id="selectionFetchModeId"
						/>
					</v-tab-item>

					<v-tab-item v-if="checkTabShow('pricePlans')">
						<price-plan-list-component :product-offering="productOffering" />
					</v-tab-item>

					<v-tab-item v-if="checkTabShow('prices')">
						<product-offering-price-list-component :product-offering="productOffering" />
					</v-tab-item>

					<v-tab-item v-if="checkTabShow('marketingEnrichment')">
						<marketing-enrichment-container-reference-component
							v-if="productOffering"
							:reference-id="id"
							:reference-change-request-id="localChangeRequest"
							reference-type="ProductOffering"
							:reference-name="productOffering.name"
							parent-reference-type="TangibleProduct"
							:parent-reference-id="productOffering.tangibleProductId"
							@me-entity-updated="entitySaved(null)"
						/>
					</v-tab-item>

					<v-tab-item v-if="checkTabShow('rating')">
						<rating-prices-list-component :product-offering="productOffering" />
					</v-tab-item>

					<v-tab-item v-if="checkTabShow('associations')">
						<association-reference-component
							:entity="productOffering"
							entity-type="ProductOffering"
						/>
					</v-tab-item>

					<v-tab-item v-if="checkTabShow('upDowngrades')">
						<product-offering-up-downgrades
							v-if="productOffering && productOffering.id"
							:product-offering="productOffering"
						/>
					</v-tab-item>

					<v-tab-item v-if="checkTabShow('promotions')">
						<product-offering-sub-entities-sub-promotion-list-component
							:product-offering="productOffering"
						/>
					</v-tab-item>

					<v-tab-item v-if="checkTabShow('techCategories')">
						<entity-list
							v-if="productOffering && productOffering.id"
							entity-form-config-name="formProductOfferingTechnicalCategoriesToProductOfferingsParent"
							entity-table-config-name="headersProductOfferingTechnicalCategoriesToProductOfferingsParent"
							entity-repository-name="repoProductOfferingTechnicalCategoryToProductOffering"
							entity-type="temporal"
							:parent-entity-id="productOffering.id"
							:parent-entity-change-request-id="productOffering.changeRequestId"
							parent-entity-id-key="productOfferingId"
							create-button-name="Add"
							create-dialog-title-localization-key="app.label.ADD"
							permission-type="ProductOfferingTechnicalCategoryToProductOffering"
							entity-type-name="ProductOfferingToTechnicalCategoryLink"
							item-no-edit
							disable-search
							allow-add-sub-entity-to-active-parent
							:enable-advanced-filters="true"
						/>
					</v-tab-item>

					<v-tab-item v-if="checkTabShow('extensions')">
						<entity-extensions-wrapper
							:input-entity="productOffering"
							input-entity-repo-name="repoProductOffering"
							reference-type="ProductOffering"
							@extendedParametersUpdated="entitySaved"
							@extendedParametersDeleted="entitySaved"
							@refresh="fetch"
						/>
					</v-tab-item>

					<v-tab-item v-if="checkTabShow('graph')">
						<product-offering-graph-component
							:product-offering="productOffering"
							:selection-fetch-mode="selectionFetchMode"
							:selection-fetch-mode-id="selectionFetchModeId"
							:context-key="productOfferingContextKey"
							@contextKeyCreated="findOrCreateContextKey"
						/>
					</v-tab-item>

					<v-tab-item v-if="checkTabShow('bundlingBehavior')">
						<entity-list
							v-if="productOffering && productOffering.id"
							entity-type="temporal"
							:parent-entity-id="productOffering.id"
							:parent-entity-change-request-id="productOffering.changeRequestId"
							parent-entity-id-key="productOfferingId"
							permission-type="ProductOfferingBundlingBehavior"
							entity-type-name="ProductOfferingBundlingBehavior"
							allow-add-sub-entity-to-active-parent
						/>
					</v-tab-item>

					<v-tab-item v-if="checkTabShow('barrings')">
						<v-expansion-panels v-model="barringPanels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.ALLOWED_BARRINGS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										ref="list"
										entity-type="temporal"
										:parent-entity-id="productOfferingTemplate.id"
										parent-entity-id-key="productOfferingTemplateId"
										:parent-entity-change-request-id="productOfferingTemplate.changeRequestId"
										permission-type="ProductOfferingTemplateAllowedBarring"
										create-button-name="Add"
										create-dialog-title-localization-key="app.label.ADD"
										fetch-references
										allow-add-sub-entity-to-active-parent
										:card-wrapper="false"
										:pre-filter-query="`productOfferingTemplateId==${productOfferingTemplate.id}`"
									>
									</entity-list>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.ALLOWED_BARRING_OVERRIDES') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										permission-type="ProductOfferingAllowedBarringOverride"
										entity-table-config-name="headersProductOfferingAllowedBarringOverride"
										entity-type="temporal"
										:default-values="{
											productOfferingId: productOffering.id,
										}"
										:card-wrapper="false"
										allow-add-sub-entity-to-active-parent
										create-button-name="Add"
										create-dialog-title-localization-key="app.label.ADD"
										:pre-filter-query="`productOfferingId==${productOffering.id}`"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab-item v-if="checkTabShow('productionTest')">
						<entity-production-test-view :entity="productOffering" />
					</v-tab-item>

					<v-tab-item v-if="checkTabShow('overrides')">
						<v-expansion-panels v-model="panelsOverrides" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.dynamic.types.short.ProductOfferingCharacteristicOverrides') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<product-offering-characteristic-override-list-component
										:product-offering="productOffering"
										@product-offering-configuration-changed="fetch"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel v-if="isTLO">
								<v-expansion-panel-header>
									{{ $t('app.label.RELATION_OVERRIDES_IN_CONTEXT_OF') }}
									{{ productOffering.name }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<product-offering-relation-override-list-component
										:product-offering="productOffering"
										@product-offering-configuration-changed="fetch"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.DIRECT_RELATION_OVERRIDES_IN_ANY_CONTEXT') }}
									{{ productOffering.name }}{{ $t('app.label.RIGHT_PARENTHESES') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										v-if="productOffering && productOffering.id"
										entity-name="Product Offering Parent Relation Override"
										entity-short-name="Product Offering Parent Relation Override"
										entity-type="temporal"
										fetch-references
										permission-type="ProdOfferingRelationOverride"
										:parent-entity-id="productOffering.id"
										:parent-entity-change-request-id="productOffering.changeRequestId"
										parent-entity-id-key="parentProductOfferingId"
										:show-title="false"
										hide-creation-button
										:card-wrapper="false"
										table-no-padding
										allow-add-sub-entity-to-active-parent
										:enable-draft-tabs="false"
										:enable-advanced-filters="false"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel>
								<v-expansion-panel-header>{{
									$t('app.label.PRODUCT_OFFERING_H_CATEGORY_OVERRIDES')
								}}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										v-if="productOfferingContextKey"
										permission-type="ProductOfferingHierarchicalCategoryOverride"
										entity-table-config-name="headersProductOfferingHierarchicalCategoryOverrideUnderOffering"
										entity-type="temporal"
										:default-values="{
											overrideContextKeyId: productOfferingContextKey.id,
										}"
										:card-wrapper="false"
										allow-add-sub-entity-to-active-parent
										:pre-filter-query="computedHCategoryOverrideFilter"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>
				</v-tabs-items>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityForm from '../commons/EntityForm';
import EntityLocalizationForm from '../commons/EntityLocalizationForm';
import { EventBus } from '@/plugins/event-bus';
import ProductOfferingCharacteristicOverrideListComponent from './involvement-override/ProductOfferingCharacteristicOverrideListComponent';
import EntitySelectionFetchMode from '../../utils/mixins/EntitySelectionFetchMode';
import ProductOfferingRelationOverrideListComponent from './relation-override/ProductOfferingRelationOverrideListComponent';
import ProductOfferingGraphComponent from './ProductOfferingGraphComponent';
import EntityDetailsViewHeader from '../commons/EntityDetailsViewHeader';
import RatingPricesListComponent from '../rating/RatingPricesListComponent';
import ProductOfferingPriceListComponent from '@/components/product-offering-price/ProductOfferingPriceListComponent';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';
import ProductOfferingSubEntitiesSubPromotionListComponent from '@/components/product-offering/promotions/ProductOfferingSubEntitiesSubPromotionListComponent';
import MarketingEnrichmentContainerReferenceComponent from '@/components/marketing-catalog/MarketingEnrichmentContainerReferenceComponent';
import AssociationReferenceComponent from '@/components/marketing-catalog/associations/AssociationReferenceComponent';
import EntityTabsMenu from '@/components/commons/EntityTabsMenu';
import ViewTabBasicFiltering from '@/utils/mixins/ViewTabBasicFiltering';
import EntityList from '@/components/commons/EntityList';
import PricePlanListComponent from '@/components/product-offering-price/price-plans/PricePlanListComponent';
import EntityExtensionsWrapper from '@/components/commons/utils/EntityExtensionsWrapper';
import ProductOfferingStructureComponent from '@/components/product-offering/ProductOfferingStructureComponent';
import EntityProductionTestView from '@/components/versioning/entity-test/EntityProductionTestView';
import ProductOfferingUpDowngrades from '@/components/product-offering/ProductOfferingUpDowngrades';

export default {
	name: 'ProductOfferingViewComponent',
	components: {
		ProductOfferingStructureComponent,
		EntityExtensionsWrapper,
		PricePlanListComponent,
		EntityList,
		EntityTabsMenu,
		AssociationReferenceComponent,
		MarketingEnrichmentContainerReferenceComponent,
		EntityProductionTestView,
		ProductOfferingPriceListComponent,
		EntityDetailsViewHeader,
		EntityViewLoader,
		ProductOfferingGraphComponent,
		ProductOfferingCharacteristicOverrideListComponent,
		ProductOfferingRelationOverrideListComponent,
		RatingPricesListComponent,
		EntityLocalizationForm,
		EntityForm,
		ProductOfferingSubEntitiesSubPromotionListComponent,
		ProductOfferingUpDowngrades,
	},
	mixins: [EntitySelectionFetchMode, GlobalTabsMixin, ViewTabBasicFiltering],
	props: {
		id: {
			type: String,
			required: true,
		},
		changeRequestId: {
			type: String,
		},
		showGraph: {
			type: Boolean,
			default: true,
		},
	},
	data() {
		return {
			tab: 0,
			panels: [0],
			panelsOverrides: [0, 1, 2, 3],
			technicalPanels: [0, 1],
			barringPanels: [0, 1],
			productOffering: null,
			repositoryPO: RepositoryFactory.get('repoProductOffering'),
			tagsDialog: false,
			selectionFetchMode: null,
			selectionFetchModeId: null,
			productOfferingTemplate: null,
			productOfferingRelationOverrides: null,
			productOfferingContextKey: null,
			allProductOfferingContextKeys: [],
			localChangeRequest: this.changeRequestId,
		};
	},
	computed: {
		...mapGetters('config', {
			getDebugMode: 'getDebugMode',
			getAdvancedMode: 'getAdvancedMode',
			getBetaFunctionality: 'getBetaFunctionality',
		}),
		...mapGetters('config', {
			getLocalizationState: 'getLocalizationState',
		}),
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
		...mapGetters('applicationState', {
			getSubModule: 'getSubModule',
		}),
		...mapGetters('config', {
			getEnvironmentConfiguration: 'getEnvironmentConfiguration',
			getDefaultConfigurationValueByName: 'getDefaultConfigurationValueByName',
			getDefaultPricing: 'getDefaultPricing',
		}),
		computedRTCDUrl() {
			let env = this.getEnvironmentConfiguration?.filter((el) => {
				return el.type === 'rtcdEnvironment' && el.isActive;
			});
			if (!env[0]) return false;
			return env[0].publicGateway + env[0].runtimeCatalogEndpoint + this.id;
		},
		computedTabs() {
			return this.getTabsConfiguration('productOfferingView').filter((el) => {
				if (el['value'] === 'rating' && this.isProductWithSaleType) {
					return false;
				}

				if (el['value'] === 'graph' && !this.showGraph) {
					return false;
				}

				if (el['value'] === 'upDowngrades' && this.isTemplateNonUpDownGradable) {
					return false;
				}

				if (el['value'] === 'pricePlans') {
					return this.getDefaultPricing === 'pricePlans' || this.getDefaultPricing === 'both';
				}

				if (el['value'] === 'prices') {
					return this.getDefaultPricing === 'granular' || this.getDefaultPricing === 'both';
				}

				return true;
			});
		},
		showAdvancedTabs() {
			return this.getAdvancedMode || this.getDebugMode;
		},
		isTemplateNonUpDownGradable() {
			return (
				this.productOfferingTemplate && this.productOfferingTemplate['isPOIgnoreTemplateTransition']
			);
		},
		isTLO() {
			return this.productOfferingTemplate && this.productOfferingTemplate['isSaleableStandAlone'];
		},
		isProductWithSaleType() {
			return this.productOfferingTemplate && this.productOfferingTemplate['isProductWithSaleType'];
		},
		computedMaxWidth() {
			if (this.computedTabs.length <= 5) {
				return 100;
			} else {
				return 95;
			}
		},
		computedHCategoryOverrideFilter() {
			if (this.allProductOfferingContextKeys.length > 0) {
				let filter = 'overrideContextKeyId=in=(';
				filter += this.allProductOfferingContextKeys.flatMap((el) => el.id).join(',') + ')';
				return filter;
			} else return '';
		},
	},
	watch: {
		id(newVal, oldVal) {
			this.fetch();
		},
		changeRequestId(newVal, oldVal) {
			this.localChangeRequest = this.changeRequestId;
			this.fetch();
		},
	},
	created() {},
	mounted() {
		this.fetch();
	},
	activated() {
		this.$store.dispatch('catalog/setContextEntity', {
			id: this.id,
			value: this.productOffering,
		});
	},
	methods: {
		checkTabShow(tabValue) {
			return (
				this.computedTabs.find((el) => {
					return el.value === tabValue;
				}) ?? false
			);
		},
		switchTab(tabItem) {
			let itemIdx = this.computedTabs.findIndex((el) => el.value === tabItem.value);
			this.tab = itemIdx;
		},
		entitySaved(entity) {
			if (entity) {
				this.handleEntityChangeForGlobalTabs(entity, this.localChangeRequest);
				this.fetch();
			}
		},
		fetch() {
			RepositoryFactory.get('repoProductOffering')
				.getWithOpts({
					id: this.id,
					changeRequestId: this.changeRequestId,
					merged: true,
					master: true,
					// Todo: We need to make a decision on how to go with this
				})
				.then((response) => {
					if (response.data && response.data.length > 1) {
						EventBus.$emit(
							'global-info',
							'More than one Product Offering was fetched - the first one is picked'
						);
					}
					this.productOffering = response.data.find((el) => {
						return !el.deletedTimestamp;
					});
					this.localChangeRequest = this.productOffering.changeRequestId;

					let fetchMode = this.calculateSelectionFetchMode(response.data[0]);
					if (fetchMode) {
						this.selectionFetchMode = fetchMode.selectionFetchMode;
						this.selectionFetchModeId = fetchMode.selectionFetchModeId;
					}

					this.$store.dispatch('catalog/setContextEntity', {
						id: this.id,
						value: response.data[0],
					});

					this.loadProductOfferingTemplate();
					this.loadRelationOverrides();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		loadProductOfferingTemplate() {
			if (!this.productOffering['productOfferingTemplate']) {
				RepositoryFactory.get('repoProductOfferingTemplate')
					.get(this.productOffering.templateId)
					.then((response) => {
						if (response && response.data && response.data.length > 0) {
							this.productOfferingTemplate = response.data[0];
							this.findOrCreateContextKey();
						}
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			} else {
				this.productOfferingTemplate = this.productOffering['productOfferingTemplate'];
				this.findOrCreateContextKey();
			}
		},
		loadRelationOverrides() {
			RepositoryFactory.get('repoProdOfferingRelationOverride')
				.getMergedByCRId({
					changeRequestId: this.localChangeRequest,
					parentId: this.id,
				})
				.then((responseRelationOverrides) => {
					if (responseRelationOverrides && responseRelationOverrides.data) {
						this.productOfferingRelationOverrides = responseRelationOverrides.data;
					} else {
						this.productOfferingRelationOverrides = [];
					}
				});
		},
		findOrCreateContextKey() {
			if (this.productOfferingTemplate['isSaleableStandAlone']) {
				RepositoryFactory.get('repoProductOfferingContextKey')
					.getMergedByCRId({
						changeRequestId: this.localChangeRequest,
						parentId: this.id,
					})
					.then((responseContextKey) => {
						if (responseContextKey && responseContextKey.data) {
							if (responseContextKey.data.length > 0) {
								let tempContextKey = responseContextKey.data[0];
								if (tempContextKey) {
									this.productOfferingContextKey = tempContextKey;
									this.allProductOfferingContextKeys = responseContextKey.data;
								}
							}
						}
					})
					.catch((error) => {
						this.productOfferingContextKey = null;
						EventBus.$emit('global-error', error);
					});
			}
		},
	},
};
</script>

<style scoped></style>
