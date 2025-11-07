<template>
	<v-card elevation="1" class="mb-4">
		<v-row class="ma-0">
			<v-col class="px-0 pt-0">
				<div class="pa-3">
					<entity-tree-data-table
						ref="tree"
						:entities="treeItems"
						headers-name="treeProductOfferingTemplate"
						entity-type="immutable"
						:actions-level="1"
						show-extended-params
						@expand-node="fetchNestedNew"
						@refreshTreeTableData="fetchNew"
						@openExtendedParams="openExtendedParams"
						@initEditingOfEntity="handleInitEditingOfEntity"
						@initRemovalOfEntity="handleInitRemovalOfEntity"
					>
						<template v-slot:headerActions>
							<div class="d-flex flex-row align-center">
								<entity-creation-button
									permission-type="ProdOfferingCharInvolvement"
									:label="$t('app.label.ADD') + ' ' + $t('app.entity.CHARACTERISTIC')"
									:icon-name="globalIcons.actions.add"
									icon-left
									text
									:parent-entity="productOfferingTemplate"
									allow-add-sub-entity-to-active-parent
									@create="initAddCharInvolvement"
								/>

								<entity-creation-button
									permission-type="ProductOfferingRelation"
									:label="$t('app.label.ADD') + ' ' + $t('app.entity.RELATION')"
									:icon-name="globalIcons.actions.add"
									icon-left
									text
									:parent-entity="productOfferingTemplate"
									allow-add-sub-entity-to-active-parent
									@create="initAddRelation"
								/>
							</div>
						</template>

						<template v-slot:item.name="{ entity }">
							<product-offering-structure-icon-component :item="entity" class="mr-2" />
							<template
								v-if="entity.originalEntity.type === 'ProdOfferingCharInvolvementAvailableValue'"
							>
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
									[
										'ProdOfferingCharInvolvement',
										'ProdOfferingCharInvolvementAvailableValue',
									].includes(entity.type)
								"
							>
								<product-offering-structure-characteristic-details-component
									:entity="entity"
									:involvement-overrides="[]"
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
									:relation-overrides="[]"
								/>
							</template>
						</template>
					</entity-tree-data-table>
				</div>
			</v-col>

			<v-col
				v-if="dndCharacteristics"
				class="pt-0 px-1 smoke"
				cols="4"
				style="border-left: 1px solid lightgrey; margin: 0px !important"
			>
				<prod-offering-characteristics-selection-component
					@select="dropCharacteristicToTree"
					@discard="discardAddCharInvolvement"
				/>
			</v-col>

			<v-col
				v-else-if="dndRelations"
				class="pt-0 px-1 py-3 smoke"
				cols="4"
				style="border-left: 1px solid lightgrey; margin: 0px !important"
			>
				<prod-offering-relation-target-selection-component
					:source-template="productOfferingTemplate"
					@select="dropRelationToTree"
					@discard="discardAddRelation"
				/>
			</v-col>
		</v-row>

		<!--ADD CHAR-->
		<entity-dialog
			v-model="addCharacteristicDialog"
			:width="700"
			entity-type="ProdOfferingCharInvolvement"
			action="add"
			action-title-localization-key="app.label.ADD"
			@close="charInvolvementAddingDiscarded"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<product-offering-template-char-involvement-form-component
					v-if="addCharacteristicDialog"
					:product-offering-template-id="productOfferingTemplateId"
					:input-characteristic-id="charToAddId"
					@poCharInvolvementCreated="charInvolvementCreated"
					@poCharInvolvementDiscarded="charInvolvementAddingDiscarded"
					@update="requestClosureConfirmation(true)"
				/>
			</template>
		</entity-dialog>
		<!--ADD RELATION-->
		<entity-dialog
			v-model="addRelationDialog"
			:width="700"
			entity-type="ProductOfferingRelation"
			action="add"
			action-title-localization-key="app.label.ADD"
			@close="relationAddingDiscarded"
		>
			<entity-form
				v-if="addRelationDialog"
				:input-entity="editingEntity"
				details-fields-name="formProductOfferingRelation"
				entity-repository-name="repoProductOfferingRelation"
				action-override="create"
				:parent-entity-id="productOfferingTemplateId"
				:parent-entity-id-key="'parentTemplateId'"
				:default-values="relationDefaults"
				@entityCreated="relationCreated"
				@actionDiscardCreateEditEntity="relationAddingDiscarded"
			/>
		</entity-dialog>
		<!--EDIT CHAR-->
		<entity-dialog
			v-model="editCharDialog"
			entity-type="ProdOfferingCharInvolvement"
			action="edit"
			@close="handleDiscardEditing"
		>
			<template v-if="editCharDialog">
				<product-offering-template-char-involvement-details-form-component
					v-if="editingEntity.type === 'ProdOfferingCharInvolvement'"
					:input-entity="editingEntity"
					:product-offering-template-id="productOfferingTemplateId"
					:available-values="availableValues[editingEntity.id]"
					action-override="edit"
					@involvementSaved="charInvolvementSaved"
					@discard="handleDiscardEditing"
				/>
			</template>
		</entity-dialog>
		<!--EDIT RELATION-->
		<entity-dialog
			v-model="editRelationDialog"
			entity-type="ProductOfferingRelation"
			action="edit"
			@close="handleDiscardEditing"
		>
			<template v-if="editRelationDialog">
				<entity-form
					v-if="editingEntity.type === 'ProductOfferingRelation'"
					:input-entity="editingEntity"
					details-fields-name="formProductOfferingRelation"
					entity-repository-name="repoProductOfferingRelation"
					:action-override="relationAction"
					:parent-entity-id="productOfferingTemplateId"
					:parent-entity-id-key="'parentTemplateId'"
					@entitySaved="relationSaved"
					@actionDiscardCreateEditEntity="handleDiscardEditing"
				/>
			</template>
		</entity-dialog>
		<!--DELETE-->
		<entity-delete
			v-if="entityDeleteDialog"
			:entity-delete-dialog="entityDeleteDialog"
			:entity="entityToDelete"
			:entity-repository-name="entityDeletionRepo"
			@disapprove-deletion="handleDiscardEntityDeletion"
			@entityDeleted="handleEntityDeleted"
		/>
		<!--EXT PARAMS-->
		<entity-dialog
			v-model="extendedParamsDialog"
			:width="900"
			:title="$t('app.label.EXTENDED_PARAMS')"
			content-class="py-0 px-5"
			@close="closeExtendedParamsDialog"
		>
			<template v-if="extendedParamsEntity">
				<entity-extensions-management
					:input-entity="extendedParamsEntity"
					:entity-repository-name="extendedParamsEntityRepositoryName"
					:card-wrapper="false"
					local-refresh
					:parent-id="extendedParamsEntityParentId"
				/>
			</template>
		</entity-dialog>
	</v-card>
