<template>
	<div>
		<entity-structure-view-graph
			v-if="graphData"
			:input-graph-data="graphData"
			:allow-edge-creation="true"
			:edge-creation-validation-function="{ validate: validateRelationOverrideCreation }"
			:entity-id="productOffering.id"
			:loading="loading"
			@depthUpChange="depthUpChange"
			@graphItemSelected="graphItemSelected"
			@edgeCreationDelegate="initRelationOverrideCreation"
			@refreshGraphDelegateOnFetchModeChange="refreshGraphDelegateOnFetchModeChange"
		/>

		<entity-dialog
			v-model="relationOverrideCreationDialog"
			:width="600"
			:title="
				relationOverrideAction === 'create' ? 'Create Relation Override' : 'Edit Relation Override'
			"
			content-class="pt-3"
			@close="discardRelationOverrideCreation"
		>
			<product-offering-override-relation-override-form-component
				:context-product-offering="productOffering"
				:context-key="contextKey"
				:relation-override="relationOverrideTemplate"
				@discard="discardRelationOverrideCreation"
				@overrideCreated="handleRelationOverrideCreated"
				@overrideSaved="handleRelationOverrideCreated"
				@contextKeyCreated="handleContextKeyCreation"
			/>
		</entity-dialog>

		<navigation-confirmation
			v-model="navigateToDialog"
			style="z-index: 100"
			:entity="navigateToData"
			:entity-type-name="navigateToType"
			@navigation-canceled="navigateToDialog = false"
			@navigation-done="navigateToDialog = false"
		/>
	</div>
</template>

<script>
import EntityStructureViewGraph from '../graph/EntityStructureViewGraph';
import { EventBus } from '../../plugins/event-bus';
import { RepositoryFactory } from '../../utils/repository/RepositoryFactory';
import { mapGetters, mapState } from 'vuex';
import ProductOfferingOverrideRelationOverrideFormComponent from './offering-structure/ProductOfferingOverrideRelationOverrideFormComponent';
import NavigationConfirmation from '@/components/commons/utils/NavigationConfirmation';
import EntityDialog from '@/components/commons/EntityDialog';
import { cloneDeep } from 'lodash-es';

