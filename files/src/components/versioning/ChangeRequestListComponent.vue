<template>
	<entity-list
		ref="list"
		permission-type="ChangeRequest"
		:pre-filter-query="computedPreFilter"
		:card-wrapper="false"
		table-no-padding
		item-no-delete
		:custom-actions="computedActions"
		:custom-disable-table-rules="computeCustomTableActions"
		delegate-modification
		non-version-actions
		@initModifyEntityDelegate="initEditingOfEntity"
	>
		<template v-slot:customCreationHeader>
			<entity-secure-button
				permission-type="ChangeRequest"
				action="create"
				:label="$t('app.label.NEW_ACTION') + ' ' + $t('app.entity.CHANGE_REQUEST')"
				content-class="mr-2"
				color="primary"
				:disabled="computedBranchActive"
				:disabled-message="$t('app.error.BRANCH_IS_ACTIVE')"
				@click="initCreation"
			/>
			<entity-secure-button
				:permission-type="enums.PERMISSIONS.BRANCH_CR_IMPORT"
				action="create"
				:label="$t('app.label.IMPORT')"
				color="primary"
				:disabled="computedBranchActive"
				:disabled-message="$t('app.error.BRANCH_IS_ACTIVE')"
				@click="importDialog = true"
			/>
		</template>

		<template v-slot:tableHeaderActionsPrepend>
			<tooltip-button-wrapper v-if="!branchId" :message="$t('app.label.SWITCH_NO_ACTIVE_BRANCH')">
				<entity-data-table-search-chip
					:icon="globalIcons.actions.hideOutlined"
					:active="hideCRsFromNonOpenBranches"
					@click="toggleHideCRsFromNonOpenBranches"
				/>
			</tooltip-button-wrapper>
		</template>

		<template v-slot:customTableCol="{ entity, customHeader }">
			<template v-if="customHeader.value === 'branch'">
				<versioning-change-request-chips
					:change-request="entity"
					:change-request-id="entity.id"
					content-class="justify-start"
				/>
			</template>

			<template v-else-if="customHeader.value === 'locked'">
				<v-tooltip v-if="!isCRNotLocked(entity)" bottom>
					<template v-slot:activator="{ on }">
						<v-icon color="purple darken4" small class="mr-1" v-on="on">
							{{ globalIcons.actions.lock }}
						</v-icon>
					</template>

					<span v-if="entity.lockedByUserId">
						{{
							$t('app.label.CHANGE_REQUEST_LOCKED_BY', {
								userName: entity.lockedByUser,
								userId: entity.lockedByUserId,
							})
						}}
					</span>
					<span v-else>
						{{
							$t('app.label.BRANCH_LOCKED_BY', {
								userName: entity.branch.lockedByUser,
								userId: entity.branch.lockedByUserId,
							})
						}}
					</span>
				</v-tooltip>
			</template>
		</template>

		<template v-slot:entityManagementActionsPrepend="{ entity }">
			<entity-secure-button
				action="create"
				:permission-type="enums.PERMISSIONS.BRANCH_CR_EXPORT"
				:icon="globalIcons.actions.export"
				icon-size="20"
				content-class="mr-2"
				:disabled="
					entity.branch.status === 'Rejected' ||
					entity.branch.status === 'Active' ||
					entity.status === 'Rejected'
				"
				:disabled-message="$t('app.error.CR_IS_REJECTED_OR_CORRESPONDS_TO_ACTIVE_REJECTED')"
				@click="selectExportChangeRequest(entity)"
			/>
		</template>

		<template v-slot:entityListAppend>
			<entity-dialog
				v-model="dialog"
				:width="400"
				:title="formTitle"
				@close="actionDiscardCreateEditEntity"
			>
				<change-request-form-component
					v-if="dialog"
					:input-entity="tempEntity"
					:branch-id="branchId"
					:action-override="actionOverride"
					@entityCreated="entityCreated"
					@entitySaved="entitySaved"
					@actionDiscardCreateEditEntity="actionDiscardCreateEditEntity"
				/>
			</entity-dialog>

			<entity-dialog
				v-model="importDialog"
				:width="400"
				:title="`${$t('app.label.IMPORT')} ${$t('app.entity.CHANGE_REQUEST')}`"
				content-class="pt-5"
				@close="cancelImportDialog"
			>
				<version-import-form-component
					@imported="imported"
					@cancelImport="cancelImportDialog"
					@import-error="cancelImportDialog"
				/>
			</entity-dialog>

			<entity-dialog
				v-model="exportDialog"
				:width="400"
				:title="`${$t('app.label.EXPORT')} ${$t('app.entity.CHANGE_REQUEST')}`"
				content-class="pt-5"
				@close="cancelExportDialog"
			>
				<v-select
					v-model="selectedExportFetchMode"
					:items="computedSelectedFetchMode"
					item-text="name"
					item-value="value"
					:label="$t('app.label.FETCH_MODE')"
					:loading="exportLoading"
					filled
					rounded
				/>
				<div class="d-flex flex-row align-center justify-end">
					<cancel-action-button
						:disabled="exportLoading"
						class="mr-2"
						@cancelAction="cancelExportDialog"
					/>
					<v-btn
						color="primary"
						:disabled="!selectedExportFetchMode || exportLoading"
						@click="exportEntity"
					>
						{{ $t('app.label.EXPORT') }}
					</v-btn>
				</div>
			</entity-dialog>

			<entity-dialog
				v-model="isLockManagement"
				:width="600"
				:title="$t('app.label.BRANCH_CR_LOCK_ACTION')"
				@close="actionDiscardLockManagement"
			>
				<change-request-lock-management-component
					v-if="isLockManagement"
					:cr="tempCr"
					@updated="crLockUpdated"
				/>
			</entity-dialog>
		</template>
	</entity-list>
