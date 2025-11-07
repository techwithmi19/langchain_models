<template>
	<v-card elevation="1">
		<div class="d-flex flex-row align-center pa-3">
			<entity-creation-button
				permission-type="PromotionGroup"
				button-name="Add"
				:icon-name="globalIcons.actions.add"
				icon-left
				content-class="mr-2"
				@create="createEntity"
			/>
			<v-btn depressed small text class="text--secondary" @click="changeVersionVisibilityState">
				{{ versionVisibility ? $t('app.label.HIDE_VERSION') : $t('app.label.SHOW_VERSIONS') }}
			</v-btn>
			<v-spacer />
			<entity-data-table-search @input="search = $event">
				<template v-slot:search-chips>
					<tooltip-button-wrapper :message="$t('app.label.REFRESH')">
						<entity-data-table-search-chip :icon="globalIcons.refresh" @click="fetch" />
					</tooltip-button-wrapper>
				</template>
			</entity-data-table-search>
		</div>
		<v-divider />

		<v-row class="pa-0 ma-0">
			<v-col class="px-0 pt-0 pb-2 ma-0">
				<v-treeview
					ref="tree"
					:items="tree"
					:search="search"
					class="body-2"
					item-key="uniqueId"
					item-text="name"
					open-on-click
					return-object
					:load-children="fetchNested"
					@update:active="editItem"
				>
					<template v-slot:label="{ item }">
						<div class="d-flex flex-row align-center">
							<entity-value-render
								:entity="item"
								:definition="{ value: 'name', type: 'text', link: true }"
							/>
							<entity-id-field
								:entity-id="item.id"
								:hide-full-id="true"
								color="grey"
								class="mx-1"
							/>
							<template v-if="versionVisibility">
								<v-chip small class="mx-1">{{ `${item.version}` }}</v-chip>
							</template>
							<div :key="`${constraintRenderingKey}${item.id}`">
								<v-chip
									v-if="
										item['type'] === 'PromotionToPromotionGroup' &&
										item['promotion'] &&
										item['promotion']['promotionPriority'] !== null &&
										item['promotion']['promotionPriority'] !== undefined
									"
									color="blue"
									dark
									small
								>
									{{
										$t('app.label.PRIORITY', {
											value: item['promotion']['promotionPriority'],
										})
									}}
								</v-chip>

								<v-chip
									v-if="
										promoGroupConstraints[item.id] &&
										promoGroupConstraints[item.id][0]['maxAppliedPromotionGroups']
									"
									:key="`${constraintRenderingKey}${promoGroupConstraints[item.id][0]['id']}_1`"
									small
									dark
									color="green"
									class="mx-1"
								>
									{{
										$t('app.entity.PROMO_MAX_GROUPS', {
											num: promoGroupConstraints[item.id][0]['maxAppliedPromotionGroups'],
										})
									}}
								</v-chip>
								<v-chip
									v-if="
										promoGroupConstraints[item.id] &&
										promoGroupConstraints[item.id][0]['maxAppliedPromotions']
									"
									:key="`${constraintRenderingKey}${promoGroupConstraints[item.id][0]['id']}_2`"
									small
									dark
									color="green"
									class="mx-1"
								>
									{{
										$t('app.entity.PROMO_MAX_PROMOS', {
											num: promoGroupConstraints[item.id][0]['maxAppliedPromotions'],
										})
									}}
								</v-chip>
							</div>
						</div>
					</template>

					<template v-slot:append="{ item }">
						<v-row class="justify-end mr-1">
							<v-col class="d-flex align-center">
								<template v-if="versionVisibility">
									<versioning-change-request-chips
										:change-request-id="item.changeRequestId"
										display-change-request
									/>
								</template>
								<template v-if="item['lockedByChangeRequestId']">
									<v-chip class="mr-2" small>
										{{
											$t('app.label.LOCKED_BY', {
												name: getChangeRequestById(item['lockedByChangeRequestId'])['name'],
											})
										}}
									</v-chip>
								</template>
							</v-col>
							<v-col
								v-if="item['deletedTimestamp']"
								class="d-flex align-center justify-end"
								cols="auto"
							>
								<v-chip small class="blue-grey darken-1 mr-2" dark>
									{{ $t('app.label.DELETED') }}
								</v-chip>
							</v-col>
							<v-col
								class="d-flex flex-row justify-start align-center flex-grow-1 pr-1"
								style="
									width: 200px !important;
									max-width: 200px !important;
									min-width: 200px !important;
								"
							>
								<template v-if="item.type === 'PromotionGroup'">
									<entity-secure-button
										icon="mdi-link-variant"
										permission-type="Promotion"
										action="update"
										icon-size="20"
										:icon-tooltip-text="$t('app.entity.PROMO_ADD_PROMO_TO_GROUP')"
										class="mr-2"
										:disabled="checkPromotionGroupAllowsToAddPromos(item).disabled"
										:disabled-message="checkPromotionGroupAllowsToAddPromos(item).message"
										@click="initAddPromotionsToGroup(item)"
									/>
									<entity-secure-button
										icon="mdi-code-tags"
										permission-type="PromotionGroup"
										action="update"
										icon-size="20"
										:icon-tooltip-text="$t('app.entity.PROMO_MANAGE_PROMO_GROUP_CONSTRAINTS')"
										class="mr-2"
										@click="initManageConstraints(item)"
									/>
									<entity-secure-button
										icon="mdi-label-percent-outline"
										permission-type="Promotion"
										action="create"
										icon-size="20"
										:icon-tooltip-text="$t('app.entity.PROMO_NEW_PROMO')"
										:disabled="checkPromotionGroupAllowsToAddPromos(item).disabled"
										:disabled-message="checkPromotionGroupAllowsToAddPromos(item).message"
										class="mr-2"
										@click="initCreatePromotion(item)"
									/>
									<entity-management-actions
										:entity="item"
										temporal-entity-allow-delete-only-first-version
										@editDataTableItem="editItem"
										@deleteDataTableItem="deleteItem"
									/>
								</template>
								<template v-else-if="item.type === 'PromotionToPromotionGroup'">
									<entity-secure-button
										icon="mdi-link-variant-off"
										permission-type="PromotionToPromotionGroup"
										action="update"
										icon-size="20"
										:icon-tooltip-text="$t('app.entity.PROMO_REMOVE_PROMO_FROM_GROUP')"
										class="mr-2"
										:disabled="!checkEntityManageableUpdate(item).isManageable"
										:disabled-message="checkEntityManageableUpdate(item).message"
										@click="initRemovePromotionFromGroup(item)"
									/>
								</template>
							</v-col>
						</v-row>
					</template>

					<template v-slot:prepend="{ item }">
						<template v-if="item.type === 'PromotionGroup'">
							<v-icon
								v-if="!item['parentPromotionGroupId']"
								:color="item['deletedTimestamp'] ? 'grey' : 'primary'"
							>
								{{ nodeIcon }}
							</v-icon>
							<v-icon v-else :color="item['deletedTimestamp'] ? 'grey' : 'primary'">
								{{ fieldIcon }}
							</v-icon>
						</template>

						<template v-else>
							<v-icon color="accent">
								{{ globalIcons.label.percentLabel }}
							</v-icon>
						</template>
					</template>
				</v-treeview>
			</v-col>

			<v-col :class="formDialog ? 'd-flex flex-row' : 'd-none'" class="ma-0 pa-0">
				<v-divider vertical />
				<div class="pa-3 flex-grow-1">
					<span class="subtitle-1">{{ $t('app.label.DETAILS') }}</span>
					<promotion-group-form-component
						:input-entity="itemToEdit"
						:action-override="actionOverride"
						:delete-form="!formDialog"
						@actionDiscardCreateEditEntity="actionDiscardCreateEditEntity"
						@entityCreated="entityCreated"
						@entitySaved="entitySaved"
					/>
				</div>
			</v-col>
		</v-row>

		<div v-if="!tree || tree.length === 0" class="text-center py-4 niagara--text">
			{{ $t('app.label.NO_DATA') }}
		</div>

		<entity-delete
			:entity-delete-dialog="deleteDialog"
			:entity="itemToDelete"
			entity-short-name="Promotion Group"
			entity-repository-name="repoPromotionGroup"
			@entityDeleted="deleted"
			@disapprove-deletion="discardDelete"
		/>

		<entity-dialog
			v-model="createPromoDialog"
			details-fields-name="formPromotion"
			:title="$t('app.entity.PROMO_NEW_PROMO')"
			@close="cancelCreatePromotion"
		>
			<entity-form
				v-if="tempPromoGroup"
				details-fields-name="formPromotion"
				action-override="create"
				entity-repository-name="repoPromotion"
				@entityCreated="promotionCreated"
				@actionDiscardCreateEditEntity="cancelCreatePromotion"
			/>
		</entity-dialog>

		<entity-dialog
			v-model="addPromotionToGroupDialog"
			:title="$t('app.entity.PROMO_ADD_PROMO_TO_GROUP')"
			:width="500"
			content-class="px-6 py-4"
			@close="cancelAddPromotionToGroup"
		>
			<entity-reference-field-autocomplete
				v-model="tempPromoList"
				:label="$t('app.entity.PROMOTION')"
				:items="fetchedPromosToAdd"
				multiple
				small-chips
				deletable-chips
				return-object
				:dense="getFormGlobalInputsStyleConfig.dense"
				:filled="getFormGlobalInputsStyleConfig.filled"
				:rounded="getFormGlobalInputsStyleConfig.rounded"
				:outlined="getFormGlobalInputsStyleConfig.outlined"
				:background-color="getFormGlobalInputsStyleConfig.backgroundColor"
				@handleEntityReferenceFieldLookup="fetchPromoToAddToGroup"
			/>

			<entity-secure-button
				permission-type="Promotion"
				action="update"
				:label="$t('app.label.ADD')"
				color="primary"
				@click="addPromotionsToGroup"
			/>
		</entity-dialog>

		<promotion-group-unlink-form-components
			v-if="tempPromo"
			v-model="removePromotionFromGroupDialog"
			:input-entity="tempPromo"
			@promotionUnlinked="removePromotionFromGroup"
			@closeDialog="cancelRemovePromotionFromGroup"
		/>

		<entity-dialog
			v-model="manageConstraintsDialog"
			:title="$t('app.entity.PROMO_MANAGE_PROMO_GROUP_CONSTRAINTS')"
			:width="850"
			@close="cancelManageConstraints"
		>
			<entity-form
				v-if="tempPromoGroup"
				details-fields-name="formPromotionGroupConstraint"
				entity-repository-name="repoPromotionGroupConstraint"
				:action-override="manageConstraintsAction"
				:input-entity="tempPromoGroupConstraint"
				:parent-entity-id="tempPromoGroup.id"
				parent-entity-id-key="promotionGroupId"
				@entityCreated="constraintCreated"
				@entitySaved="constraintUpdated"
				@entityDeleted="constraintDeleted"
				@actionDiscardCreateEditEntity="cancelManageConstraints"
			/>
		</entity-dialog>
	</v-card>
