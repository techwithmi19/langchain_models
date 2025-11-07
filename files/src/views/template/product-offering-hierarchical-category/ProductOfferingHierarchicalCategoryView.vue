<template>
	<v-container v-if="productOfferingHierarchicalCategory" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="productOfferingHierarchicalCategory" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>
						{{ $t('app.label.DETAILS') }}
					</v-tab>
					<v-tab-item>
						<v-card elevation="1" class="pa-4">
							<entity-form
								v-if="productOfferingHierarchicalCategory"
								:input-entity="productOfferingHierarchicalCategory"
								details-fields-name="formProductOfferingHierarchicalCategory"
								entity-repository-name="repoProductOfferingHierarchicalCategory"
								permission-type="ProductOfferingHierarchicalCategory"
								@entitySaved="entitySaved"
							/>
						</v-card>
					</v-tab-item>

					<v-tab>
						{{ $t('app.entity.RELATIONS') }}
					</v-tab>
					<v-tab-item>
						<product-offering-hierarchical-category-offering-relation-list-component
							v-if="productOfferingHierarchicalCategory"
							:product-offering-hierarchical-category="productOfferingHierarchicalCategory"
							:hierarchical-category-id="productOfferingHierarchicalCategory.id"
						/>
					</v-tab-item>

					<v-tab>
						{{ $t('app.entity.PROMOTIONS') }}
					</v-tab>
					<v-tab-item>
						<v-card elevation="1" class="pa-3">
							<entity-list
								entity-form-config-name="formPromotion"
								entity-table-config-name="headersPromotion"
								entity-repository-name="repoHcTargetPromotions"
								permission-type="Promotion"
								entity-name="Related Promotion"
								:parent-entity-id="productOfferingHierarchicalCategory.id"
								:parent-entity-change-request-id="
									productOfferingHierarchicalCategory.changeRequestId
								"
								entity-type="temporal"
								entity-short-name="Promotion"
								item-no-delete
								item-no-edit
								hide-creation-button
								:enable-advanced-filters="false"
								:card-wrapper="false"
								:auto-inject-actions="false"
								allow-add-sub-entity-to-active-parent
							/>
						</v-card>
					</v-tab-item>

					<v-tab>{{ $t('app.label.PRODUCT_OFFERING_H_CATEGORY_OVERRIDES') }}</v-tab>
					<v-tab-item>
						<v-card elevation="1" class="pa-3">
							<product-offering-hierarchical-category-override-list-component
								:product-offering-hierarchical-category="productOfferingHierarchicalCategory"
							/>
						</v-card>
					</v-tab-item>

					<v-tab v-if="showGraph">{{ $t('app.label.GRAPH') }}</v-tab>
					<v-tab-item v-if="showGraph">
						<entity-structure-view-graph
							:entity-id="productOfferingHierarchicalCategory.id"
							graph-type-fetch-strategy="productOfferingHierarchicalCategory"
							:selection-fetch-mode="selectionFetchMode"
							:selection-fetch-mode-id="selectionFetchModeId"
							@graphItemSelected="graphItemSelected"
						/>
					</v-tab-item>

					<v-tab>
						{{ $t('app.label.EXTENSIONS') }}
					</v-tab>
					<v-tab-item>
						<entity-extensions-wrapper
							v-if="productOfferingHierarchicalCategory"
							:input-entity="productOfferingHierarchicalCategory"
							input-entity-repo-name="repoProductOfferingHierarchicalCategory"
							reference-type="ProductOfferingHierarchicalCategory"
							@extendedParametersUpdated="fetch"
							@extendedParametersDeleted="fetch"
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
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntityForm from '@/components/commons/EntityForm';
import ProductOfferingHierarchicalCategoryOfferingRelationListComponent from '@/components/product-offering-hierarchical-category/components/ProductOfferingHierarchicalCategoryOfferingRelationListComponent';
import { EventBus } from '@/plugins/event-bus';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EntityList from '@/components/commons/EntityList';
import EntityStructureViewGraph from '@/components/graph/EntityStructureViewGraph';
import NavigationConfirmation from '@/components/commons/utils/NavigationConfirmation';
import EntityExtensionsWrapper from '@/components/commons/utils/EntityExtensionsWrapper';
import ProductOfferingHierarchicalCategoryOverrideListComponent from '@/components/product-offering-hierarchical-category/components/ProductOfferingHierarchicalCategoryOverrideListComponent';

export default {
	name: 'ProductOfferingHierarchicalCategoryView',
	components: {
		ProductOfferingHierarchicalCategoryOverrideListComponent,
		EntityExtensionsWrapper,
		EntityList,
		EntityForm,
		EntityViewLoader,
		EntityDetailsViewHeader,
		ProductOfferingHierarchicalCategoryOfferingRelationListComponent,
		EntityStructureViewGraph,
		NavigationConfirmation,
	},
	mixins: [EntitySelectionFetchMode],
	props: {
		id: {
			type: String,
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
			promotionPanels: [0, 1],
			productOfferingHierarchicalCategory: null,
			selectionFetchMode: null,
			selectionFetchModeId: null,
			navigateToData: null,
			navigateToType: null,
			navigateToDialog: false,
		};
	},
	watch: {
		id: {
			handler() {
				this.fetch();
			},
			immediate: true,
			deep: true,
		},
	},
	methods: {
		fetch() {
			let promise = RepositoryFactory.get('repoProductOfferingHierarchicalCategory').get(
				this.id,
				this.changeRequestId
			);
			promise
				.then((response) => {
					this.productOfferingHierarchicalCategory = response.data[0];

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
		entitySaved() {
			this.fetch();
		},
		graphItemSelected(item) {
			if (item.type === 'node') {
				if (item.data.id === this.productOfferingHierarchicalCategory.id) {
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
