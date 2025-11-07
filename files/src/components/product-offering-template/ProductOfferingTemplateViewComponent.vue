<template>
	<v-container v-if="productOfferingTemplate != null" fluid>
		<v-row>
			<v-col class="d-flex flex-row align-center justify-space-between">
				<slot name="header">
					<span class="headline">
						<entity-truncated-field :field-text="productOfferingTemplate.name" />
					</span>
				</slot>
				<versioning-change-request-chips
					v-if="productOfferingTemplate && productOfferingTemplate.changeRequestId"
					:change-request-id="productOfferingTemplate.changeRequestId"
					:display-change-request="true"
					:display-baseline="true"
				/>
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>
					<v-tab>{{ $t('app.label.STRUCTURE') }}</v-tab>
					<v-tab>{{ $t('app.entity.CHARACTERISTICS') }}</v-tab>
					<v-tab :disabled="!productOfferingTemplate">{{ $t('app.entity.RELATIONS') }}</v-tab>
					<v-tab v-if="showGraph">{{ $t('app.label.GRAPH') }}</v-tab>
					<v-tab>{{ $t('app.entity.OFFERINGS') }}</v-tab>
					<v-tab
						:disabled="
							!productOfferingTemplate || productOfferingTemplate.isPOIgnoreTemplateTransition
						"
					>
						{{ $t('app.label.GROUP') }}
					</v-tab>
					<v-tab>
						{{ $t('app.label.BARRINGS') }}
					</v-tab>
					<v-tab>
						{{ $t('app.label.EXTENSIONS') }}
					</v-tab>

					<v-tab-item>
						<product-offering-template-details-component
							:product-offering-template="productOfferingTemplate"
							@productOfferingTemplateUpdated="entitySaved"
						/>
					</v-tab-item>

					<v-tab-item>
						<product-offering-template-structure-component
							ref="structure"
							:product-offering-template="productOfferingTemplate"
							:product-offering-template-id="productOfferingTemplate.id"
							:product-offering-template-change-request-id="productOfferingTemplate.changeRequestId"
							:selection-fetch-mode="selectionFetchMode"
							:selection-fetch-mode-id="selectionFetchModeId"
							@entityChanged="entityChanged(['relation', 'involvement'])"
						/>
					</v-tab-item>

					<v-tab-item>
						<product-offering-characteristic-involvement-list-component
							ref="involvement"
							:product-offering-template="productOfferingTemplate"
							:selection-fetch-mode="selectionFetchMode"
							:selection-fetch-mode-id="selectionFetchModeId"
							@entityChanged="entityChanged(['structure'])"
						/>
					</v-tab-item>

					<v-tab-item v-show="productOfferingTemplate">
						<product-offering-template-relation-list-component
							ref="relation"
							:product-offering-template="productOfferingTemplate"
							@entityChanged="entityChanged(['structure'])"
						/>
					</v-tab-item>

					<v-tab-item v-if="showGraph">
						<product-offering-template-graph-component
							:product-offering-template="productOfferingTemplate"
							:selection-fetch-mode="selectionFetchMode"
							:selection-fetch-mode-id="selectionFetchModeId"
							@graphItemSelected="graphItemSelected"
						/>
					</v-tab-item>

					<v-tab-item>
						<product-offering-template-product-offering-list-component
							:product-offering-template="productOfferingTemplate"
						/>
					</v-tab-item>

					<v-tab-item
						v-show="
							productOfferingTemplate && !productOfferingTemplate.isPOIgnoreTemplateTransition
						"
					>
						<product-offering-template-groups-table-component
							v-if="productOfferingTemplate"
							:template-id="productOfferingTemplate.id"
						/>
					</v-tab-item>

					<v-tab-item>
						<product-offering-template-allowed-barring-list-component
							:product-offering-template="productOfferingTemplate"
						/>
					</v-tab-item>
					<v-tab-item>
						<entity-extensions-wrapper
							:input-entity="productOfferingTemplate"
							input-entity-repo-name="repoProductOfferingTemplate"
							reference-type="ProductOfferingTemplate"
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
import { mapGetters, mapState } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import VersioningChangeRequestChips from '../../components/commons/VersioningChangeRequestChips';
import ProductOfferingCharacteristicInvolvementListComponent from '../../components/product-offering-template/components/ProductOfferingTemplateCharInvolvementListComponent';
import ProductOfferingTemplateRelationListComponent from '../../components/product-offering-template/components/ProductOfferingTemplateRelationListComponent';
import ProductOfferingTemplateStructureComponent from '../../components/product-offering-template/components/ProductOfferingTemplateStructureComponent';
import { EventBus } from '@/plugins/event-bus';
import EntitySelectionFetchMode from '../../utils/mixins/EntitySelectionFetchMode';
import EntityTruncatedField from '../commons/EntityTruncatedField';
import ProductOfferingTemplateDetailsComponent from './ProductOfferingTemplateDetailsComponent';
import ProductOfferingTemplateProductOfferingListComponent from './components/ProductOfferingTemplateProductOfferingListComponent';
import ProductOfferingTemplateGroupsTableComponent from './groups/ProductOfferingTemplateGroupsTableComponent';
import NavigationConfirmation from '../commons/utils/NavigationConfirmation';
import EntityViewLoader from '../commons/EntityViewLoader';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';
import ProductOfferingTemplateAllowedBarringListComponent from './barrings/ProductOfferingTemplateAllowedBarringListComponent';
import EntityExtensionsWrapper from '@/components/commons/utils/EntityExtensionsWrapper';
import ProductOfferingTemplateGraphComponent from '@/components/product-offering-template/components/ProductOfferingTemplateGraphComponent';

