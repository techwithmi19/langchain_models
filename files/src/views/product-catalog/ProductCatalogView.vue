<template>
	<v-container v-if="productCatalog" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header
					:entity="productCatalog"
					enable-tags
					@entityTagsUpdated="fetch"
				/>
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs v-model="currentTab" show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>
					<v-tab v-if="!productCatalog.isForBundleOnly">{{ $t('app.tab.OFFERINGS') }}</v-tab>
					<v-tab v-if="productCatalog.isForBundleOnly">{{ $t('app.tab.BUNDLES') }}</v-tab>
					<v-tab v-if="!productCatalog.isForBundleOnly">{{ $t('app.tab.PROMOTIONS') }}</v-tab>
					<v-tab v-if="showGraph">{{ $t('app.label.GRAPH') }}</v-tab>
					<v-tab v-if="!productCatalog.isForBundleOnly">{{ $t('app.tab.RELATIONS') }}</v-tab>
					<v-tab>{{ $t('app.tab.CHARACTERISTICS') }}</v-tab>
					<v-tab v-if="getSubModule('marketing')">{{ $t('app.tab.MARKETING_ENRICHMENT') }}</v-tab>
					<v-tab>{{ $t('app.tab.CONSTRAINTS') }}</v-tab>
					<v-tab>{{ $t('app.label.EXTENSIONS') }}</v-tab>

					<v-tab-item>
						<v-expansion-panels v-model="panels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										details-fields-name="formProductCatalog"
										entity-repository-name="repoProductCatalog"
										:input-entity="productCatalog"
										permission-type="ProductCatalog"
										@entitySaved="entitySaved"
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
										:input-entity="productCatalog"
										entity-repository-name="repoProductCatalog"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab-item v-if="!productCatalog['isForBundleOnly']">
						<entity-list
							v-if="productCatalog && productCatalog.id"
							ref="offeringsList"
							:parent-entity-id="productCatalog.id"
							:parent-entity-change-request-id="productCatalog.changeRequestId"
							parent-entity-id-key="productCatalogId"
							entity-name="Product Offering Link"
							entity-short-name="Product Offering Link"
							create-button-name="Add"
							permission-type="ProdCatProdOffer"
							entity-repository-name="repoProductCatalogSubProdCatProdOffer"
							entity-form-config-name="formProdCatProdOffer"
							entity-list-config-name="listProdCatProdOffer"
							allow-add-sub-entity-to-active-parent
							:disable-router-link="true"
							entity-type="temporal"
							delegate-creation
							@initCreateEntityDelegate="initProductOfferingLinkAdding"
						/>

						<entity-dialog
							v-model="productOfferingLinkAddingDialog"
							:title="`${$t('app.label.ADD')} ${$t('app.label.PRODUCT_OFFERING_LINK')}`"
							@close="discardProductOfferingLinkAdding"
						>
							<template v-slot:default="{ requestClosureConfirmation }">
								<product-offering-link-bulk-adding
									v-if="productOfferingLinkAddingDialog"
									:parent-entity-id="productCatalog.id"
									:parent-entity-change-request-id="productCatalog.changeRequestId"
									entity-form-config-name="formProdCatProdOfferBulkAdding"
									entity-repository-name="repoProductCatalogSubProdCatProdOffer"
									permission-type="ProdCatProdOffer"
									entity-type="ProductOffering"
									parent-entity-id-key="productCatalogId"
									@closePOLinkBulkAddingDialog="discardProductOfferingLinkAdding"
									@updateReferences="fetchProductOfferings"
									@update="requestClosureConfirmation(true)"
								/>
							</template>
						</entity-dialog>
					</v-tab-item>

					<v-tab-item v-if="productCatalog['isForBundleOnly']">
						<entity-list
							v-if="productCatalog && productCatalog.id"
							ref="bundlesList"
							entity-name="Bundle Link"
							entity-short-name="Bundle Link"
							entity-type-name="Bundle Link"
							enable-entity-list
							disable-router-link
							permission-type="ProdCatBundledOffer"
							:parent-entity-id="productCatalog.id"
							:parent-entity-change-request-id="productCatalog.changeRequestId"
							entity-form-config-name="formProdCatBundledOffer"
							parent-entity-id-key="prodCatalogId"
							create-button-name="Add"
							allow-add-sub-entity-to-active-parent
							entity-type="temporal"
							delegate-creation
							@initCreateEntityDelegate="initProductOfferingLinkAdding"
						/>

						<entity-dialog
							v-model="productOfferingLinkAddingDialog"
							:title="`${$t('app.label.ADD')} ${$t('app.label.PRODUCT_CATALOG_TO_BUNDLE_LINK')}`"
							@close="discardProductOfferingLinkAdding"
						>
							<template v-slot:default="{ requestClosureConfirmation }">
								<product-offering-link-bulk-adding
									v-if="productOfferingLinkAddingDialog"
									:parent-entity-id="productCatalog.id"
									:parent-entity-change-request-id="productCatalog.changeRequestId"
									entity-form-config-name="formProdCatBundledOfferBulkAdding"
									entity-repository-name="repoProdCatBundledOffer"
									permission-type="ProdCatBundledOffer"
									entity-type="SoftBundledOffering"
									parent-entity-id-key="prodCatalogId"
									@closePOLinkBulkAddingDialog="discardProductOfferingLinkAdding"
									@updateReferences="fetchBundles"
									@update="requestClosureConfirmation(true)"
								/>
							</template>
						</entity-dialog>
					</v-tab-item>

					<v-tab-item v-if="!productCatalog['isForBundleOnly']">
						<v-expansion-panels v-model="promotionPanels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.entity.TARGETED_PROMOTIONS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										entity-form-config-name="formPromotion"
										entity-table-config-name="headersPromotion"
										entity-repository-name="repoPcTargetPromotions"
										permission-type="Promotion"
										entity-name="Related Promotion"
										:parent-entity-id="productCatalog.id"
										:parent-entity-change-request-id="productCatalog.changeRequestId"
										entity-type="temporal"
										entity-short-name="Promotion"
										item-no-delete
										item-no-edit
										hide-creation-button
										:auto-inject-actions="false"
										:card-wrapper="false"
										allow-add-sub-entity-to-active-parent
										:enable-advanced-filters="false"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.entity.FILTERED_PROMOTIONS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										entity-form-config-name="formPromotion"
										entity-table-config-name="headersPromotion"
										entity-repository-name="repoPcAllPromotions"
										permission-type="Promotion"
										entity-name="Related Promotion"
										:parent-entity-id="productCatalog.id"
										:parent-entity-change-request-id="productCatalog.changeRequestId"
										entity-type="temporal"
										entity-short-name="Promotion"
										item-no-delete
										item-no-edit
										hide-creation-button
										:auto-inject-actions="false"
										:card-wrapper="false"
										allow-add-sub-entity-to-active-parent
										:enable-advanced-filters="false"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab-item v-if="showGraph">
						<entity-structure-view-graph
							v-if="productCatalog"
							:entity-id="productCatalog.id"
							:entity-repository="repositoryPC"
							graph-type-fetch-strategy="productCatalog"
							:selection-fetch-mode="selectionFetchMode"
							:selection-fetch-mode-id="selectionFetchModeId"
							@graphItemSelected="graphItemSelected"
						/>
					</v-tab-item>

					<v-tab-item v-if="!productCatalog['isForBundleOnly']">
						<v-expansion-panels v-model="relationPanels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.CHILD_RELATIONS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										v-if="productCatalog && productCatalog.id"
										:parent-entity-id="productCatalog.id"
										:parent-entity-change-request-id="productCatalog.changeRequestId"
										parent-entity-id-key="parentProdCatalogId"
										entity-name="Child Product Catalog"
										entity-short-name="Child Product Catalog"
										create-button-name="Add"
										create-dialog-title-localization-key="app.label.ADD"
										:disable-router-link="true"
										:card-wrapper="false"
										permission-type="ProductCatalogRelation"
										allow-add-sub-entity-to-active-parent
										entity-type="temporal"
										:enable-advanced-filters="false"
										:pre-filter-query="`parentProdCatalogId==${productCatalog.id}`"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.PARENT_RELATIONS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										ref="listParent"
										entity-name="Parent Product Catalog"
										entity-short-name="Parent Product Catalog"
										entity-type="temporal"
										permission-type="ProductCatalogRelation"
										:parent-entity-id="productCatalog.id"
										:parent-entity-change-request-id="productCatalog.changeRequestId"
										entity-table-config-name="headersProductCatalogParentRelation"
										parent-entity-id-key="parentProdCatalogId"
										create-button-name="Add"
										:card-wrapper="false"
										create-dialog-title-localization-key="app.label.ADD"
										:disable-router-link="true"
										:allow-add-sub-entity-to-active-parent="true"
										hide-creation-button
										:auto-inject-actions="false"
										:pre-filter-query="`childProdCatalogId==${productCatalog.id}`"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab-item>
						<entity-list
							v-if="productCatalog && productCatalog.id"
							entity-name="Characteristic Involvement"
							entity-short-name="Characteristic Involvement"
							permission-type="ProductCatalogCharacteristicInvolvement"
							entity-repository-name="repoProductCatalogSubCharacteristicInvolvement"
							:parent-entity-id="productCatalog.id"
							:parent-entity-change-request-id="productCatalog.changeRequestId"
							parent-entity-id-key="productCatalogId"
							create-button-name="Add"
							create-dialog-title-localization-key="app.label.ADD"
							allow-add-sub-entity-to-active-parent
							:disable-router-link="true"
							entity-type="temporal"
						/>
					</v-tab-item>

					<v-tab-item v-if="getSubModule('marketing')">
						<marketing-enrichment-container-reference-component
							v-if="productCatalog"
							:reference-id="id"
							:reference-change-request-id="changeRequestId"
							reference-type="ProductCatalog"
							:reference-name="productCatalog.name"
						/>
					</v-tab-item>

					<v-tab-item>
						<entity-list
							v-if="productCatalog && productCatalog.id"
							:parent-entity-id="productCatalog.id"
							:parent-entity-change-request-id="productCatalog.changeRequestId"
							parent-entity-id-key="productCatalogId"
							entity-name="Constraint"
							entity-short-name="Constraint"
							create-button-name="Add"
							create-dialog-title-localization-key="app.label.ADD"
							:disable-router-link="true"
							permission-type="ProductCatalogConstraint"
							allow-add-sub-entity-to-active-parent
							entity-type="immutable"
							:enable-advanced-filters="false"
						/>
					</v-tab-item>

					<v-tab-item>
						<entity-extensions-wrapper
							v-if="productCatalog"
							:input-entity="productCatalog"
							input-entity-repo-name="repoProductCatalog"
							reference-type="ProductCatalog"
							@extendedParametersUpdated="entitySaved"
							@extendedParametersDeleted="entitySaved"
							@refresh="fetch"
						/>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>

		<navigation-confirmation
			v-model="navigateToDialog"
			:entity="navigateToData"
			:entity-type-name="navigateToType"
			@navigation-canceled="navigateToDialog = false"
			@navigation-done="navigateToDialog = false"
		/>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntityForm from '@/components/commons/EntityForm';