</template>

<script>
import { mapGetters } from 'vuex';
import VersioningChangeRequestChips from '../commons/VersioningChangeRequestChips';
import VersionImportFormComponent from './components/VersionImportFormComponent';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

import { saveAs } from 'file-saver';
import EntitySecureButton from '../commons/security/access-control/EntitySecureButton';
import EntityDialog from '@/components/commons/EntityDialog';
import CancelActionButton from '@/components/commons/utils/CancelActionButton';
import ChangeRequestFormComponent from '@/components/versioning/cr/ChangeRequestFormComponent';
import ChangeRequestLockManagementComponent from '@/components/versioning/cr/ChangeRequestLockManagementComponent';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper';
import EntityDataTableSearchChip from '@/components/commons/EntityDataTableSearchChip';
import EntityList from '@/components/commons/EntityList';

export default {
	name: 'ChangeRequestListComponent',
	components: {
		EntityList,
		EntityDataTableSearchChip,
		TooltipButtonWrapper,
		ChangeRequestFormComponent,
		CancelActionButton,
		EntityDialog,
		EntitySecureButton,
		VersionImportFormComponent,
		VersioningChangeRequestChips,
		ChangeRequestLockManagementComponent,
	},
	props: {
		branchId: {
			type: String,
		},
	},
	data() {
		return {
			isLockManagement: false,
			tempCr: null,
			importDialog: false,
			exportDialog: false,
			exportLoading: false,
			showActiveBranches: true,
			tableMenu: false,
			search: '',
			dialog: false,
			tempEntity: null,
			actionOverride: 'view',
			selectedExportFetchMode: 'cr',
			selectedExportChangeRequest: null,
			changeRequests: [],
			branches: [],
			loading: false,
			hideCRsFromNonOpenBranches: true,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getBranchById: 'getBranchById',
		}),
		...mapGetters('catalog', {
			getFetchModeList: 'getFetchModeList',
		}),
		...mapGetters('applicationState', {
			getUser: 'getUser',
		}),
		computedActions() {
			return [
				{
					type: 'lock',
					action: 'read',
					visible: true,
					icon: this.globalIcons.actions.lock,
					disable: true,
					label: this.$t('app.label.BRANCH_CR_LOCK_ACTION'),
					disableFunction: (_) => {
						return null;
					},
					actionFunction: (entity) => this.manageLock(entity),
				},
			];
		},
		computeCustomTableActions() {
			return {
				edit: [
					(entity) => {
						let branch = entity.branch;
						if (
							entity.status === this.enums.CHANGE_REQUEST_STATUS.REJECTED ||
							branch.status === this.enums.BRANCH_STATUS.ACTIVE ||
							branch.status === this.enums.BRANCH_STATUS.REJECTED
						) {
							return this.$t('app.error.CR_IS_REJECTED_OR_CORRESPONDS_TO_ACTIVE_REJECTED');
						}
						return null;
					},
				],
			};
		},
		currentUserId() {
			return this.getUser?.id;
		},
		computedChangeRequests() {
			let computedCRs;
			if (this.branchId) {
				return this.changeRequests.filter((cr) => cr.branchId === this.branchId);
			} else {
				computedCRs = this.showActiveBranches
					? this.changeRequests.filter((cr) => {
							return !cr?.branch?.isActive && cr?.branch?.status !== 'Rejected';
					  })
					: this.changeRequests;
				return computedCRs;
			}
		},
		computedCRHeaders() {
			if (this.branchId) {
				return 'headersChangeRequestBranchParent';
			} else {
				return 'headersChangeRequest';
			}
		},
		computedBranchActive() {
			if (this.branchId) {
				return this.getBranchById(this.branchId).isActive;
			}
			return false;
		},
		formTitle() {
			return `${
				this.actionOverride === 'create'
					? this.$t('app.label.NEW_ACTION')
					: this.$t('app.label.EDIT_ACTION')
			} ${this.$t('app.entity.CHANGE_REQUEST')}`;
		},
		computedSelectedFetchMode() {
			return this.getFetchModeList.filter((el) => {
				return el.value === 'cr' || el.value === 'mergedChangeRequest';
			});
		},
		computedPreFilter() {
			let preFilter;

			if (this.hideCRsFromNonOpenBranches) {
				preFilter = "branch.status=out=('Active','Rejected')";
			}

			if (this.branchId) {
				preFilter = `branchId==${this.branchId}`;
			}

			return preFilter ? preFilter : null;
		},
	},
	mounted() {
		this.fetch();
	},
	methods: {
		isCRNotLocked(entity) {
			return (
				!this.currentUserId ||
				entity.lockedByUserId === this.currentUserId ||
				(!entity.lockedByUserId && entity.branch.lockedByUserId === this.currentUserId) ||
				(!entity.lockedByUserId && !entity.branch.lockedByUserId)
			);
		},
		fetch() {
			this.$refs?.list?.fetch();
		},
		initCreation() {
			this.actionOverride = 'create';
			this.dialog = true;
		},
		initEditingOfEntity(entity) {
			this.tempEntity = entity;
			this.actionOverride = 'edit';
			this.dialog = true;
		},
		lookupCRs() {
			this.fetch();
			this.$store.dispatch('versioning/refreshChangeRequests');
		},
		actionDiscardCreateEditEntity() {
			this.tempEntity = null;
			this.actionOverride = 'view';
			this.dialog = false;
		},
		imported() {
			this.$emit('reloadAll');
			this.importDialog = false;
		},
		cancelImportDialog() {
			this.importDialog = false;
		},
		cancelExportDialog() {
			this.reset();
		},
		generateFileName() {
			return `pim_export_${this.selectedExportFetchMode}_${
				this.selectedExportChangeRequest
			}_${this.$moment(new Date()).format('DD_MM_YYYY')}.json`;
		},
		exportEntity() {
			let payload = {};
			this.exportLoading = true;
			if (this.selectedExportFetchMode === 'cr') {
				payload.changeRequestId = this.selectedExportChangeRequest;
			} else if (this.selectedExportFetchMode === 'mergedChangeRequest') {
				payload.mergedChangeRequestId = this.selectedExportChangeRequest;
			}

			RepositoryFactory.get('repoExportImportRepository')
				.export(payload)
				.then((response) => {
					let blob = new Blob([JSON.stringify(response.data)]);
					saveAs(blob, this.generateFileName());
					this.reset();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally((_) => {
					this.exportLoading = false;
				});
		},
		reset() {
			this.exportDialog = false;
			this.selectedExportChangeRequest = null;
			this.selectedExportFetchMode = 'cr';
		},
		selectExportChangeRequest(entity) {
			this.exportDialog = true;
			this.selectedExportChangeRequest = entity.id;
		},
		entityCreated() {
			this.dialog = false;
			this.lookupCRs();
		},
		entitySaved() {
			this.dialog = false;
			this.tempEntity = null;
			this.lookupCRs();
		},
		crLockUpdated() {
			this.actionDiscardLockManagement();
			this.lookupCRs();
		},
		actionDiscardLockManagement() {
			this.tempCr = Object.assign({}, null);
			this.isLockManagement = false;
		},
		manageLock(entity) {
			this.tempCr = Object.assign({}, entity);
			this.isLockManagement = true;
		},
		toggleHideCRsFromNonOpenBranches() {
			this.hideCRsFromNonOpenBranches = !this.hideCRsFromNonOpenBranches;
			this.$nextTick(() => {
				this.$refs?.list?.fetch({ withResetFetchOptions: true });
			});
		},
	},
};
</script>

<style scoped></style>