export default {
	name: 'ProductOfferingGraphComponent',
	components: {
		EntityDialog,
		NavigationConfirmation,
		ProductOfferingOverrideRelationOverrideFormComponent,
		EntityStructureViewGraph,
	},
	props: {
		selectionFetchMode: {
			type: String,
		},
		selectionFetchModeId: {
			type: String,
		},
		productOffering: {
			type: Object,
		},
		contextKey: {
			type: Object,
		},
	},
	data() {
		return {
			graphData: null,
			depthUp: 1,
			relationOverrideCreationDialog: false,
			productOfferingRelationOverrides: [],
			relationOverrideTemplate: null,
			relationOverrideExisting: null,
			relationOverrideType: 'ProductOffering',
			relationOverrideAction: 'create',
			navigateToData: null,
			navigateToType: null,
			navigateToDialog: false,
			loading: false,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
	},
	watch: {
		productOffering: {
			handler() {
				this.fetchGraphData();
			},
			deep: true,
		},
	},
	mounted() {
		this.fetchGraphData();
	},
	methods: {
		depthUpChange(value) {
			this.depthUp = value;
			this.fetchGraphData();
		},
		fetchGraphData(applyFetchMode) {
			this.loading = true;
			this.productOfferingRelationOverrides = [];

			let promise;
			if (applyFetchMode) {
				promise = RepositoryFactory.get('repoGraph').getGraph({
					id: this.productOffering.id,
					fetchMode: this.getFetchMode,
					fetchId: this.getFetchModeId,
					depthUp: this.depthUp,
					strategy: 'productOffering',
				});
			} else {
				promise = RepositoryFactory.get('repoGraph').getGraph({
					id: this.productOffering.id,
					fetchMode: this.selectionFetchMode,
					fetchId: this.selectionFetchModeId,
					depthUp: this.depthUp,
					strategy: 'productOffering',
				});
			}

			if (promise) {
				return promise
					.then((response) => {
						let graph = response.data;

						RepositoryFactory.get('repoTree')
							.getTreeElement(
								this.productOffering.id,
								'ProductOffering',
								1,
								this.selectionFetchMode,
								this.selectionFetchModeId,
								'offering'
							)
							.then((responseTree) => {
								if (
									responseTree &&
									responseTree.data &&
									responseTree.data.children &&
									responseTree.data.children.length > 0
								) {
									responseTree.data.children.forEach((el) => {
										if (el.type === 'ProdOfferingRelationOverride') {
											let overrideTemp = el['originalEntity'];
											this.productOfferingRelationOverrides.push(overrideTemp);
										}
									});
								}

								if (
									this.productOfferingRelationOverrides &&
									this.productOfferingRelationOverrides.length > 0
								) {
									let additionalEdges = this.generateAdditionalEdgesForGraph(
										this.productOfferingRelationOverrides
									);
									if (additionalEdges && additionalEdges.length > 0) {
										graph['edges'].push(...additionalEdges);
									}
								}

								this.graphData = cloneDeep(graph);
							})
							.finally((_) => {
								this.loading = false;
							});
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			} else {
				return null;
			}
		},
		graphItemSelected(item) {
			if (item.source && item.target && item.edge) {
				if (item.edge.type === 'ProdOfferingRelationOverride') {
					if (this.getSelectedChangeRequest) {
						this.relationOverrideAction = 'edit';
						this.relationOverrideTemplate = this.productOfferingRelationOverrides.find(
							(el) => el.id === item.edge.id
						);
						this.relationOverrideCreationDialog = true;
					} else {
						EventBus.$emit('global-error', 'Change Request is not selected');
					}
				}
			}

			if (item.type === 'node') {
				if (item.data.id === this.productOffering.id) {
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
				}
			}
		},
		generateAdditionalEdgesForGraph(relationOverrides) {
			let additionalEdges = [];
			if (relationOverrides && relationOverrides.length > 0) {
				relationOverrides.forEach((override) => {
					let edgeTemp = {
						from: override.parentProductOfferingId,
						to: override.childProductOfferingId
							? override.childProductOfferingId
							: override.childProductOfferingHierarchicalCategoryId,
						id: override.id,
						cid: override.id,
						type: override.type,
						min: override['currentCardinalityMin'],
						max: override['currentCardinalityMax'],
						default: override['currentCardinalityDefault'],
					};
					additionalEdges.push(edgeTemp);
				});
				return additionalEdges;
			}
			return [];
		},
		initRelationOverrideCreation(event) {
			if (event.source.type === 'ProductOffering') {
				if (event.source.id !== event.target.id) {
					let template;
					if (this.getSelectedChangeRequest) {
						template = this.prepareRelationOverrideTemplate(event, this.contextKey);

						if (template['childProductOfferingId']) {
							this.relationOverrideType = 'ProductOffering';
						} else if (template['childProductOfferingHierarchicalCategoryId']) {
							this.relationOverrideType = 'ProductOfferingHierarchicalCategory';
						}

						this.relationOverrideAction = 'create';
						this.relationOverrideTemplate = template;
						this.relationOverrideCreationDialog = true;
					} else {
						EventBus.$emit('global-error', 'Change Request is not selected');
					}
				}
			}
		},
		validateRelationOverrideCreation(event) {
			//TODO refactor to use if guard
			let error;
			if (this.getSelectedChangeRequest) {
				if (event.source.type === 'ProductOffering') {
					if (event.source.id !== event.target.id) {
						if (this.contextKey) {
							let duplicate = false;
							if (this.productOfferingRelationOverrides) {
								this.productOfferingRelationOverrides.forEach((el) => {
									if (
										el.parentProductOfferingId === event.source.id &&
										el.overrideContextKeyId === this.contextKey.id
									) {
										if (
											el.childProductOfferingId === event.target.id ||
											el.childProductOfferingHierarchicalCategoryId === event.target.id
										) {
											duplicate = true;
										}
									}
								});
							}
							if (duplicate) {
								error = `Requested relation override already exists`;
							} else {
								return {
									valid: true,
								};
							}
						} else {
							return {
								valid: true,
							};
						}
					} else {
						error = `Relation override cannot be created for the same item`;
					}
				} else {
					error = `Relation override cannot be created for source Product Offering Hierarchical Category`;
				}
			} else {
				error = 'Change Request is not selected';
			}

			return {
				valid: false,
				message: error,
			};
		},
		prepareRelationOverrideTemplate(event, contextKey) {
			let template = {};
			template['parentProductOfferingId'] = event.source.id;
			template['type'] = 'ProdOfferingRelationOverride';
			template['overrideContextKeyId'] = contextKey ? contextKey.id : null;
			if (event.source.type === 'ProductOffering' && event.target.type === 'ProductOffering') {
				template['childProductOfferingId'] = event.target.id;
			} else if (
				event.source.type === 'ProductOffering' &&
				event.target.type === 'ProductOfferingHierarchicalCategory'
			) {
				template['childProductOfferingHierarchicalCategoryId'] = event.target.id;
			}
			return template;
		},
		handleRelationOverrideCreated() {
			this.relationOverrideCreationDialog = false;
			this.relationOverrideTemplate = null;
			this.relationOverrideAction = 'create';
			this.fetchGraphData();
		},
		discardRelationOverrideCreation() {
			this.relationOverrideCreationDialog = false;
			this.relationOverrideTemplate = null;
			this.fetchGraphData();
		},
		handleContextKeyCreation(contextKey) {
			this.$emit('contextKeyCreated', contextKey);
		},
		refreshGraphDelegateOnFetchModeChange(value) {
			this.fetchGraphData(value.applyFetchMode);
		},
	},
};
</script>

<style scoped></style>
