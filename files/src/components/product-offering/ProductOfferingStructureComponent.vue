<template>
	<v-card class="pa-2" elevation="1">
		<entity-tree-data-table
			ref="tree"
			:entities="treeItems"
			headers-name="treeProductOffering"
			lazy
			:loading="loading"
			@refreshTreeTableData="fetch"
			@expand-node="handleExpandNode"
		>
			<template v-slot:item.name="{ entity }">
				<product-offering-structure-icon-component :item="entity" class="mr-2" />
				<template v-if="entity.type === 'ProdCatProdOffer'">
					<entity-value-render
						:entity="entity"
						:definition="{
							value: 'originalEntity.productCatalogId',
							type: 'reference',
							referenceRepositoryName: 'repoProductCatalog',
							link: true,
							displayLinkType: true,
						}"
						fetch-reference
					/>
				</template>
				<template v-if="entity.originalEntity.type === 'ProdOfferingCharInvolvementAvailableValue'">
					{{ entity.originalEntity['valueUse'].name }}
				</template>
				<template v-else>
					<entity-value-render
						:entity="entity"
						:definition="{
							value: 'originalEntity.name',
							type: 'text',
							link: true,
							displayLinkType: true,
						}"
						fetch-reference
					/>
				</template>
			</template>

			<template v-slot:item.level="{ level }">
				{{ level }}
			</template>

			<template v-slot:item.characteristicDetails="{ entity }">
				<template
					v-if="
						['ProdOfferingCharInvolvement', 'ProdOfferingCharInvolvementAvailableValue'].includes(
							entity.type
						)
					"
				>
					<product-offering-structure-characteristic-details-component
						:entity="entity"
						:involvement-overrides="involvementOverrides"
					/>
				</template>
			</template>

			<template v-slot:item.relationDetails="{ entity }">
				<template
					v-if="
						[
							'ProductOffering',
							'ProductOfferingRelation',
							'ProductOfferingHierarchicalCategory',
						].includes(entity.type)
					"
				>
					<product-offering-structure-relation-details-component
						:entity="entity"
						:relation-overrides="relationOverrides"
						:h-category-overrides="hCategoryOverrides"
					/>
				</template>
			</template>

			<template v-slot:item.ProductOffering_templateDetails="{ entity }">
				<product-offering-structure-template-details-component :entity="entity" />
			</template>

			<template v-slot:item.changeRequestId="{ entity }">
				<product-offering-structure-versioning-component
					:entity="entity"
					:involvement-overrides="involvementOverrides"
					:relation-overrides="relationOverrides"
					:h-category-overrides="hCategoryOverrides"
				/>
			</template>

			<template v-slot:actions="{ entity, level, node }">
				<product-offering-structure-actions-component
					:root-product-offering="productOffering"
					:entity="entity"
					:relation-overrides="relationOverrides"
					:involvement-overrides="involvementOverrides"
					:h-category-overrides="hCategoryOverrides"
					:level="level"
					@editManagedEntity="handleInitEditing"
					@deleteManagedEntity="handleInitDelete"
					@localizeManagedEntity="() => {}"
					@openExtendedParams="handleInitChangeExtensions"
					@overrideProdOfferingRelation="handleInitOverrideProdOfferingRelation(node)"
					@overrideProdOfferingCharInvolvement="handleInitCreateInvolvementOverride"
					@overrideHierarchicalCategory="handleInitCreateHCategoryOverride"
				/>
			</template>
		</entity-tree-data-table>

		<entity-delete
			v-if="entityToDelete"
			:entity="entityToDelete"
			:entity-delete-dialog="deletionDialog"
			:entity-repository-name="entityToDeleteRepoName"
			@disapprove-deletion="handleDiscardDelete"
			@entityDeleted="handleDeleted"
		/>

		<entity-dialog
			v-model="extensionsDialog"
			:title="$t('app.label.EXTENDED_PARAMS')"
			@close="handleDiscardExtensions"
		>
			<entity-extensions-management
				v-if="extensionsDialog"
				:input-entity="entityForExtensions"
				:card-wrapper="false"
				no-padding
				local-refresh
				:entity-repository-name="entityForExtensionsRepoName"
			/>
		</entity-dialog>

		<entity-dialog
			v-model="involvementOverrideDialog"
			entity-type="ProdOfferingCharInvolvementOverride"
			:action="entityCharacteristicInvolvementOverride ? 'edit' : 'create'"
			@close="handleDiscardInvolvementOverride"
		>
			<product-offering-characteristic-override-form-component
				v-if="involvementOverrideDialog"
				:action-override="entityCharacteristicInvolvementOverride ? 'edit' : 'create'"
				:involvement="entityCharacteristicInvolvement"
				:involvement-override="entityCharacteristicInvolvementOverride"
				:product-offering="productOffering"
				permission-type="ProdOfferingCharInvolvementOverride"
				@poCharInvolvementOverrideCreated="handleInvolvementOverrideCreated"
				@poCharInvolvementOverrideDiscarded="handleDiscardInvolvementOverride"
				@poCharInvolvementOverrideSaved="handleInvolvementOverrideSaved"
			/>
		</entity-dialog>

		<entity-dialog
			v-model="relationOverrideDialog"
			entity-type="ProdOfferingRelationOverride"
			:action="entityRelationOverride && entityRelationOverride.id ? 'edit' : 'create'"
			@close="handleDiscardRelationOverride"
		>
			<product-offering-override-relation-override-form-component
				v-if="relationOverrideDialog"
				:context-product-offering="productOffering"
				:context-key="rootProductOfferingContextKey"
				:relation-override="entityRelationOverride"
				permission-type="ProdOfferingRelationOverride"
				@overrideCreated="handleRelationOverrideCreated"
				@overrideSaved="handleRelationOverrideSaved"
				@discard="handleDiscardRelationOverride"
				@contextKeyCreated="fetch"
			/>
		</entity-dialog>

		<entity-dialog
			v-model="hCategoryOverrideDialog"
			entity-type="ProductOfferingHierarchicalCategoryOverride"
			:action="entityHCategoryOverride ? 'edit' : 'create'"
			@close="handleDiscardHCategoryOverride"
		>
			<entity-form
				v-if="hCategoryOverrideDialog"
				:action-override="entityHCategoryOverride ? 'edit' : 'create'"
				details-fields-name="formProductOfferingHierarchicalCategoryOverride"
				:default-values="computedHCategoryOverrideDefaultValues"
				:input-entity="entityHCategoryOverride"
				parent-entity-id-key="productOfferingHierarchicalCategoryId"
				:parent-entity-id="entityHCategory ? entityHCategory.id : null"
				permission-type="ProductOfferingHierarchicalCategoryOverride"
				entity-repository-name="repoProductOfferingHierarchicalCategoryOverride"
				:default-values-locked="false"
				:dynamic-disabled-config="{
					hierarchicalCategoryId: () => false,
				}"
				@entityCreated="handleHCategoryOverrideCreated"
				@entitySaved="handleHCategoryOverrideSaved"
				@actionDiscardCreateEditEntity="handleDiscardHCategoryOverride"
			></entity-form>
		</entity-dialog>
	</v-card>
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import EntityTreeDataTable from '@/components/commons/EntityTreeDataTable';
import ProductOfferingStructureIconComponent from '@/components/product-offering/offering-structure/tree-components/ProductOfferingStructureIconComponent';
import { mapGetters } from 'vuex';
import EntityValueRender from '@/components/commons/EntityValueRender';
import ProductOfferingStructureRelationDetailsComponent from '@/components/product-offering/offering-structure/tree-components/ProductOfferingStructureRelationDetailsComponent';
import ProductOfferingStructureTemplateDetailsComponent from '@/components/product-offering/offering-structure/tree-components/ProductOfferingStructureTemplateDetailsComponent';
import ProductOfferingStructureActionsComponent from '@/components/product-offering/offering-structure/tree-components/ProductOfferingStructureActionsComponent';
import ProductOfferingStructureCharacteristicDetailsComponent from '@/components/product-offering/offering-structure/tree-components/ProductOfferingStructureCharacteristicDetailsComponent';
import { TreeManagement } from '@/utils/TreeManagement';
import cloneDeep from 'lodash-es/cloneDeep';
import EntityDelete from '@/components/commons/EntityDelete';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import EntityExtensionsManagement from '@/components/commons/EntityExtensionsManagement';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityForm from '@/components/commons/EntityForm';
import ProductOfferingCharacteristicOverrideFormComponent from '@/components/product-offering/involvement-override/ProductOfferingCharacteristicOverrideFormComponent';
import ProductOfferingOverrideRelationOverrideFormComponent from '@/components/product-offering/offering-structure/ProductOfferingOverrideRelationOverrideFormComponent';
import ProductOfferingStructureVersioningComponent from '@/components/product-offering/offering-structure/tree-components/ProductOfferingStructureVersioningComponent';

