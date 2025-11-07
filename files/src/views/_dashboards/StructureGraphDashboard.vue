<template>
	<v-container fluid>
		<v-row>
			<v-col class="d-flex flex-row align-content-center">
				<dashboard-view-header :guide-page="'0__Overview/overview'" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-card style="margin-bottom: 1px" elevation="1" class="pa-3">
					<v-row justify="end">
						<v-col align-self="center" lg="4" xl="4" md="6" sm="12">
							<v-autocomplete
								v-model="selectedEntityType"
								:items="entityType"
								item-text="text"
								item-value="value"
								:label="$t('app.label.TYPE')"
								:placeholder="$t('app.label.TYPE')"
								class="mr-2"
								hide-details
								clearable
								filled
								rounded
							/>
						</v-col>
						<v-col align-self="center" lg="4" xl="4" md="6" sm="12">
							<v-autocomplete
								v-model="selectedEntity"
								:items="entityList"
								item-text="name"
								item-value="id"
								:label="entityLabel"
								:placeholder="entityLabel"
								:disabled="!selectedEntityType"
								hide-details
								clearable
								return-object
								filled
								rounded
								@change="resetGraphSelection()"
							/>
						</v-col>
					</v-row>
				</v-card>
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<entity-structure-view-graph
					v-if="selectedEntity"
					:entity-id="selectedEntity.id"
					:entity-change-request-id="selectedEntity.changeRequestId"
					:graph-type-fetch-strategy="selectedEntityType"
					:selection-fetch-mode="computedSelectionFetchMode.selectionFetchMode"
					:selection-fetch-mode-id="computedSelectionFetchMode.selectionFetchModeId"
					:loading="loading"
					:show-graph="showGraph"
					@graphItemSelected="graphItemSelected"
				>
					<template v-slot:graphBottomPlaceholder>
						<v-card elevation="0" class="text-center py-3" @click="showGraph = true">
							{{ $t('app.label.SHOW_GRAPH') }}
						</v-card>
					</template>
					<template v-if="graphSelectedEntityId && showGraph" v-slot:graphBottom>
						<v-card elevation="0" class="text-center py-3" @click="showGraph = false">
							{{ $t('app.label.HIDE_GRAPH') }}
						</v-card>
					</template>
				</entity-structure-view-graph>
				<div v-else class="pa-10 display-1 niagara--text text-center">
					{{ $t('app.label.SELECT_ENTITY_TYPE') }}
				</div>
			</v-col>
		</v-row>
		<v-row>
			<v-col class="px-0 mx-0">
				<template
					v-if="
						graphSelectedEntityId &&
						graphSelectedEntityType &&
						graphSelectedEntityType === 'ProductOffering'
					"
				>
					<product-offering-view-component
						:id="graphSelectedEntityId"
						:change-request-id="graphSelectedEntityChangeRequestId"
						:show-graph="false"
					/>
				</template>

				<template
					v-if="
						graphSelectedEntityId &&
						graphSelectedEntityType &&
						graphSelectedEntityType === 'ProductOfferingTemplate'
					"
				>
					<product-offering-template-view-component
						:id="graphSelectedEntityId"
						:change-request-id="graphSelectedEntityChangeRequestId"
						:show-graph="false"
					/>
				</template>

				<template
					v-if="
						graphSelectedEntityId &&
						graphSelectedEntityType &&
						graphSelectedEntityType === 'ProductCatalog'
					"
				>
					<product-catalog-view :id="graphSelectedEntityId" />
				</template>

				<template
					v-if="
						graphSelectedEntityId &&
						graphSelectedEntityType &&
						graphSelectedEntityType === 'ProductOfferingHierarchicalCategory'
					"
				>
					<product-offering-hierarchical-category-view :id="graphSelectedEntityId" />
				</template>

				<template
					v-if="
						graphSelectedEntityId &&
						graphSelectedEntityType &&
						graphSelectedEntityType === 'ProductOfferingTechnicalCategory'
					"
				>
					<product-offering-technical-category-view-component
						:id="graphSelectedEntityId"
						:change-request-id="graphSelectedEntityChangeRequestId"
						:show-graph="false"
					/>
				</template>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import EntityStructureViewGraph from '../../components/graph/EntityStructureViewGraph';
import { mapGetters, mapState } from 'vuex';
import ProductOfferingViewComponent from '../../components/product-offering/ProductOfferingViewComponent';
import ProductOfferingTemplateViewComponent from '../../components/product-offering-template/ProductOfferingTemplateViewComponent';
import { EventBus } from '../../plugins/event-bus';
import EntitySelectionFetchMode from '../../utils/mixins/EntitySelectionFetchMode';
import ProductCatalogView from '../product-catalog/ProductCatalogView';
import ProductOfferingHierarchicalCategoryView from '../template/product-offering-hierarchical-category/ProductOfferingHierarchicalCategoryView';
import { globalFetchMixin } from '../../utils/repository/GlobalFetchFactory';
import ProductOfferingTechnicalCategoryViewComponent from '@/components/product-offering-technical-categories/components/ProductOfferingTechnicalCategoryViewComponent';
import DashboardViewHeader from '@/components/commons/utils/DashboardViewHeader';

