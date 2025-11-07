<template>
	<div class="change-request-slo-offering-list-component">
		<entity-data-table
			entity-headers-name="headersChangeRequestSloOfferingList"
			:entities="loading ? [] : entityList"
			:search="search"
			:loading="loading"
			:group-by="groupBy"
			:delete-permission-key="SLO_MODIFY"
			:edit-permission-key="SLO_MODIFY"
			:rollback-permission-key="SLO_MODIFY"
			:row-errors="rowErrors"
			:hideModifyActions="isDisableActions"
			:tab-restriction="TAB_RESTRICTION_SLO_OFFERINGS"
			@searchInput="handleSearchInput"
			@initRemovalOfEntity="showDeleteSLODialog"
			@initEditingOfEntity="navigate($event.id)"
			@initRollbackOfEntity="showEntityRevertDialog"
		>
			<template v-slot:custom.name="{ entity }">
				<span :class="`${!isEditLocked ? 'tmo-hyperlink' : ''}`" @click="navigate(entity.id)">{{
					entity.name
				}}</span>
			</template>
			<template v-slot:tableHeader>
				<entity-secure-button
					:permission-key="SLO_CREATE"
					:label="$t('app.buttonNames.tmo.CREATE_SLO_OFFERING')"
					:disabled="isDisableActions"
					:tab-restriction="TAB_RESTRICTION_SLO_OFFERINGS"
					icon-embedded="mdi-plus"
					color="primary"
					@click="navigate"
				/>
			</template>
			<template v-slot:entityManagementActionsAppend="{ entity }">
				<entity-secure-button
					v-if="!isDisableActions"
					:permission-key="SLO_COPY"
					:icon="globalIcons.actions.copy"
					:tab-restriction="TAB_RESTRICTION_SLO_OFFERINGS"
					:disabled="isDisableActions"
					icon-size="16"
					@click="copyEntity(entity)"
				/>
			</template>
		</entity-data-table>

		<entity-delete
			:entity-delete-dialog="entityDeleteDialog"
			:entity="tempDeleteEntity"
			:custom-title="
				$t('app.dynamic.titles.Delete', { entityType: $t('app.dynamic.types.full.SLOffering') })
			"
			:custom-message="$t('app.notification.DISCARD_SLO', { name: deletedItemName })"
			@disapprove-deletion="cancelDelete"
			@entityDeleteDelegate="deleteSLO"
		/>
		<entity-delete
			:entity-delete-dialog="entityRevertDialog"
			:entity="discardedItem"
			:custom-title="$t('app.label.DISCARD_CHANGES')"
			:custom-message="$t('app.notification.DISCARD_SLO', { name: discardedItemName })"
			:custom-delete-button-label="$t('app.label.DISCARD')"
			@disapprove-deletion="closeEntityRevertDialog"
			@entityDeleteDelegate="rollbackChanges"
		/>
	</div>
</template>