import { EventBus } from '@/plugins/event-bus';
import EntitySelectionFetchMode from '../../utils/mixins/EntitySelectionFetchMode';
import EntityStructureViewGraph from '@/components/graph/EntityStructureViewGraph';
import NavigationConfirmation from '@/components/commons/utils/NavigationConfirmation';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EntityList from '@/components/commons/EntityList';
import EntityLocalizationForm from '@/components/commons/EntityLocalizationForm';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';
import MarketingEnrichmentContainerReferenceComponent from '@/components/marketing-catalog/MarketingEnrichmentContainerReferenceComponent';
import EntityExtensionsWrapper from '@/components/commons/utils/EntityExtensionsWrapper';
import EntityDialog from '@/components/commons/EntityDialog';
import ProductOfferingLinkBulkAdding from '@/components/product-offering/ProductOfferingLinkBulkAdding';

export default {
	name: 'ProductCatalogView',
	components: {
		EntityExtensionsWrapper,
		EntityList,
		NavigationConfirmation,
		EntityViewLoader,
		EntityStructureViewGraph,
		EntityDetailsViewHeader,
		EntityForm,
		EntityLocalizationForm,
		EntityDialog,
		MarketingEnrichmentContainerReferenceComponent,
		ProductOfferingLinkBulkAdding,
	},
	mixins: [EntitySelectionFetchMode, GlobalTabsMixin],
	props: {
		id: {
			type: String,
		},
		changeRequestId: {
			type: String,
		},
	},
	data() {
		return {
			panels: [0],
			showGraph: true,
			productCatalog: null,
			promotionPanels: [0, 1],
			relationPanels: [0, 1],
			repositoryPC: RepositoryFactory.get('repoProductCatalog'),
			selectionFetchMode: null,
			selectionFetchModeId: null,
			currentTab: 0,
			navigateToData: null,
			navigateToType: null,
			navigateToDialog: false,
			productOfferingLinkAddingDialog: false,
		};
	},
	computed: {
		...mapGetters('config', {
			getLocalizationState: 'getLocalizationState',
		}),
		...mapGetters('applicationState', {
			getSubModule: 'getSubModule',
		}),
	},
	watch: {
		id: {
			handler() {
				this.fetch();
				this.currentTab = 0;
			},
		},
	},
	mounted() {
		this.fetch();
	},
	activated() {
		this.$store.dispatch('catalog/setContextEntity', {
			id: this.id,
			value: this.productCatalog,
		});
	},
	methods: {
		fetch() {
			let promise = this.repositoryPC.get(this.id, this.changeRequestId);
			promise
				.then((response) => {
					this.productCatalog = response.data[0];

					let fetchMode = this.calculateSelectionFetchMode(response.data[0]);
					if (fetchMode) {
						this.selectionFetchMode = fetchMode.selectionFetchMode;
						this.selectionFetchModeId = fetchMode.selectionFetchModeId;
					}

					this.$store.dispatch('catalog/setContextEntity', {
						id: this.id,
						value: response.data[0],
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		entitySaved(entity) {
			if (entity) {
				this.handleEntityChangeForGlobalTabs(entity, this.changeRequestId);
				this.fetch();
			}
		},
		initProductOfferingLinkAdding() {
			this.productOfferingLinkAddingDialog = true;
		},
		discardProductOfferingLinkAdding() {
			this.productOfferingLinkAddingDialog = false;
		},
		fetchProductOfferings() {
			this.$refs?.offeringsList?.fetch();
		},
		fetchBundles() {
			this.$refs?.bundlesList?.fetch();
		},
		graphItemSelected(item) {
			if (item.type === 'node') {
				if (item.data.id === this.productCatalog.id) {
					return;
				}
				if (item.data.type === 'ProductOffering') {
					this.navigateToData = item.data;
					this.navigateToType = 'Product Offering';
					this.navigateToDialog = true;
				} else if (item.data.type === 'ProductCatalog') {
					this.navigateToData = item.data;
					this.navigateToType = 'Product Catalog';
					this.navigateToDialog = true;
				} else if (item.data.type === 'ProductOfferingHierarchicalCategory') {
					this.navigateToData = item.data;
					this.navigateToType = 'Category';
					this.navigateToDialog = true;
				} else if (item.data.type === 'ProductOfferingTemplate') {
					this.navigateToData = item.data;
					this.navigateToType = 'Template';
					this.navigateToDialog = true;
				}
			}
		},
	},
};
</script>

<style scoped></style>