</template>

<script>
import { mapGetters } from 'vuex';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import EntityForm from '../../commons/EntityForm';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import icons from '@/utils/mixins/icons/icons-configuration';
import EntityDelete from '../../commons/EntityDelete';
import ProductOfferingTemplateCharInvolvementFormComponent from '../characteristic-involvement/ProductOfferingTemplateCharInvolvementFormComponent';
import EntityCreationButton from '../../commons/EntityCreationButton';
import ProductOfferingTemplateCharInvolvementDetailsFormComponent from '../characteristic-involvement/ProductOfferingTemplateCharInvolvementDetailsFormComponent';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import EntityDialog from '../../commons/EntityDialog';
import EntityExtensionsManagement from '../../commons/EntityExtensionsManagement';
import { TreeManagement } from '@/utils/TreeManagement';
import { i18n } from '@/plugins/vuetify';
import EntityTreeDataTable from '@/components/commons/EntityTreeDataTable';
import EntityValueRender from '@/components/commons/EntityValueRender';
import ProductOfferingStructureIconComponent from '@/components/product-offering/offering-structure/tree-components/ProductOfferingStructureIconComponent';
import ProductOfferingStructureCharacteristicDetailsComponent from '@/components/product-offering/offering-structure/tree-components/ProductOfferingStructureCharacteristicDetailsComponent';
import ProductOfferingStructureRelationDetailsComponent from '@/components/product-offering/offering-structure/tree-components/ProductOfferingStructureRelationDetailsComponent';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import cloneDeep from 'lodash-es/cloneDeep';
import ProdOfferingCharacteristicsSelectionComponent from '@/components/product-offering-template/components/structure/ProdOfferingCharacteristicsSelectionComponent';
import ProdOfferingRelationTargetSelectionComponent from '@/components/product-offering-template/components/structure/ProdOfferingRelationTargetSelectionComponent';