<script>
import EntityDataTable from '@/components/commons/EntityDataTable';
import EntityDelete from '@/components/commons/EntityDelete';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import {
	generateUniqueId,
	generateUniqueIdArray,
} from '@/components/tmo/change-requests/PromiseIdsPoll';
import { cloneDeep, isEmpty } from 'lodash-es';
import { mapGetters } from 'vuex';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'ChangeRequestSecondLevelOfferingComponent',
	components: { EntityDataTable, EntityDelete, EntitySecureButton },
	props: {
		rowErrors: {
			type: Array,
		},
		changeRequest: {
			type: Object,
		},
		partner: {
			type: Object,
		},
		step: {
			type: Number,
		},
	},
	data() {
		return {
			partnerSLOList: [],
			originalPartnerSloList: [],
			entityToCopy: null,
			search: null,
			entityDeleteDialog: false,
			entityRevertDialog: false,
			discardedItem: null,
			tempDeleteEntity: null,
			loading: false,
			SLO_CREATE: PERMISSION_KEYS_ENUM.SLO_CREATE,
			SLO_MODIFY: PERMISSION_KEYS_ENUM.SLO_MODIFY,
			SLO_COPY: PERMISSION_KEYS_ENUM.SLO_COPY,
			TAB_RESTRICTION_SLO_OFFERINGS: TAB_RESTRICTION_KEYS.SLO_OFFERINGS,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getActionsByName',
			'getChangeRequest',
			'getChangeSetByActionAndParam',
			'getCurrentPartner',
			'isDecommissionPartner',
			'isImsiRealTime',
		]),
		...mapGetters('permission', ['isEditLocked']),
		groupBy() {
			return this.getCurrentPartner ? 'category' : undefined;
		},
		isDisableActions() {
			return this.isImsiRealTime || this.isDecommissionPartner;
		},
		entityList() {
			let updatedParentSLOList = cloneDeep(this.partnerSLOList);
			let changeSetSLOS = cloneDeep(this.getActionsByName(WIZARD_ACTIONS.UPSERT_EXCLUSIVE_SLO));
			let exceptChangeSetIds = [];
			changeSetSLOS.forEach((action) => {
				action.category = 0;
				updatedParentSLOList = updatedParentSLOList.map((partnerSLO) => {
					partnerSLO.category = 1;
					partnerSLO.hideDeleteBtn = true;
					if (action.id === partnerSLO.id) {
						partnerSLO.edited = true;
						exceptChangeSetIds.push(action.id);
						return { ...partnerSLO, ...action, category: 1 };
					}
					return partnerSLO;
				});
			});
			changeSetSLOS = changeSetSLOS.filter((slo) => !exceptChangeSetIds.includes(slo.id));
			updatedParentSLOList.map((partnerSLO) => {
				if (
					this.getChangeSetByActionAndParam(WIZARD_ACTIONS.DELETE_EXCLUSIVE_SLO, {
						name: 'parentId',
						value: partnerSLO.id,
					}).length ||
					this.getChangeSetByActionAndParam(WIZARD_ACTIONS.UPSERT_EXCLUSIVE_SLO, {
						name: 'parentProductOfferingId',
						value: partnerSLO.id,
					}).length ||
					this.getChangeSetByActionAndParam(WIZARD_ACTIONS.UPSERT_CHAR, {
						name: 'parentId',
						value: partnerSLO.id,
					}).length
				) {
					partnerSLO.edited = true;
				}
				partnerSLO.hideDeleteBtn = true;
				return partnerSLO;
			});
			return [...changeSetSLOS, ...updatedParentSLOList];
		},
		hideDeleteBtn() {
			return isEmpty(this.getActionsByName(WIZARD_ACTIONS.UPSERT_EXCLUSIVE_SLO));
		},
		discardedItemName() {
			return this.discardedItem ? this.discardedItem.name : '';
		},
		deletedItemName() {
			return this.tempDeleteEntity ? this.tempDeleteEntity.name : '';
		},
	},
	created() {
		this.fetch();
	},
	methods: {
		fetch() {
			if (this.partner && this.originalPartnerSloList.length === 0) {
				this.loading = true;
				RepositoryFactory.get('repoPartnerSLOffering')
					.list({ parentId: this.partner?.id })
					.then(({ data: sloList }) => {
						this.partnerSLOList = sloList;
						this.originalPartnerSloList = sloList;
					})
					.finally(() => (this.loading = false));
			}
		},
		handleSearchInput(searchString) {
			this.search = searchString;
		},
		deleteSLO(entity) {
			this.$store.dispatch('changeRequest/deleteChangeSetAction', {
				action: WIZARD_ACTIONS.UPSERT_EXCLUSIVE_SLO,
				id: entity.id,
			});
			const upsertCharsSLODelete = this.getChangeSetByActionAndParam(WIZARD_ACTIONS.UPSERT_CHAR, {
				name: 'parentId',
				value: entity.id,
			});
			const upsertSLOAssociateDelete = this.getChangeSetByActionAndParam(
				WIZARD_ACTIONS.UPSERT_SLO,
				{
					name: 'childProductOfferingId',
					value: entity.id,
				}
			);

			const upsertCharsParentSLODelete = this.getChangeSetByActionAndParam(
				WIZARD_ACTIONS.UPSERT_CHAR,
				{
					name: 'parentProductOfferingId',
					value: entity.id,
				}
			);
			if (upsertSLOAssociateDelete.length) {
				upsertSLOAssociateDelete.map((slo) => {
					this.$store.dispatch('changeRequest/deleteChangeSetSloAction', {
						action: WIZARD_ACTIONS.UPSERT_SLO,
						payload: slo.payload,
					});
				});
			}

			if (upsertCharsSLODelete.length || upsertCharsParentSLODelete.length) {
				this.$store.dispatch('changeRequest/deleteChangeSetActionPayloadBulk', [
					...upsertCharsSLODelete,
					...upsertCharsParentSLODelete,
				]);
			}
			this.cancelDelete();
		},
		async copyEntity(entity) {
			this.entityToCopy = cloneDeep(entity);
			generateUniqueId().then(async (sloId) => {
				let slo = { ...this.entityToCopy, name: `${this.entityToCopy.name} COPY`, id: sloId };
				if (!slo.templateId && !slo.sourceObjectId) {
					slo.sourceObjectId = entity.id;
				}
				delete slo.uniqueId;
				delete slo.hideDeleteBtn;
				delete slo.edited;
				const action = {
					action: WIZARD_ACTIONS.UPSERT_EXCLUSIVE_SLO,
					payload: slo,
				};
				this.$store.dispatch('changeRequest/addToChangeSet', action);
				const actionCharacteristicFromChangeSet = this.getActionsByName(
					WIZARD_ACTIONS.UPSERT_CHAR
				).filter((action) => {
					return this.entityToCopy.id === action.parentId;
				});
				if (actionCharacteristicFromChangeSet.length) {
					generateUniqueIdArray(actionCharacteristicFromChangeSet.length).then((ids) => {
						const upsertCharChangeSets = ids.map((id, index) => {
							const entity = actionCharacteristicFromChangeSet[index];
							return {
								action: WIZARD_ACTIONS.UPSERT_CHAR,
								payload: {
									...cloneDeep(entity),
									id: id,
									parentId: sloId,
								},
							};
						});
						this.$store.dispatch('changeRequest/addToChangeSetBulk', upsertCharChangeSets);
					});
				}
				const templateList = await this.fetchSloTemplate(entity.id);
				templateList.characteristics.forEach((template) => {
					generateUniqueId().then(async (sloCharId) => {
						const payloadEntity = {
							parentId: sloId,
							offeringCharacteristic: template.offeringCharacteristic,
						};
						const action = {
							action: WIZARD_ACTIONS.UPSERT_EXCLUSIVE_CHAR,
							payload: {
								...payloadEntity,
								id: sloCharId,
								templateId: template.id,
							},
						};
						this.$store.dispatch('changeRequest/addToChangeSet', action);
					});
				});
			});
		},
		async fetchSloTemplate(id) {
			let data;
			await RepositoryFactory.get('repoSecondLevelOffering')
				.get(id)
				.then(({ data: offering }) => {
					data = offering;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
			return data;
		},
		navigate(offeringId) {
			const isExistingSlo = !!this.partnerSLOList?.find((el) => el.id === offeringId);
			this.$store.dispatch('offerings/setIsExistingSlo', isExistingSlo);
			this.$emit('openSloOfferingWizard', offeringId);
		},
		rollbackChanges(entity) {
			this.$store.dispatch('changeRequest/deleteChangeSetAction', {
				action: WIZARD_ACTIONS.UPSERT_EXCLUSIVE_SLO,
				id: entity.id,
			});
			this.getActionsByName(WIZARD_ACTIONS.UPSERT_CHAR).forEach((action) => {
				if (entity.id === action.parentId) {
					this.$store.dispatch('changeRequest/deleteChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_CHAR,
						id: action.id,
					});
				}
			});
			this.getActionsByName(WIZARD_ACTIONS.UPSERT_EXCLUSIVE_CHAR).forEach((action) => {
				if (entity.id === action.parentId) {
					this.$store.dispatch('changeRequest/deleteChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_EXCLUSIVE_CHAR,
						id: action.id,
					});
				}
			});
			this.partnerSLOList = JSON.parse(JSON.stringify(this.originalPartnerSloList));
			this.closeEntityRevertDialog();
		},
		showEntityRevertDialog(entity) {
			this.discardedItem = entity;
			this.entityRevertDialog = true;
		},
		showDeleteSLODialog(entity) {
			this.tempDeleteEntity = entity;
			this.entityDeleteDialog = true;
		},
		closeEntityRevertDialog() {
			this.entityRevertDialog = false;
			this.discardedItem = null;
		},
		cancelDelete() {
			this.entityDeleteDialog = false;
			this.tempDeleteEntity = null;
		},
	},
};
</script>

<style scoped></style>
