<template>
	<v-container v-if="techCategory" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="techCategory" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>
					<v-tab>{{ $t('app.entity.OFFERINGS') }}</v-tab>
					<v-tab>{{ $t('app.entity.RELATIONS') }}</v-tab>
					<v-tab>{{ $t('app.entity.PROMOTIONS') }}</v-tab>
					<v-tab>{{ $t('app.label.EXTENSIONS') }}</v-tab>
					<v-tab v-if="showGraph">{{ $t('app.label.GRAPH') }}</v-tab>

					<v-tab-item>
						<v-expansion-panels v-model="panel">
							<v-expansion-panel>
								<v-expansion-panel-header>{{ $t('app.label.DETAILS') }}</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										details-fields-name="formProductOfferingTechnicalCategory"
										entity-repository-name="repoProductOfferingTechnicalCategory"
										:input-entity="techCategory"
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
										:input-entity="techCategory"
										entity-repository-name="repoProductOfferingTechnicalCategory"
										@entityLocalizationSaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab-item>
						<product-offering-technical-category-offerings-list-component
							:tech-category.sync="techCategory"
							:selection-fetch-mode="selectionFetchMode"
							:selection-fetch-mode-id="selectionFetchModeId"
						/>
					</v-tab-item>

					<v-tab-item>
						<v-expansion-panels v-model="relationPanels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.CHILD_RELATIONS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										v-if="techCategory"
										:parent-entity-id="techCategory.id"
										:parent-entity-change-request-id="techCategory.changeRequestId"
										parent-entity-id-key="parentTechCategoryId"
										:card-wrapper="false"
										:disable-router-link="true"
										:pre-filter-query="`parentTechCategoryId==${techCategory.id}`"
										permission-type="ProductOfferingTechnicalCategoryRelation"
										allow-add-sub-entity-to-active-parent
										:enable-advanced-filters="false"
										entity-type="temporal"
										item-no-edit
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
										entity-type="temporal"
										permission-type="ProductOfferingTechnicalCategoryRelation"
										entity-table-config-name="headersProductOfferingTechnicalCategoryParentRelation"
										:card-wrapper="false"
										:disable-router-link="true"
										:allow-add-sub-entity-to-active-parent="true"
										:pre-filter-query="`childTechCategoryId==${techCategory.id}`"
										hide-creation-button
										:auto-inject-actions="false"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab-item>
						<v-expansion-panels v-model="promotionPanels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.entity.TARGETED_PROMOTIONS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										entity-form-config-name="formPromotion"
										entity-table-config-name="headersPromotion"
										entity-repository-name="repoTcTargetPromotions"
										permission-type="Promotion"
										:parent-entity-id="id"
										:parent-entity-change-request-id="changeRequestId"
										entity-type="temporal"
										item-no-delete
										item-no-edit
										:auto-inject-actions="false"
										hide-creation-button
										:card-wrapper="false"
										allow-add-sub-entity-to-active-parent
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
										entity-repository-name="repoTcAllPromotions"
										permission-type="Promotion"
										:parent-entity-id="id"
										:parent-entity-change-request-id="changeRequestId"
										entity-type="temporal"
										item-no-delete
										item-no-edit
										hide-creation-button
										:auto-inject-actions="false"
										:card-wrapper="false"
										allow-add-sub-entity-to-active-parent
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab-item>
						<entity-extensions-wrapper
							:input-entity="techCategory"
							input-entity-repo-name="repoProductOfferingTechnicalCategory"
							reference-type="ProductOfferingTechnicalCategory"
							@extendedParametersUpdated="entitySaved"
							@extendedParametersDeleted="entitySaved"
							@refresh="fetch"
						/>
					</v-tab-item>

					<v-tab-item v-if="showGraph">
						<entity-structure-view-graph
							:entity-id="techCategory.id"
							graph-type-fetch-strategy="productOfferingTechnicalCategory"
							:selection-fetch-mode="selectionFetchMode"
							:selection-fetch-mode-id="selectionFetchModeId"
							@graphItemSelected="graphItemSelected"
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
import ProductOfferingTechnicalCategoryOfferingsListComponent from './ProductOfferingTechnicalCategoryOfferingsListComponent';
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityLocalizationForm from '../../commons/EntityLocalizationForm';
import { EventBus } from '@/plugins/event-bus';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import EntityForm from '../../commons/EntityForm';
import EntityDetailsViewHeader from '../../commons/EntityDetailsViewHeader';
import EntityViewLoader from '../../commons/EntityViewLoader';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';
import EntityList from '@/components/commons/EntityList';
import EntityStructureViewGraph from '@/components/graph/EntityStructureViewGraph';
import NavigationConfirmation from '@/components/commons/utils/NavigationConfirmation';
import EntityExtensionsWrapper from '@/components/commons/utils/EntityExtensionsWrapper';

export default {
	name: 'ProductOfferingTechnicalCategoryViewComponent',
	components: {
		EntityExtensionsWrapper,
		EntityList,
		ProductOfferingTechnicalCategoryOfferingsListComponent,
		EntityDetailsViewHeader,
		EntityLocalizationForm,
		EntityViewLoader,
		EntityForm,
		EntityStructureViewGraph,
		NavigationConfirmation,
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
		showGraph: {
			type: Boolean,
			default: true,
		},
	},
	data: () => ({
		panel: 0,
		techCategory: null,
		promotionPanels: [0, 1],
		relationPanels: [0, 1],
		selectionFetchMode: null,
		selectionFetchModeId: null,
		repository: RepositoryFactory.get('repoProductOfferingTechnicalCategory'),
		navigateToData: null,
		navigateToType: null,
		navigateToDialog: false,
	}),
	computed: {
		...mapGetters('config', ['getLocalizationState']),
	},
	watch: {
		id() {
			this.fetch();
		},
		changeRequestId() {
			this.fetch();
		},
	},
	mounted() {
		this.fetch();
	},
	activated() {
		this.$store.dispatch('catalog/setContextEntity', {
			id: this.id,
			value: this.techCategory,
		});
	},
	methods: {
		entitySaved(entity) {
			if (entity) {
				this.handleEntityChangeForGlobalTabs(entity, this.changeRequestId);
				this.fetch();
			}
		},
		graphItemSelected(item) {
			if (item.type === 'node') {
				if (item.data.id === this.techCategory.id) {
					return;
				}
				if (item.data.type === 'ProductOffering') {
					this.navigateToData = item.data;
					this.navigateToType = 'Product Offering';
					this.navigateToDialog = true;
				} else if (item.data.type === 'ProductOfferingTechnicalCategory') {
					this.navigateToData = item.data;
					this.navigateToType = 'Product Offering Technical Category';
					this.navigateToDialog = true;
				}
			}
		},
		fetch() {
			RepositoryFactory.get('repoProductOfferingTechnicalCategory')
				.get(this.id, this.changeRequestId)
				.then((response) => {
					if (response.data && response.data.length > 1) {
						EventBus.$emit(
							'global-info',
							'More than one Product Offering Technical Category was fetched - the first one is picked'
						);
					}
					this.techCategory = response.data[0];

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
	},
};
</script>