export default {
	name: 'ProductOfferingTemplateViewComponent',
	components: {
		ProductOfferingTemplateGraphComponent,
		EntityExtensionsWrapper,
		ProductOfferingTemplateAllowedBarringListComponent,
		NavigationConfirmation,
		ProductOfferingTemplateProductOfferingListComponent,
		ProductOfferingTemplateDetailsComponent,
		EntityTruncatedField,
		ProductOfferingTemplateStructureComponent,
		ProductOfferingTemplateRelationListComponent,
		ProductOfferingCharacteristicInvolvementListComponent,
		VersioningChangeRequestChips,
		EntityViewLoader,
		ProductOfferingTemplateGroupsTableComponent,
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
	data() {
		return {
			repositoryPOT: RepositoryFactory.get('repoProductOfferingTemplate'), // Todo: To be replaced
			productOfferingTemplate: null,
			productOfferingTemplateChangeRequest: null,
			selectionFetchMode: null,
			selectionFetchModeId: null,
			navigateToData: null,
			navigateToType: null,
			navigateToDialog: false,
		};
	},
	computed: {
		...mapGetters('applicationState', {
			getSubModule: 'getSubModule',
		}),
	},
	watch: {
		id(newVal, oldVal) {
			this.fetch();
		},
	},
	mounted() {
		this.fetch();
	},
	activated() {
		this.$store.dispatch('catalog/setContextEntity', {
			id: this.id,
			value: this.productOfferingTemplate,
		});
	},
	methods: {
		fetch() {
			RepositoryFactory.get('repoProductOfferingTemplate')
				.get(this.id, this.changeRequestId)
				.then((response) => {
					if (response.data && response.data.length > 1) {
						EventBus.$emit(
							'global-info',
							'More than one Product Offering Template was fetched - the first one is picked'
						);
					}
					this.productOfferingTemplate = response.data[0];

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
				this.$store.dispatch('catalog/refreshReferenceByType', 'ProductOfferingTemplate');
			}
		},
		entityChanged(refNames) {
			refNames
				.map((refName) => this.$refs[refName])
				.filter((ref) => ref)
				.forEach((ref) => {
					ref.updateAfterChanges();
				});
		},
		graphItemSelected(item) {
			if (item.type === 'node') {
				if (item.data.id === this.productOfferingTemplate.id) {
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

<style scoped>
>>> .custom-tab-bar .v-slide-group__wrapper {
	box-shadow: 0px 3px 1px -2px rgba(0, 0, 0, 0.2), 0px 2px 2px 0px rgba(0, 0, 0, 0.14),
		0px 1px 5px 0px rgba(0, 0, 0, 0.12) !important;
	margin-bottom: 3px;
	border-radius: 3px;
}
</style>
