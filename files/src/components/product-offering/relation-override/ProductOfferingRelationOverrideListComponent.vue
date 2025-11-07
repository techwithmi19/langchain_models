<template>
	<div v-frag>
		<entity-data-table
			entity-headers-name="headersProdOfferingRelationOverride"
			:entities="overrides"
			:entity-temporal="true"
			:search="search"
			:no-padding="true"
			:loading="loading"
			disable-router-link
			fetch-references
			entity-type="temporal"
			auto-inject-common-fields
			auto-inject-actions
			:custom-actions="computedActions"
			@initEditingOfEntity="editEntity"
			@refreshDataTableData="fetchOverrides"
			@initRemovalOfEntity="initRemovalOfEntity"
			@openExtendedParams="openExtendedParams"
		>
			<template v-slot:tableHeader>
				<v-row>
					<v-col class="py-0 d-flex flex-row align-center">
						<entity-creation-button
							label="New Relation Override"
							:parent-entity-change-request-id="productOffering.changeRequestId"
							:parent-entity="productOffering"
							permission-type="ProdOfferingRelationOverride"
							allow-add-sub-entity-to-active-parent
							@create="createNewEntity"
						/>
					</v-col>
				</v-row>
			</template>
		</entity-data-table>

		<entity-dialog
			v-model="entityCreateEditDialog"
			details-fields-name="formProdOfferingRelationOverride"
			:title="computedDialogName"
			@close="discardEntityDetailsDialog"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<entity-form
					v-if="!destroyCreateEditForm"
					ref="mainForm"
					details-fields-name="formProdOfferingRelationOverride"
					:action-override="actionOverride"
					:input-entity="tempEntity"
					permission-type="ProdOfferingRelationOverride"
					:dynamic-hide-function="relationOverrideHideFunction"
					@entityCreationDelegate="entityCreate"
					@entitySavingDelegateDelta="entitySave"
					@actionDiscardCreateEditEntity="discardEntityDetailsDialog"
					@entity-updated="requestClosureConfirmation(true)"
				/>
			</template>
		</entity-dialog>

		<entity-delete
			:entity-delete-dialog="entityDeleteDialog"
			:entity="tempDeleteEntity"
			entity-short-name="Relation Override"
			entity-repository-name="repoProdOfferingRelationOverride"
			:parent-entity-id="tempDeleteEntity ? tempDeleteEntity.parentProductOfferingId : null"
			@disapprove-deletion="entityDeleteDialog = false"
			@entityDeleted="entityDeleted"
		/>

		<entity-dialog
			v-model="extendedParamsDialog"
			width="50vw"
			:title="$t('app.label.EXTENDED_PARAMS')"
			@close="closeExtendedParamsDialog"
		>
			<entity-extensions-management
				:input-entity="extendedParamsEntity"
				local-refresh
				entity-repository-name="repoProdOfferingRelationOverride"
				:parent-id="productOffering.id"
				:card-wrapper="false"
			/>
		</entity-dialog>
		<entity-dialog
			v-if="selectedRelation"
			v-model="showProperties"
			:title="`${$t('app.label.RELATION_OVERRIDE_PROPERTIES')}`"
			:width="1000"
			@close="showProperties = false"
		>
			<template v-slot:default="{}">
				<product-offering-relation-override-property-list-component
					:input-entity="selectedRelation"
					:card-wrapper="false"
					local-refresh
					class="mt-4"
				/>
			</template>
		</entity-dialog>
	</div>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import { EventBus } from '@/plugins/event-bus';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import { mapGetters, mapState } from 'vuex';
import EntityDataTable from '../../commons/EntityDataTable';
import EntityDelete from '../../commons/EntityDelete';
import EntityExtensionsManagement from '../../commons/EntityExtensionsManagement';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityCreationButton from '@/components/commons/EntityCreationButton';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import ProductOfferingRelationOverridePropertyListComponent from '@/components/product-offering/relation-override/ProductOfferingRelationOverridePropertyListComponent';