export default {
	name: 'StructureGraphDashboard',
	components: {
		DashboardViewHeader,
		ProductOfferingTechnicalCategoryViewComponent,
		ProductOfferingHierarchicalCategoryView,
		ProductCatalogView,
		ProductOfferingTemplateViewComponent,
		ProductOfferingViewComponent,
		EntityStructureViewGraph,
	},
	mixins: [EntitySelectionFetchMode, globalFetchMixin],
	data() {
		return {
			entityType: [
				{
					value: 'productOffering',
					text: this.$t('app.entity.OFFERING'),
				},
				{
					value: 'productOfferingTemplate',
					text: this.$t('app.entity.OFFERING_TEMPLATE'),
				},
				{
					value: 'productOfferingHierarchicalCategory',
					text: this.$t('app.dynamic.types.short.ProductOfferingHierarchicalCategory'),
				},
				{
					value: 'productCatalog',
					text: this.$t('app.entity.PRODUCT_CATALOG'),
				},
				{
					value: 'productOfferingTechnicalCategory',
					text: this.$t('app.entity.TECHNICAL_CATEGORY'),
				},
			],
			selectedEntityType: null,
			selectedEntity: null,
			graphSelectedEntityId: null,
			graphSelectedEntityChangeRequestId: null,
			graphSelectedEntityType: null,
			productOfferings: [],
			productCatalogs: [],
			productOfferingTemplates: [],
			technicalCategories: [],
			hCategories: [],
			subscription: null,
			loading: false,
			showGraph: true,
		};
	},
	computed: {
		...mapState('catalog', ['references']),
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		entityLabel() {
			if (this.selectedEntityType === 'productOffering') {
				return this.$t('app.entity.OFFERING');
			} else if (this.selectedEntityType === 'productOfferingTemplate') {
				return this.$t('app.entity.OFFERING_TEMPLATE');
			} else if (this.selectedEntityType === 'productCatalog') {
				return this.$t('app.entity.PRODUCT_CATALOG');
			} else if (this.selectedEntityType === 'productOfferingTechnicalCategory') {
				return this.$t('app.entity.TECHNICAL_CATEGORY');
			} else if (this.selectedEntityType === 'productOfferingHierarchicalCategory') {
				return this.$t('app.dynamic.types.short.ProductOfferingHierarchicalCategory');
			} else {
				return this.$t('app.label.SELECT_TYPE');
			}
		},
		entityList() {
			if (this.selectedEntityType === 'productOffering') {
				return this.productOfferings;
			} else if (this.selectedEntityType === 'productOfferingTemplate') {
				return this.productOfferingTemplates;
			} else if (this.selectedEntityType === 'productCatalog') {
				return this.productCatalogs;
			} else if (this.selectedEntityType === 'productOfferingTechnicalCategory') {
				return this.technicalCategories;
			} else if (this.selectedEntityType === 'productOfferingHierarchicalCategory') {
				return this.hCategories;
			} else {
				return [];
			}
		},
		computedSelectionFetchMode() {
			let fetchMode = this.calculateSelectionFetchMode(this.selectedEntity);
			return fetchMode;
		},
	},
	watch: {
		selectedEntityType() {
			this.changeSelectedEntityType(true);
		},
	},
	created() {
		this.subscription = this.$store.subscribe((mutation, state) => {
			if (mutation.type === 'catalog/setFetchMode') {
				this.changeSelectedEntityType(false);
			}
		});
	},
	beforeDestroy() {
		this.subscription();
	},

	methods: {
		changeSelectedEntityType(resetGraph) {
			if (this.selectedEntityType === 'productOffering') {
				this.fetchProductOfferings();
			} else if (this.selectedEntityType === 'productOfferingTemplate') {
				this.fetchProductOfferingTemplates();
			} else if (this.selectedEntityType === 'productCatalog') {
				this.fetchProductCatalogs();
			} else if (this.selectedEntityType === 'productOfferingTechnicalCategory') {
				this.fetchTechnicalCategories();
			} else if (this.selectedEntityType === 'productOfferingHierarchicalCategory') {
				this.fetchHCategories();
			}

			if (resetGraph) {
				this.selectedEntity = null;
				this.resetGraphSelection();
			}
		},

		fetchHCategories() {
			this.loading = true;
			this.globalFetch(
				'repoProductOfferingHierarchicalCategory',
				this.getFetchMode,
				this.getFetchModeId
			)
				.then((response) => {
					this.hCategories = response.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally((_) => {
					this.loading = false;
				});
		},
		fetchProductOfferingTemplates() {
			this.loading = true;
			this.globalFetch('repoProductOfferingTemplate', this.getFetchMode, this.getFetchModeId)
				.then((response) => {
					this.productOfferingTemplates = response.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally((_) => {
					this.loading = false;
				});
		},

		fetchProductOfferings() {
			this.loading = true;
			this.globalFetch('repoProductOffering', this.getFetchMode, this.getFetchModeId)
				.then((response) => {
					this.productOfferings = response.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally((_) => {
					this.loading = false;
				});
		},
		fetchProductCatalogs() {
			this.loading = true;
			this.globalFetch('repoProductCatalog', this.getFetchMode, this.getFetchModeId)
				.then((response) => {
					this.productCatalogs = response.data;
				})
				.finally((_) => {
					this.loading = false;
				});
		},
		fetchTechnicalCategories() {
			this.loading = true;
			this.globalFetch(
				'repoProductOfferingTechnicalCategory',
				this.getFetchMode,
				this.getFetchModeId
			)
				.then((response) => {
					this.technicalCategories = response.data;
				})
				.finally((_) => {
					this.loading = false;
				});
		},
		graphItemSelected(item) {
			this.graphSelectedEntityId = item.data.id;
			this.graphSelectedEntityChangeRequestId = item.data.changeRequestId;
			this.graphSelectedEntityType = item.data.type;
			this.showGraph = false;
		},
		resetGraphSelection() {
			this.graphSelectedEntityId = null;
			this.graphSelectedEntityChangeRequestId = null;
			this.graphSelectedEntityType = null;
			this.$store.dispatch('catalog/setContextEntity', {
				value: {},
			});
			this.showGraph = true;
		},
	},
};
</script>

<style scoped></style>