export default {
	name: 'ProductOfferingStructureComponent',
	components: {
		ProductOfferingStructureVersioningComponent,
		ProductOfferingOverrideRelationOverrideFormComponent,
		ProductOfferingCharacteristicOverrideFormComponent,
		EntityDialog,
		EntityForm,
		EntityExtensionsManagement,
		EntityDelete,
		ProductOfferingStructureCharacteristicDetailsComponent,
		ProductOfferingStructureActionsComponent,
		ProductOfferingStructureTemplateDetailsComponent,
		ProductOfferingStructureRelationDetailsComponent,
		EntityValueRender,
		ProductOfferingStructureIconComponent,
		EntityTreeDataTable,
	},
	mixins: [globalFetchMixin],
	props: {
		productOffering: {
			type: Object,
			required: true,
		},
		changeRequestId: {
			type: String,
		},
		selectionFetchMode: {
			type: String,
		},
		selectionFetchModeId: {
			type: String,
		},
	},
	data() {
		return {
			loading: false,
			treeItems: [],
			relationOverrides: [],
			involvementOverrides: [],
			hCategoryOverrides: [],
			deletionDialog: false,
			entityToDelete: null,
			entityToDeleteRepoName: null,
			extensionsDialog: false,
			entityForExtensions: null,
			entityForExtensionsRepoName: null,
			entityCharacteristicInvolvement: null,
			entityCharacteristicInvolvementOverride: null,
			entityHCategory: null,
			entityHCategoryOverride: null,
			involvementOverrideDialog: false,
			entityRelationOverride: null,
			relationOverrideDialog: false,
			hCategoryOverrideDialog: false,
			rootProductOfferingContextKey: null,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
			getSelectedChangeRequest: 'getSelectedChangeRequest',
			getChangeRequestById: 'getChangeRequestById',
			getBranchById: 'getBranchById',
		}),
		computedSelectionFetchMode() {
			return 'mergedChangeRequest';
		},
		computedSelectionFetchModeId() {
			return this.getSelectedChangeRequest
				? this.getSelectedChangeRequest.id
				: this.productOffering.changeRequestId;
		},
		computedHCategoryOverrideDefaultValues() {
			if (this.entityHCategory) {
				return {
					overrideContextKeyId: this?.rootProductOfferingContextKey?.id,
					hierarchicalCategoryId: this?.entityHCategory?.id,
					offeringsMaxNew: this?.entityHCategory?.offeringsMaxNew,
					offeringsMaxRetain: this?.entityHCategory?.offeringsMaxRetain,
					offeringsMinNew: this?.entityHCategory?.offeringsMinNew,
					offeringsMinRetain: this?.entityHCategory?.offeringsMinRetain,
				};
			} else {
				return null;
			}
		},
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			if (!this.computedSelectionFetchMode) {
				EventBus.$emit(
					'global-error',
					this.$t('app.error.FETCH_MODE_NOT_SUPPORTED', {
						fetchMode: this.getFetchMode,
					})
				);
				return;
			}

			this.treeItems = cloneDeep([]);
			this.relationOverrides = cloneDeep([]);
			this.involvementOverrides = cloneDeep([]);
			this.hCategoryOverrides = cloneDeep([]);

			this.loading = true;

			RepositoryFactory.get('repoTree')
				.getTreeElement(
					this.productOffering.id,
					'ProductOffering',
					1,
					this.computedSelectionFetchMode,
					this.computedSelectionFetchModeId,
					'offering'
				)
				.then((response) => {
					let rootOffering = response.data;

					this.rootProductOfferingContextKey =
						rootOffering?.['children']?.find((el) => {
							return el.type === 'ProductOfferingContextKey';
						})?.originalEntity || null;

					if (rootOffering?.['originalEntityOverride']) {
						this.involvementOverrides.push(...rootOffering['originalEntityOverride']);
					}

					let children = rootOffering['children'].filter((el) => {
						if (el.type === 'ProdOfferingRelationOverride') {
							this.relationOverrides.push(el);
						}

						if (el.type === 'ProductOffering') {
							if (el?.['originalEntityOverride']) {
								this.involvementOverrides.push(...el['originalEntityOverride']);
							}
						}

						if (el.type === 'ProductOfferingHierarchicalCategoryOverride') {
							this.hCategoryOverrides.push(el);
						}

						return (
							el.type !== 'ProdOfferingRelationOverride' &&
							el.type !== 'ProductOfferingHierarchicalCategoryOverride'
						);
					});

					this.treeItems = [
						{
							key: rootOffering.id,
							data: rootOffering,
							children: this.processChildren(children, 1),
							level: 0,
							id: rootOffering.id,
						},
					];

					this.$nextTick(() => {
						this.$refs?.tree?.expandAll();
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.loading = false;
				});
		},
		fetchNested(nestedElement) {
			this.loading = true;
			RepositoryFactory.get('repoTree')
				.getTreeElement(
					nestedElement?.data?.id,
					nestedElement?.data?.['type'],
					1,
					this.computedSelectionFetchMode,
					this.computedSelectionFetchModeId,
					'offering'
				)
				.then((response) => {
					if (response.data['children']) {
						nestedElement['children'] = [
							...this.processChildren(
								response.data['children'],
								nestedElement.level !== null && nestedElement.level !== undefined
									? nestedElement.level + 1
									: null
							),
						];

						for (let child of response.data['children']) {
							if (child?.['originalEntityOverride']) {
								this.involvementOverrides.push(...child['originalEntityOverride']);
							}
						}
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.loading = false;
				});
		},
		processChildren(children, level) {
			return children.map((el) => {
				return {
					key: this.generateUniqueId(el),
					data: el,
					children: [],
					leaf: [
						'ProdCatProdOffer',
						'ProdOfferingCharInvolvementAvailableValue',
						'EligibilityCondition',
						'ProductOfferingContextKey',
					].includes(el.type),
					level: level,
					id: el.id,
				};
			});
		},
		handleExpandNode(event) {
			if (!event?.children || event?.children?.length === 0) {
				this.fetchNested(event);
			}
		},
		generateUniqueId(node) {
			return `${node.id}_${Math.floor(Math.random() * Math.random() * 100000)}`;
		},
		handleInitDelete(event) {
			this.entityToDeleteRepoName = TypeMetaFactory.getRepoName(event.type);
			this.entityToDelete = event;
			this.deletionDialog = true;
		},
		handleDeleted() {
			if (this.entityToDelete?.type === 'ProdOfferingRelationOverride') {
				this.relationOverrides = this.relationOverrides.filter(
					(el) => el.id !== this.entityToDelete.id
				);
			}

			if (this.entityToDelete?.type === 'ProdOfferingCharInvolvementOverride') {
				this.involvementOverrides = this.involvementOverrides.filter(
					(el) => el.id !== this.entityToDelete.id
				);
			}

			if (this.entityToDelete?.type === 'ProductOfferingHierarchicalCategoryOverride') {
				this.hCategoryOverrides = this.hCategoryOverrides.filter(
					(el) => el.id !== this.entityToDelete.id
				);
			}

			this.handleDiscardDelete();
		},
		handleDiscardDelete() {
			this.deletionDialog = false;
			this.entityToDeleteRepoName = null;
			this.entityToDelete = null;
		},
		handleInitChangeExtensions(event) {
			this.entityForExtensionsRepoName = TypeMetaFactory.getRepoName(event.type);
			this.entityForExtensions = cloneDeep(event);
			this.extensionsDialog = true;
		},
		handleDiscardExtensions() {
			this.extensionsDialog = false;
			this.entityForExtensionsRepoName = null;
			this.entityForExtensions = null;
		},
		handleInitCreateInvolvementOverride(event) {
			this.entityCharacteristicInvolvement = cloneDeep(event);
			this.involvementOverrideDialog = true;
		},
		handleInvolvementOverrideCreated(event) {
			this.involvementOverrides.push(event);
			this.handleDiscardInvolvementOverride();
		},
		handleInvolvementOverrideSaved(event) {
			this.involvementOverrides = this.involvementOverrides.filter((el) => el.id !== event.id);
			this.involvementOverrides.push(event);
			this.handleDiscardInvolvementOverride();
		},
		handleDiscardInvolvementOverride() {
			this.involvementOverrideDialog = false;
			this.entityCharacteristicInvolvement = null;
			this.entityCharacteristicInvolvementOverride = null;
		},
		handleDiscardHCategoryOverride() {
			this.hCategoryOverrideDialog = false;
			this.entityHCategory = null;
			this.entityHCategoryOverride = null;
		},
		handleInitOverrideProdOfferingRelation(event) {
			let parentProductOffering = this.getParentProdOffering(event)?.data?.originalEntity;
			let relation = this.getParentOverridableRelation(event)?.data?.originalEntity;

			if (parentProductOffering && relation) {
				let tempEntity = {};
				tempEntity['type'] = 'ProdOfferingRelationOverride';
				tempEntity['parentProductOfferingId'] = parentProductOffering?.id;
				tempEntity['cardinalityMin'] = relation?.['cardinalityMin'];
				tempEntity['cardinalityMax'] = relation?.['cardinalityMax'];
				tempEntity['cardinalityDefault'] = relation?.['cardinalityDefault'];

				if (event?.data?.type === 'ProductOffering') {
					tempEntity['childProductOfferingId'] = event?.id;
				} else if (event?.data?.type === 'ProductOfferingHierarchicalCategory') {
					tempEntity['childProductOfferingHierarchicalCategoryId'] = event?.id;
				}

				this.entityRelationOverride = cloneDeep(tempEntity);
				this.relationOverrideDialog = true;
			} else {
				EventBus.$emit(
					'global-error',
					'Cannot find parent Product Offering to perform relation override'
				);
			}
		},
		handleDiscardRelationOverride() {
			this.relationOverrideDialog = false;
			this.entityRelationOverride = null;
		},
		handleRelationOverrideCreated(event) {
			this.relationOverrides.push({
				originalEntity: event,
				id: event.id,
				type: event.type,
			});
			this.handleDiscardRelationOverride();
		},
		handleRelationOverrideSaved(event) {
			this.relationOverrides = this.relationOverrides.filter((el) => el.id !== event.id);
			this.relationOverrides.push({
				originalEntity: event,
				id: event.id,
				type: event.type,
			});
			this.handleDiscardRelationOverride();
		},
		getParentProdOffering(node) {
			if (node) {
				let parent = TreeManagement.lookupTreeParentNode(
					this.treeItems,
					node.key,
					null,
					'children',
					'key'
				);

				if (parent && parent?.data?.type === 'ProductOffering') {
					return parent;
				} else {
					parent = this.getParentProdOffering(parent);
					if (parent) {
						return parent;
					}
				}
				return null;
			} else {
				return null;
			}
		},
		getParentOverridableRelation(node) {
			if (node) {
				let parent = TreeManagement.lookupTreeParentNode(
					this.treeItems,
					node.key,
					null,
					'children',
					'key'
				);

				if (
					parent &&
					['O2O', 'O2C'].includes(parent?.data?.originalEntity?.productOfferingRelationType)
				) {
					return parent;
				} else {
					parent = this.getParentProdOffering(parent);
					if (parent) {
						return parent;
					}
				}
				return null;
			} else {
				return null;
			}
		},
		handleInitEditing(event) {
			if (event.type === 'ProdOfferingRelationOverride') {
				this.entityRelationOverride = cloneDeep(event);
				this.relationOverrideDialog = true;
			} else if (event.type === 'ProdOfferingCharInvolvementOverride') {
				this.entityCharacteristicInvolvementOverride = cloneDeep(event);
				this.involvementOverrideDialog = true;
			} else if (event.type === 'ProductOfferingHierarchicalCategoryOverride') {
				this.entityHCategoryOverride = cloneDeep(event);
				this.hCategoryOverrideDialog = true;
			}
		},
		handleInitCreateHCategoryOverride(event) {
			this.entityHCategory = cloneDeep(event);
			this.hCategoryOverrideDialog = true;
		},
		handleHCategoryOverrideCreated(entity) {
			this.hCategoryOverrides.push({
				originalEntity: entity,
				id: entity.id,
				type: entity.type,
			});
			this.handleDiscardHCategoryOverride();
		},
		handleHCategoryOverrideSaved(entity) {
			this.hCategoryOverrides = this.hCategoryOverrides.filter((el) => el.id !== entity.id);
			this.hCategoryOverrides.push({
				originalEntity: entity,
				id: entity.id,
				type: entity.type,
			});
			this.handleDiscardHCategoryOverride();
		},
	},
};
</script>

<style scoped></style>