export default {
	name: 'ProductOfferingRelationOverrideListComponent',
	components: {
		ProductOfferingRelationOverridePropertyListComponent,
		EntityForm,
		EntityDialog,
		EntityDataTable,
		EntityDelete,
		EntityCreationButton,
		EntityExtensionsManagement,
	},
	mixins: [globalFetchMixin],
	props: {
		productOffering: {
			type: Object,
			required: true,
		},
	},

	data() {
		return {
			relationOverrideHideFunction: function (field, action, entity, entityDelta) {
				if (action !== 'create') {
					if (field.value === 'overrideProperties[0].cardinalityMin') {
						return true;
					}
					if (field.value === 'overrideProperties[0].cardinalityMax') return true;
					if (field.value === 'overrideProperties[0].cardinalityDefault') return true;
					if (field.value === 'overrideProperties[0].defaultDisplayOrder') return true;
				}
				if (field.value === 'overrideProperties[0].effectiveStartDate') return true;
				return false;
			},

			showProperties: false,
			selectedRelation: null,
			entityDeleteDialog: false,
			overrides: [],
			overrideContextKeys: [],
			loading: false,
			search: '',
			tempDeleteEntity: null,
			extendedParamsDialog: false,
			extendedParamsEntity: null,
			entityRepositoryName: 'overrideContextKeySubRelationOverride',
			entityCreateEditDialog: false,
			actionOverride: 'view',
			destroyCreateEditForm: true,
			tempEntity: null,
			contextKey: null,
		};
	},
	computed: {
		...mapState('catalog', ['fetchMode', 'fetchModeId', 'references']),
		...mapState('versioning', ['selectedChangeRequest']),
		...mapGetters('versioning', ['getChangeRequestById']),
		computedActions() {
			return [
				{
					type: 'create',
					action: 'create',
					visible: true,
					icon: this.globalIcons.productOfferingRelation.properties,
					disable: true,
					label: this.$t('app.label.PROPERTIES'),
					disableFunction: (_) => {
						return null;
					},
					actionFunction: (entity) => this.handleShowProperties(entity),
				},
			];
		},
		computedDialogName() {
			if (this.actionOverride === 'create') {
				return 'New Product Offering Relation Override';
			} else if (this.actionOverride === 'edit') {
				return 'Edit Product Offering Relation Override';
			}
			return '';
		},
		computedDefaultValues() {
			return {
				overrideContextKeyId: this.contextKey,
			};
		},
	},
	watch: {
		productOffering: {
			handler(value) {
				if (value) {
					this.fetchOverrides();
				}
			},
			deep: true,
		},
		selectedChangeRequest: {
			handler(value) {
				if (value) {
					this.fetchContextKey();
				} else {
					this.contextKey = null;
				}
			},
			deep: true,
		},
	},
	created() {
		this.$store.subscribe((mutation, state) => {
			if (mutation.type === 'catalog/setFetchMode') {
				this.fetchOverrides();
			}
		});
	},
	deactivated() {
		this.extendedParamsDialog = false;
		this.entityCreateEditDialog = false;
		this.destroyCreateEditForm = true;
	},
	mounted() {
		this.fetchOverrides();
		if (this.selectedChangeRequest) {
			this.fetchContextKey();
		}
	},
	methods: {
		handleShowProperties(entity) {
			this.selectedRelation = Object.assign({}, entity);
			this.showProperties = true;
		},
		entityCreate(value) {
			if (value['overrideContextKeyId']) {
				this.createProductOfferingRelationOverride(value);
			} else {
				if (this.contextKey) {
					value['overrideContextKeyId'] = this.contextKey.id;
					this.createProductOfferingRelationOverride(value);
				} else {
					let tempContextKey = {
						name: `Context Key for ${this.productOffering.name}`,
						productOfferingId: this.productOffering.id,
					};
					RepositoryFactory.get('repoOverrideContextKey')
						.create(tempContextKey)
						.then((responseContextKey) => {
							EventBus.$emit(
								'global-info',
								`Context Key created for Product Offering ${this.productOffering.name} with ID: [${responseContextKey.data.id}]`
							);
							this.$emit('contextKeyCreated', responseContextKey.data);
							value['overrideContextKeyId'] = responseContextKey.data.id;
							this.createProductOfferingRelationOverride(value);
						})
						.catch((error) => {
							EventBus.$emit('global-error', error);
						});
				}
			}
		},
		entitySave(value) {
			this.editProductOfferingRelationOverride(value);
		},
		createProductOfferingRelationOverride(value) {
			RepositoryFactory.get('repoProdOfferingRelationOverride')
				.create(value, value['parentProductOfferingId'])
				.then((_) => {
					this.fetchOverrides();
					this.discardEntityDetailsDialog();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		editProductOfferingRelationOverride(value) {
			RepositoryFactory.get('repoProdOfferingRelationOverride')
				.update(value.entity.id, value.patch, value.entity['parentProductOfferingId'])
				.then((_) => {
					this.fetchOverrides();
					this.discardEntityDetailsDialog();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		fetchContextKey() {
			RepositoryFactory.get('repoProductOfferingContextKey')
				.getReferenceList({
					parentId: this.productOffering.id,
				})
				.then((response) => {
					this.contextKey = response.data[0];
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		createNewEntity() {
			this.actionOverride = 'create';
			this.destroyCreateEditForm = false;
			this.entityCreateEditDialog = true;
		},
		editEntity(entity) {
			this.actionOverride = 'edit';
			this.tempEntity = Object.assign({}, entity);
			this.destroyCreateEditForm = false;
			this.entityCreateEditDialog = true;
		},
		discardEntityDetailsDialog() {
			this.entityCreateEditDialog = false;
			this.destroyCreateEditForm = true;
			this.tempEntity = null;
		},
		globalFetchWrapper(repositoryName, parentId) {
			if (this.selectionFetchMode) {
				return this.globalFetch(
					repositoryName,
					this.selectionFetchMode,
					this.selectionFetchModeId,
					parentId
				);
			} else {
				return this.globalFetch(repositoryName, this.fetchMode, this.fetchModeId, parentId);
			}
		},
		fetchOverrides() {
			if (this.productOffering) {
				this.loading = true;

				this.globalFetchWrapper('repoProductOfferingContextKey', this.productOffering.id)
					.then((responseKeys) => {
						this.overrideContextKeys = responseKeys.data;
						this.loading = false;
						this.overrides = [];
						if (responseKeys.data && responseKeys.data.length > 0) {
							responseKeys.data.forEach((el) => {
								this.globalFetchWrapper('repoOverrideContextKeySubRelationOverride', el.id)
									.then((responseItems) => {
										if (responseItems.data && responseItems.data.length > 0) {
											responseItems.data.forEach((item) => {
												//	item['overrideContextKey'] = el;
												this.overrides.push(item);
											});
										}
									})
									.catch((error) => {
										EventBus.$emit('global-error', error);
									});
							});
						}
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			}
		},
		initRemovalOfEntity(entity) {
			this.entityDeleteDialog = true;
			this.tempDeleteEntity = Object.assign({}, entity);
		},
		openExtendedParams(entity) {
			this.extendedParamsDialog = true;
			this.extendedParamsEntity = Object.assign({}, entity);
		},
		closeExtendedParamsDialog() {
			this.extendedParamsDialog = false;
			this.extendedParamsEntity = Object.assign({}, {});
		},

		entityDeleted() {
			this.entityDeleteDialog = false;
			this.notifyChange();
		},
		notifyChange() {
			this.$emit('product-offering-configuration-changed');
		},
	},
};
</script>

<style scoped></style>