</template>

<script>
import icons from '@/utils/mixins/icons/icons-configuration';
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';

import EntityForm from '../commons/EntityForm';
import EntityDelete from '../commons/EntityDelete';
import EntityIdField from '../commons/EntityIdField';
import EntityCreationButton from '../commons/EntityCreationButton';
import EntityManagementActions from '../commons/EntityManagementActions';
import VersioningChangeRequestChips from '../commons/VersioningChangeRequestChips';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { ManageableEntityChecker } from '@/utils/ManageableEntityChecker';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import EntityValueRender from '@/components/commons/EntityValueRender';
import { TreeManagement } from '@/utils/TreeManagement';
import PromotionGroupUnlinkFormComponents from '@/components/promotion-group/components/PromotionGroupUnlinkFormComponents';
import PromotionGroupFormComponent from '@/components/promotion-group/components/PromotionGroupFormComponent';
import EntityDataTableSearch from '@/components/commons/EntityDataTableSearch';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper';
import EntityDataTableSearchChip from '@/components/commons/EntityDataTableSearchChip';

export default {
	name: 'PromotionGroupListComponent',
	components: {
		EntityDataTableSearchChip,
		TooltipButtonWrapper,
		EntityDataTableSearch,
		PromotionGroupFormComponent,
		PromotionGroupUnlinkFormComponents,
		EntityValueRender,
		EntityReferenceFieldAutocomplete,
		EntityDialog,
		EntitySecureButton,
		EntityForm,
		EntityDelete,
		EntityIdField,
		EntityCreationButton,
		EntityManagementActions,
		VersioningChangeRequestChips,
	},
	mixins: [globalFetchMixin, icons],
	props: {
		hideTitle: Boolean,
	},
	data: () => ({
		tree: [],
		search: null,
		openAll: false,
		itemToEdit: null,
		formDialog: false,
		subscription: null,
		deleteDialog: false,
		itemToDelete: null,
		actionOverride: 'create',
		versionVisibility: false,
		promoGroupConstraints: {},
		promoGroupPromos: {},
		removePromotionFromGroupDialog: false,
		addPromotionToGroupDialog: false,
		tempPromo: null,
		fetchedPromosToAdd: [],
		tempPromoList: [],
		tempPromoGroup: null,
		createPromoDialog: false,
		manageConstraintsDialog: false,
		manageConstraintsAction: 'create',
		tempPromoGroupConstraint: null,
		constraintRenderingKey: Math.random(),
	}),
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
			getChangeRequestById: 'getChangeRequestById',
		}),
		...mapGetters('applicationState', {
			getFormGlobalInputsStyleConfig: 'getFormGlobalInputsStyleConfig',
		}),
		nodeIcon: function () {
			return this.globalIcons.promotionGroup.header;
		},
		fieldIcon: function () {
			return this.globalIcons.promotionGroup.field;
		},
	},
	created() {
		this.subscription = this.$store.subscribe((mutation, state) => {
			if (mutation.type === 'catalog/setFetchMode') {
				this.fetch();
			}
		});
	},
	beforeDestroy() {
		this.subscription();
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			this.tree = [];

			this.globalFetch('repoPromotionGroup', this.getFetchMode, this.getFetchModeId, null, 'root')
				.then((response) => {
					let items = response.data;
					let promises = [];

					items.forEach((item) => {
						item['children'] = [];
						item['uniqueId'] = `${item.id}_${item['version']}`;
						promises.push(this.fetchPromoGroupConstraints(item));
					});

					Promise.all(promises).then((_) => {
						this.tree = items;
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		fetchNested(node) {
			return new Promise((resolve, reject) => {
				let promises = [];
				promises.push(
					RepositoryFactory.get('repoPromotionGroup').get(
						node.id,
						node.changeRequestId,
						true,
						'children'
					)
				);
				promises.push(
					this.globalFetch(
						'repoPromotionGroupSubPromotionToPromotionGroup',
						this.getFetchMode,
						this.getFetchModeId,
						node.id
					)
				);

				Promise.all(promises)
					.then((response) => {
						let groupConstraintPromises = [];

						if (response[0].data && response[0].data.length > 0) {
							let items = response[0].data;

							items.forEach((el) => {
								el['children'] = [];
								el['uniqueId'] = `${el.id}_${el['version']}`;
								groupConstraintPromises.push(this.fetchPromoGroupConstraints(el));
							});
							node['children'].push(...items);
						}

						if (response[1].data && response[1].data.length > 0) {
							let items = response[1].data;
							items.forEach((el) => {
								el['uniqueId'] = `${el.id}_${el['version']}`;
								el['name'] = el?.promotion?.name;
								//TODO: add promo names here
							});
							node['children'].push(...items);
						}

						if (groupConstraintPromises.length > 0) {
							Promise.all(groupConstraintPromises).then((_) => {
								resolve();
							});
						} else {
							resolve();
						}
					})
					.catch((error) => {
						reject(error);
					})
					.finally(() => {});
			});
		},
		fetchPromoGroupConstraints(group) {
			return new Promise((resolve, reject) => {
				this.globalFetch(
					'repoPromotionGroupConstraint',
					this.getFetchMode,
					this.getFetchModeId,
					group.id
				)
					.then((response) => {
						if (response.data && response.data.length > 0) {
							this.promoGroupConstraints = Object.assign(this.promoGroupConstraints, {
								[`${group['id']}`]: response.data,
							});
						}
						resolve();
					})
					.catch((error) => {
						reject(error);
					});
			});
		},
		fetchAllPromosForPromoGroup(group) {
			return this.globalFetch(
				'repoPromotionGroupSubPromotionToPromotionGroup',
				'all',
				null,
				group.id
			);
		},
		changeVersionVisibilityState() {
			this.versionVisibility = !this.versionVisibility;
		},
		createEntity() {
			this.actionOverride = 'create';
			this.itemToEdit = null;
			this.formDialog = true;
		},
		entityCreated(promoGroup) {
			TreeManagement.addNode(this.tree, promoGroup, 'parentPromotionGroupId', true);
			this.formDialog = false;
		},
		editItem(item) {
			this.itemToEdit = Object.assign({}, item);
			this.actionOverride = 'edit';
			this.formDialog = true;
		},
		entitySaved(promoGroup) {
			if (this.itemToEdit['parentPromotionGroupId'] !== promoGroup['parentPromotionGroupId']) {
				TreeManagement.moveNode(this.tree, promoGroup, promoGroup['parentPromotionGroupId']);
			} else {
				TreeManagement.updateNode(this.tree, promoGroup);
			}

			this.itemToEdit = null;
			this.formDialog = false;
		},
		deleteItem(item) {
			this.itemToDelete = Object.assign({}, item);
			this.deleteDialog = true;
		},
		deleted(promoGroup) {
			this.deleteDialog = false;
			this.itemToDelete = null;
			this.tree = TreeManagement.deleteNode(this.tree, promoGroup);
		},
		discardDelete() {
			this.deleteDialog = false;
			this.itemToDelete = null;
		},
		actionDiscardCreateEditEntity() {
			if (this.actionOverride === 'edit') {
				this.itemToEdit = null;
				this.actionOverride = 'create';
			}
			this.formDialog = false;
		},
		checkEntityManageableUpdate(entity) {
			let result = ManageableEntityChecker.checkEntityManageable(entity, 'update');
			return result;
		},
		initCreatePromotion(promotionGroup) {
			this.tempPromoGroup = promotionGroup;
			this.createPromoDialog = true;
		},
		cancelCreatePromotion() {
			this.tempPromoGroup = null;
			this.createPromoDialog = false;
		},
		promotionCreated(promo) {
			RepositoryFactory.get('repoPromotionToPromotionGroup')
				.create({
					promotionId: promo.id,
					promotionGroupId: this.tempPromoGroup.id,
				})
				.then((response) => {
					let child = response.data; //PromoToGroup
					child['name'] = promo['name'];
					child['promotion'] = promo;

					this.tempPromoGroup.children.push(child);
					this.cancelCreatePromotion();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally((_) => {});
		},
		initAddPromotionsToGroup(promotionGroup) {
			this.addPromotionToGroupDialog = true;
			this.fetchPromoToAddToGroup(promotionGroup);
		},
		fetchPromoToAddToGroup(promotionGroup) {
			RepositoryFactory.get('repoPromotion')
				.getMergedByCRId({
					changeRequestId: this.getSelectedChangeRequest.id,
				})
				.then((response) => {
					this.fetchedPromosToAdd = response.data.filter((el) => {
						return (
							!el.promotionGroupId &&
							(!el.lockedByChangeRequestId ||
								el.lockedByChangeRequestId === this.getSelectedChangeRequest.id)
						);
					});
					this.tempPromoGroup = promotionGroup;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		cancelAddPromotionToGroup() {
			this.tempPromoList = [];
			this.tempPromoGroup = null;
			this.addPromotionToGroupDialog = false;
		},
		addPromotionsToGroup() {
			let promises = [];
			const localTempPromoList = this.tempPromoList;
			if (this.tempPromoList.length > 0) {
				for (let promo of this.tempPromoList) {
					promises.push(
						RepositoryFactory.get('repoPromotionToPromotionGroup').create({
							promotionGroupId: this.tempPromoGroup.id,
							promotionId: promo.id,
						})
					);
				}
			}

			Promise.all(promises)
				.then((response) => {
					let parentNode = TreeManagement.lookupTreeNode(this.tree, this.tempPromoGroup.id);
					if (parentNode) {
						response.forEach((el) => {
							if (el.data) {
								//el.data contains PromotionToPromotionGroup entity. Enrich with promo data
								let childPromo = el.data;
								let localPromo = localTempPromoList.find(({ id }) => {
									return id === childPromo['promotionId'];
								});
								childPromo['name'] = localPromo['name'];
								childPromo['promotion'] = localPromo;

								TreeManagement.addNode(this.tree, childPromo, 'promotionGroupId', false);
							}
						});
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					EventBus.$emit('refreshChildEntityList', this.id);
					this.tempPromoList = [];
					this.fetchedPromosToAdd = [];
					this.addPromotionToGroupDialog = false;
				});
		},
		initRemovePromotionFromGroup(promo) {
			this.tempPromo = promo;
			this.removePromotionFromGroupDialog = true;
		},
		cancelRemovePromotionFromGroup() {
			this.tempPromo = null;
			this.removePromotionFromGroupDialog = false;
		},
		removePromotionFromGroup() {
			let parentNode = TreeManagement.lookupTreeParentNode(this.tree, this.tempPromo.id);
			if (parentNode) {
				parentNode.children = parentNode.children.filter((el) => {
					return el.id !== this.tempPromo.id;
				});
			}

			this.cancelRemovePromotionFromGroup();
		},
		initManageConstraints(promoGroup) {
			this.tempPromoGroup = promoGroup;
			if (
				this.promoGroupConstraints[promoGroup.id] &&
				this.promoGroupConstraints[promoGroup.id].length > 0
			) {
				this.manageConstraintsAction = 'edit';
				this.tempPromoGroupConstraint = this.promoGroupConstraints[promoGroup.id][0];
			} else {
				this.manageConstraintsAction = 'create';
				this.tempPromoGroupConstraint = null;
			}
			this.manageConstraintsDialog = true;
		},
		cancelManageConstraints() {
			this.tempPromoGroup = null;
			this.tempPromoGroupConstraint = null;
			this.manageConstraintsAction = 'create';
			this.constraintRenderingKey = Math.random();
			this.manageConstraintsDialog = false;
		},
		constraintCreated(constraint) {
			let promoGroupId = constraint['promotionGroupId'];

			if (this.promoGroupConstraints[promoGroupId]) {
				this.promoGroupConstraints[promoGroupId].push(constraint);
			} else {
				this.promoGroupConstraints[promoGroupId] = [];
				this.promoGroupConstraints[promoGroupId].push(constraint);
			}

			this.cancelManageConstraints();
		},
		constraintUpdated(constraint) {
			let promoGroupId = constraint['promotionGroupId'];
			if (this.promoGroupConstraints[promoGroupId]) {
				this.promoGroupConstraints[promoGroupId].forEach((el) => {
					if (el.id === constraint.id) {
						Object.assign(el, constraint);
					}
				});
			}
			this.cancelManageConstraints();
		},
		constraintDeleted(constraint) {
			let promoGroupId = constraint['promotionGroupId'];
			if (this.promoGroupConstraints[promoGroupId]) {
				this.promoGroupConstraints[promoGroupId] = this.promoGroupConstraints[promoGroupId].filter(
					(el) => {
						return el.id !== constraint.id;
					}
				);
			}
			this.cancelManageConstraints();
		},
		checkPromotionGroupAllowsToAddPromos(promoGroup) {
			if (this.getSelectedChangeRequest) {
				if (promoGroup.children && promoGroup.children.length > 0) {
					let check = true;
					for (let el of promoGroup.children) {
						if (el.type === 'PromotionGroup') {
							check = false;
							break;
						}
					}
					return {
						disabled: !check,
						message:
							'Promotion Group can contain either another child Promotion Groups or Promotions (but not both)',
					};
				} else {
					return {
						disabled: false,
					};
				}
			} else {
				return {
					disabled: true,
					message: this.$t('app.error.NO_SELECTED_CHANGE_REQUEST'),
				};
			}
		},
	},
};
</script>

<style scoped></style>