export default {
	name: 'ProductOfferingTemplateStructureComponent',
	components: {
		ProdOfferingRelationTargetSelectionComponent,
		ProdOfferingCharacteristicsSelectionComponent,
		ProductOfferingStructureRelationDetailsComponent,
		ProductOfferingStructureCharacteristicDetailsComponent,
		ProductOfferingStructureIconComponent,
		EntityValueRender,
		EntityTreeDataTable,
		EntityDialog,
		EntityCreationButton,
		EntityForm,
		EntityDelete,
		EntityExtensionsManagement,
		ProductOfferingTemplateCharInvolvementFormComponent,
		ProductOfferingTemplateCharInvolvementDetailsFormComponent,
	},
	mixins: [globalFetchMixin, icons, EntitySelectionFetchMode],
	props: {
		productOfferingTemplate: {
			type: Object,
			required: true,
		},
		productOfferingTemplateId: {
			type: String,
			required: true,
		},
		productOfferingTemplateChangeRequestId: {
			type: String,
			required: true,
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
			tree: [],
			treeItems: [],
			items: [],
			activeNodes: [],
			defaultCharInvolvementValueIds: {},
			availableValues: {},
			editingEntity: null,
			relationAction: 'edit',
			charInvolvementAction: 'edit',
			showAttributes: false,
			templateChangeRequest: null,
			loadingTree: false,
			tempDeleteEntity: null,
			addCharacteristicDialog: false,
			addRelationDialog: false,
			entityToDelete: null,
			entityDeletionRepo: null,
			entityDeleteDialog: false,
			subscription: null,
			extendedParamsDialog: false,
			extendedParamsEntity: null,
			extendedParamsEntityRepositoryName: null,
			extendedParamsEntityParentId: null,
			dndCharacteristics: false,
			charToAdd: [],
			charToAddId: null,
			charSearch: null,
			dndRelations: false,
			relationToAdd: [],
			relationToAddId: null,
			relationSearch: null,
			relationDefaults: null,
			editCharDialog: false,
			editRelationDialog: false,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
			getSelectedChangeRequest: 'getSelectedChangeRequest',
			getChangeRequestById: 'getChangeRequestById',
		}),
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
		computedSelectionFetchMode() {
			return this.calculateNestedEntitySelectionFetchMode(this.productOfferingTemplate)
				.selectionFetchMode;
		},
		computedSelectionFetchModeId() {
			return this.calculateNestedEntitySelectionFetchMode(this.productOfferingTemplate)
				.selectionFetchModeId;
		},
	},
	watch: {
		productOfferingTemplateId() {
			this.editingEntity = null;
			this.fetchNew();
		},
		productOfferingTemplate: {
			handler() {
				this.editingEntity = null;
				this.fetchNew();
			},
			deep: true,
		},
	},
	created() {
		this.subscription = this.$store.subscribe((mutation, state) => {
			if (mutation.type === 'catalog/setFetchMode') {
				this.editingEntity = null;
				this.fetchNew();
			}
		});
	},
	mounted() {
		this.editingEntity = null;
		this.fetchNew();
	},
	deactivated() {
		this.discardAddRelation();
		this.discardAddCharInvolvement();
		this.handleDiscardEditing();
		this.handleDiscardEntityDeletion();
	},
	methods: {
		fetchNew() {
			this.treeItems = [];

			let template = {};
			template.id = this.productOfferingTemplate.id;
			template.name = this.productOfferingTemplate.name;
			template.type = this.productOfferingTemplate.type;
			template.changeRequestId = this.productOfferingTemplate.changeRequestId;
			template['originalEntity'] = this.productOfferingTemplate;

			RepositoryFactory.get('repoTree')
				.getTreeElement(
					this.productOfferingTemplate.id,
					'ProductOfferingTemplate',
					1,
					this.computedSelectionFetchMode,
					this.computedSelectionFetchModeId,
					'template'
				)
				.then((response) => {
					this.treeItems.push({
						key: template.id,
						data: template,
						children:
							response?.data?.children?.length > 0
								? this.processChildren(response.data.children, 1)
								: [],
						level: 0,
						leaf: false,
						id: template.id,
					});

					this.$nextTick(() => {
						this.$refs?.tree?.expandAll();
					});
				});
		},
		fetchNestedNew(nestedElement) {
			RepositoryFactory.get('repoTree')
				.getTreeElement(
					nestedElement.data.id,
					nestedElement.data.type,
					1,
					this.computedSelectionFetchMode,
					this.computedSelectionFetchModeId,
					'template'
				)
				.then((response) => {
					if (response.data?.children?.length > 0) {
						nestedElement.children = this.processChildren(
							response.data.children,
							nestedElement?.level !== null && nestedElement?.level !== undefined
								? nestedElement.level + 1
								: null
						);
					}
				});
		},
		processChildren(children, level) {
			return children.map((el) => {
				let leaf = false;
				if (['ProdOfferingCharInvolvementAvailableValue'].includes(el.type)) {
					leaf = true;
				}

				if (el.type === 'ProdOfferingCharInvolvement') {
					leaf = !this.isListCharacteristic(el?.['originalEntity']?.['prodOfferingCharId']);
				}

				return {
					key: el.id,
					data: el,
					children: [],
					leaf: leaf,
					level: level,
					id: el.id,
				};
			});
		},
		isListCharacteristic(id) {
			let characteristic = this.getStoreReferenceValue('ProductOfferingCharacteristic', id);
			return !!characteristic?.['isList'];
		},
		// CREATE RELATION
		initAddRelation() {
			this.discardAddCharInvolvement();
			this.dndRelations = true;
		},
		dropRelationToTree(event) {
			if (event.id) {
				if (event.type === 'ProductOfferingTemplate') {
					let tempRel = TreeManagement.lookupTreeNodeByOriginalEntity(
						this.items,
						event.id,
						'childTemplateId'
					);

					if (tempRel) {
						EventBus.$emit('global-warning', 'Relation for selected Product is already added');
						return;
					}

					this.relationDefaults = {
						childTemplateId: event.id,
						name: event.name,
					};
				} else if (event.type === 'ProductOfferingHierarchicalCategory') {
					let tempRel = TreeManagement.lookupTreeNodeByOriginalEntity(
						this.items,
						event.id,
						'hierarchicalCategoryId'
					);

					if (tempRel) {
						EventBus.$emit(
							'global-warning',
							'Relation for selected Product Category is already added'
						);
						return;
					}

					this.relationDefaults = {
						hierarchicalCategoryId: event.id,
						name: event.name,
						productOfferingRelationType: 'O2C',
					};
				}
			}

			this.addRelationDialog = true;
		},
		discardAddRelation() {
			this.dndRelations = false;
			this.relationToAdd = [];
			this.relationToAddId = null;
		},
		relationCreated(event) {
			this.addRelationDialog = false;
			this.relationToAdd = null;
			TreeManagement.addNodeByParentId(
				this.treeItems,
				{
					key: event.id,
					data: {
						id: event.id,
						type: event.type,
						originalEntity: event,
					},
					level: 1,
					children: [],
					leaf: false,
					id: event.id,
					type: event.type,
				},
				this.productOfferingTemplate.id,
				true,
				'children',
				'key'
			);
			this.notifyChange();
		},
		relationAddingDiscarded() {
			this.relationToAddId = null;
			this.relationToAdd = [];
			this.relationDefaults = null;
			this.addRelationDialog = false;
		},
		// CREATE CHARACTERISTIC INVOLVEMENTS
		initAddCharInvolvement() {
			this.discardAddRelation();
			this.dndCharacteristics = true;
			this.dndRelations = false;
		},
		dropCharacteristicToTree(event) {
			this.charToAddId = event.id;
			this.addCharacteristicDialog = true;
		},
		discardAddCharInvolvement() {
			this.dndCharacteristics = false;
			this.charToAdd = [];
			this.charToAddId = null;
		},
		charInvolvementCreated(event) {
			this.addCharacteristicDialog = false;
			this.charToAdd = null;
			TreeManagement.addNodeByParentId(
				this.treeItems,
				{
					key: event.id,
					data: {
						id: event.id,
						changeRequestId: event.changeRequestId,
						type: event.type,
						originalEntity: event,
					},
					level: 1,
					children: [],
					leaf: false,
					id: event.id,
					type: event.type,
				},
				this.productOfferingTemplate.id,
				true,
				'children',
				'key'
			);
			this.notifyChange();
		},
		charInvolvementAddingDiscarded() {
			this.charToAddId = null;
			this.charToAdd = [];
			this.addCharacteristicDialog = false;
		},
		// EDITING
		handleInitEditingOfEntity(event) {
			if (event.type === 'ProductOfferingRelation') {
				this.editRelation(event);
				this.editRelationDialog = true;
			} else if (event.type === 'ProdOfferingCharInvolvement') {
				this.initEditCharInvolvement(event);
			}
		},
		handleDiscardEditing() {
			this.editRelationDialog = false;
			this.editCharDialog = false;
			this.editingEntity = null;
		},
		// RELATION
		editRelation(relation) {
			this.relationAction = 'edit';
			this.editingEntity = null;
			this.editingEntity = Object.assign({}, relation['originalEntity']);
			delete this.editingEntity['children'];
		},
		relationSaved(event) {
			this.editRelationDialog = false;
			this.editingEntity = null;
			let node = TreeManagement.lookupTreeNode(this.treeItems, event.id, 'children', 'key');
			if (node) {
				node.data['originalEntity'] = cloneDeep(event);
			}
			this.notifyChange();
		},
		// CHARACTERISTIC INVOLVEMENTS
		initEditCharInvolvement(involvement) {
			this.editingEntity = cloneDeep(involvement?.['originalEntity']);
			if (!this.isListCharacteristic(this.editingEntity.prodOfferingCharId)) {
				this.editCharDialog = true;
				return;
			}
			if (this.availableValues[this.editingEntity.id]) {
				this.editCharDialog = true;
				return;
			}
			this.globalFetchWrapper(
				'repoProdOfferingCharInvolvementAvailableValue',
				this.editingEntity.id
			)
				.then((response) => {
					let vals = response.data.map((item) => item.valueUse);
					this.$set(this.availableValues, this.editingEntity.id, vals);
					this.editCharDialog = true;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		charInvolvementSaved(event) {
			this.editCharDialog = false;
			this.editingEntity = null;
			let node = TreeManagement.lookupTreeNode(this.treeItems, event.id, 'children', 'key');
			if (node) {
				node.data['originalEntity'] = cloneDeep(event);
			}
			this.notifyChange();
		},
		// EXTENDED PARAMS
		openExtendedParams(entity) {
			this.extendedParamsEntity = entity;
			this.extendedParamsDialog = true;
			if (entity.type === 'ProdOfferingCharInvolvement') {
				this.extendedParamsEntityRepositoryName = 'repoProdOfferingCharInvolvement';
				this.extendedParamsEntityParentId = this.productOfferingTemplate.id;
			} else if (entity.type === 'ProductOfferingRelation') {
				this.extendedParamsEntityRepositoryName = 'repoProductOfferingRelation';
				this.extendedParamsEntityParentId = this.productOfferingTemplate.id;
			}
		},
		closeExtendedParamsDialog() {
			this.extendedParamsEntity = null;
			this.extendedParamsDialog = false;
			this.extendedParamsEntityRepositoryName = null;
			this.extendedParamsEntityParentId = null;
		},
		// REMOVAL
		handleInitRemovalOfEntity(event) {
			this.entityToDelete = event?.['originalEntity'];
			this.entityDeletionRepo = TypeMetaFactory.getRepoName(event.type);
			this.entityDeleteDialog = true;
			if (event.type === 'ProductOfferingRelation') {
			} else if (event.type === 'ProdOfferingCharInvolvement') {
			}
		},
		handleDiscardEntityDeletion() {
			this.entityDeleteDialog = false;
			this.entityDeletionRepo = null;
			this.entityToDelete = null;
		},
		handleEntityDeleted(event) {
			TreeManagement.deleteNode(this.treeItems, { key: event.id }, 'children', 'key');
			this.handleDiscardEntityDeletion();
			this.notifyChange();
		},
		// OTHER
		globalFetchWrapper(repositoryName, parentId) {
			return this.globalFetch(
				repositoryName,
				this.computedSelectionFetchMode,
				this.computedSelectionFetchModeId,
				parentId
			);
		},
		getAttributes(item) {
			let entity = item['originalEntity'];
			let result = [];
			if (entity['isCommon']) {
				result.push(i18n.t('app.label.COMMON'));
			}
			if (entity['isConstant']) {
				result.push(i18n.t('app.label.CONSTANT'));
			}
			if (entity['isMandatory']) {
				result.push(i18n.t('app.label.MANDATORY'));
			}
			if (entity['isModifiable']) {
				result.push(i18n.t('app.label.MODIFIABLE'));
			}
			if (entity['isPriceImpacting']) {
				result.push(i18n.t('app.label.PRICE_IMPACTING'));
			}
			if (entity['isVisible']) {
				result.push(i18n.t('app.label.VISIBLE'));
			}
			return result;
		},
		notifyChange() {
			this.$emit('entityChanged');
		},
	},
};
</script>

<style scoped></style>
