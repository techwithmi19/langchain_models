<template>
	<entity-list
		ref="list"
		permission-type="Branch"
		item-no-delete
		:pre-filter-query="computedPreFilter"
		:card-wrapper="false"
		table-no-padding
		delegate-modification
		:custom-actions="computedActions"
		:custom-disable-table-rules="computedCustomTableActions"
		non-version-actions
		@initModifyEntityDelegate="initEditingOfEntity"
	>
		<template v-slot:customTableHeader>
			<entity-secure-button
				permission-type="Branch"
				action="create"
				:label="computedNewBranchLabel"
				content-class="mr-2"
				color="primary"
				@click="initCreation"
			/>
			<entity-secure-button
				:permission-type="enums.PERMISSIONS.BRANCH_CR_IMPORT"
				action="create"
				:label="$t('app.label.IMPORT')"
				color="primary"
				@click="importDialog = true"
			/>
		</template>

		<template v-slot:customTableCol="{ entity, customHeader }">
			<template v-if="customHeader.value === 'masterRevision'">
				<v-chip color="blue-grey" text-color="white" small>
					<v-icon small color="white" class="mr-1">
						{{ globalIcons.versioning.baseline }}
					</v-icon>
					<span>{{ `${$t('app.label.BASELINE_LC')} ${entity.masterRevision}` }}</span>
				</v-chip>
			</template>

			<template v-else-if="customHeader.value === 'activatedMasterRevision'">
				<branch-activated-master-revision :branch="entity" />
			</template>

			<template v-else-if="customHeader.value === 'status'">
				<branch-status-render-component :branch="entity" />
			</template>

			<template v-else-if="customHeader.value === 'validationsStatus'">
				<branch-validations-status-component
					v-if="!['Active', 'Rejected'].includes(entity.status)"
					:entity="entity"
					text
				/>
			</template>

			<template v-else-if="customHeader.value === 'locked'">
				<v-tooltip v-if="!isBranchNotLocked(entity)" bottom>
					<template v-slot:activator="{ on }">
						<v-icon color="purple darken4" small class="mr-1" v-on="on">
							{{ globalIcons.actions.lock }}
						</v-icon>
					</template>
					<!-- eslint-disable-next-line -->
					<span>{{ entity.lockedByUser }}:{{ entity.lockedByUserId }}</span>
				</v-tooltip>
			</template>

			<template v-else>
				{{ customHeader }}
			</template>
		</template>

		<template v-slot:tableHeaderActionsPrepend>
			<tooltip-button-wrapper :message="$t('app.tooltip.table.DATE_ACTION')">
				<entity-data-table-search-chip
					:icon="globalIcons.label.calendar"
					:active="dialogCalendar"
					@click="dialogCalendar = !dialogCalendar"
				/>
			</tooltip-button-wrapper>
			<tooltip-button-wrapper :message="$t('app.label.SWITCH_NO_ACTIVE_BRANCH')">
				<entity-data-table-search-chip
					:icon="globalIcons.actions.hideOutlined"
					:active="hideNonOpenBranches"
					@click="toggleHideNonOpenBranches"
				/>
			</tooltip-button-wrapper>
		</template>

		<template v-slot:entityManagementActionsPrepend="{ entity }">
			<entity-secure-button
				action="create"
				:permission-type="enums.PERMISSIONS.BRANCH_DISTRIBUTION"
				:icon="globalIcons.actions.distribute"
				icon-size="20"
				content-class="mr-3"
				:disabled="entity.status === 'Active' || entity.status === 'Rejected'"
				:disabled-message="$t('app.error.BRANCH_IS_ACTIVE_REJECTED')"
				@click="initDistribution(entity)"
			/>

			<entity-secure-button
				action="create"
				:permission-type="enums.PERMISSIONS.BRANCH_CR_EXPORT"
				:icon="globalIcons.actions.export"
				icon-size="20"
				:disabled="!isExportable(entity)"
				:disabled-message="$t('app.error.BRANCH_IS_ACTIVE_REJECTED')"
				content-class="mr-2"
				@click="selectExportBranch(entity)"
			/>
		</template>

		<template v-slot:entityListAppend>
			<branch-calendar-component
				v-show="dialogCalendar"
				@clickDate="dateSelected"
				@clickEventBranch="eventBranchSelected"
			/>

			<entity-dialog
				v-model="dialog"
				:width="400"
				:title="formTitle"
				@close="actionDiscardCreateEditEntity"
			>
				<entity-form
					v-if="dialog"
					ref="branchForm"
					details-fields-name="formBranch"
					:action-override="actionOverride"
					permission-type="Branch"
					:input-entity="tempEntity"
					:actions-no-disable="true"
					:default-values="defaultBranchValues"
					:default-values-locked="false"
					@entityCreationDelegate="entityCreationDelegate"
					@entitySavingDelegateDelta="entitySavingDelegate"
					@actionDiscardCreateEditEntity="actionDiscardCreateEditEntity"
				>
					<template
						v-slot:custom.status="{
							entity,
							errors,
							readonly,
							disabled,
							label,
							dense,
							outlined,
							filled,
							rounded,
							backgroundColor,
							setter,
							formField,
							fieldBlur,
						}"
					>
						<entity-reference-field-autocomplete
							v-model="entity.status"
							:items="computedStatusesList"
							item-value="name"
							item-text="displayName"
							:label="label"
							:error-messages="errors"
							:disabled="disabled"
							:readonly="readonly"
							custom-subtitle
							:dense="dense"
							:outlined="outlined"
							:filled="filled"
							:rounded="rounded"
							:background-color="backgroundColor"
							@input="setter(formField, $event)"
							@handleEntityReferenceFieldLookup="refreshBranchStatuses"
							@blur="fieldBlur"
						>
							<template v-slot:subtitle="{ item }">
								{{ `${$t('app.label.NAME')}: ${item.name}` }}
								<div>{{ item.description }}</div>
							</template>
						</entity-reference-field-autocomplete>
						<v-alert
							v-if="entity['status'] === 'Rejected'"
							color="info"
							dark
							dismissible
							class="body-2"
						>
							{{ $t('app.notification.MOVING_TO_REJECTED', { type: 'Branch' }) }}
						</v-alert>
					</template>
				</entity-form>
			</entity-dialog>

			<entity-dialog
				v-model="pushDialog"
				:title="$t('app.label.NON_PROD_BRANCH_DISTRIBUTION')"
				@close="discardDistribution"
			>
				<branch-distribution-component
					v-if="pushDialog"
					:branch-entity="tempEntity"
					@discard="discardDistribution"
				/>
			</entity-dialog>

			<entity-dialog
				v-model="importDialog"
				:width="400"
				:title="$t('app.label.BRANCH_IMPORT')"
				content-class="pt-3"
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
				:title="$t('app.label.BRANCH_EXPORT')"
				content-class="pt-3"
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
				<div class="d-flex flex-row justify-end">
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
				<branch-lock-management-component
					v-if="isLockManagement"
					:branch="tempBranch"
					@updated="branchLockUpdated"
				/>
			</entity-dialog>
		</template>
	</entity-list>
</template>

<script>
import { mapGetters, mapState } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import VersionImportFormComponent from './components/VersionImportFormComponent';
import EntityForm from '../commons/EntityForm';
import { saveAs } from 'file-saver';
import EntitySecureButton from '../commons/security/access-control/EntitySecureButton';
import BranchCalendarComponent from './branch/BranchCalendarComponent';
import EntityDialog from '../commons/EntityDialog';
import CancelActionButton from '../commons/utils/CancelActionButton';
import BranchDistributionComponent from '@/components/versioning/branch/BranchDistributionComponent';
import Formatters from '@/utils/Formatters';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import BranchStatusRenderComponent from '@/components/versioning/branch/BranchStatusRenderComponent';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper';
import BranchLockManagementComponent from '@/components/versioning/branch/BranchLockManagementComponent';
import EntityDataTableSearchChip from '@/components/commons/EntityDataTableSearchChip';
import BranchValidationsStatusComponent from '@/components/versioning/branch/components/BranchValidationsStatusComponent';
import EntityList from '@/components/commons/EntityList';
import BranchActivatedMasterRevision from '@/components/versioning/branch/BranchActivatedMasterRevision';

export default {
	name: 'BranchListComponent',
	components: {
		BranchActivatedMasterRevision,
		EntityList,
		BranchValidationsStatusComponent,
		EntityDataTableSearchChip,
		BranchLockManagementComponent,
		TooltipButtonWrapper,
		BranchStatusRenderComponent,
		EntityReferenceFieldAutocomplete,
		CancelActionButton,
		EntityDialog,
		BranchCalendarComponent,
		EntitySecureButton,
		EntityForm,
		VersionImportFormComponent,
		BranchDistributionComponent,
	},
	props: {
		status: {
			type: String,
		},
	},
	data() {
		return {
			exportLoading: false,
			isLockManagement: false,
			dialogCalendar: false,
			importDialog: false,
			exportDialog: false,
			showActiveBranches: true,
			search: '',
			dialog: false,
			actionOverride: 'create',
			tempEntity: null,
			tempBranch: null,
			pushDialog: false,
			selectedExportFetchMode: 'branch',
			selectedExportBranch: null,
			excludedStatusesForCreation: ['Active', 'Rejected'],
			defaultBranchValues: null,
			error: null,
			callbackErrorDetails: false,
			branches: [],
			loading: false,
			hideNonOpenBranches: true,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getBranchStatuses: 'getBranchStatuses',
			getBranchStatusTransitions: 'getBranchStatusTransitions',
		}),
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		...mapGetters('config', {
			getDebugMode: 'getDebugMode',
			getAdvancedMode: 'getAdvancedMode',
		}),
		...mapGetters('catalog', {
			getFetchModeList: 'getFetchModeList',
		}),
		...mapGetters('config', {
			getEnvironmentConfiguration: 'getEnvironmentConfiguration',
		}),
		...mapGetters('applicationState', {
			getUser: 'getUser',
		}),
		...mapGetters('applicationState', {
			getSubModule: 'getSubModule',
		}),
		computedBillingModeEnabled() {
			return this.getSubModule(this.enums.SUB_MODULES.billing);
		},
		computedNewBranchLabel() {
			return this.$t('app.label.NEW_ACTION') + ' ' + this.$t('app.entity.BRANCH');
		},
		formTitle() {
			return this.actionOverride === 'create'
				? this.computedNewBranchLabel
				: this.$t('app.label.EDIT_ACTION') + ' ' + this.$t('app.entity.BRANCH');
		},
		computedStatusesList() {
			if (this.actionOverride === 'create') {
				return this.getBranchStatuses.filter((status) =>
					this.excludedStatusesForCreation.every((excludedStatus) => excludedStatus !== status.name)
				);
			} else {
				let transitions = this.getBranchStatusTransitions;
				if (!this.computedAdvancedMode) {
					transitions = transitions.filter((el) => {
						return !el['isInternalTransition'];
					});
				}
				let result = [
					this.getBranchStatuses.find((status) => status.name === this.tempEntity.status),
				];
				for (let el of transitions) {
					if (el.fromStatus === this.tempEntity.status) {
						result.push(this.getBranchStatuses.find((status) => status.name === el.toStatus));
					}
				}
				return result;
			}
		},
		computedSelectedFetchMode() {
			return this.getFetchModeList.filter((el) => {
				return el.value === 'branch' || el.value === 'mergedBranch';
			});
		},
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
		computedCustomTableActions() {
			return {
				edit: [
					(entity) => {
						if (
							entity.status === 'Rejected' ||
							(!this.computedAdvancedMode && entity.status === 'Active')
						) {
							return this.$t('app.error.BRANCH_IS_ACTIVE_REJECTED');
						}
						return null;
					},
				],
			};
		},
		computedAdvancedMode() {
			return this.getAdvancedMode || this.getDebugMode;
		},
		currentUserId() {
			return this.getUser?.id;
		},
		computedPreFilter() {
			if (this.hideNonOpenBranches) {
				return "status=out=('Active','Rejected')";
			} else {
				return null;
			}
		},
	},
	methods: {
		isBranchNotLocked(entity) {
			return entity.lockedByUserId === this.currentUserId || !entity.lockedByUserId;
		},
		isExportable(entity) {
			return !(entity.status === 'Active' || entity.status === 'Rejected');
		},
		fetch() {
			this.$refs?.list?.fetch();
		},
		getBranchStatus(name) {
			return this.getBranchStatuses.find((status) => status.name === name);
		},
		initCreation() {
			if (this.status) {
				this.defaultBranchValues = this.defaultBranchValues
					? Object.assign({}, this.defaultBranchValues, {
							status: this.status,
					  })
					: {
							status: this.status,
					  };
			} else {
				this.defaultBranchValues = {
					status: 'Open',
				};
			}
			this.dialog = true;
		},
		initEditingOfEntity(entity) {
			if ((entity.status === 'Active' || entity.status === 'Rejected') && !this.getAdvancedMode) {
				EventBus.$emit('global-error', this.$t('app.error.BRANCH_IS_ACTIVE_REJECTED'));
				return;
			}
			this.tempEntity = entity;
			this.actionOverride = 'edit';
			this.dialog = true;
		},
		entityCreationDelegate(entity) {
			this.$store
				.dispatch('versioning/createBranch', entity)
				.then((_) => {
					this.$store.dispatch('versioning/refreshVersioning').then((_) => {
						this.fetch();
						this.actionDiscardCreateEditEntity();
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		entitySavingDelegate(value) {
			let entity = value.entity;
			let patch = value.patch;
			patch.id = entity.id;
			this.$store
				.dispatch('versioning/updateBranch', patch)
				.then((_) => {
					if (
						entity &&
						(entity.status === 'Active' || entity.status === 'Rejected') &&
						this.getSelectedChangeRequest &&
						this.getSelectedChangeRequest.branchId === entity.id
					) {
						this.$store.dispatch('versioning/deselectChangeRequest');
					}
					this.$store.dispatch('versioning/refreshVersioning').then((_) => {
						this.fetch();
						this.actionDiscardCreateEditEntity();
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		actionDiscardCreateEditEntity() {
			this.tempEntity = Object.assign({}, null);
			this.actionOverride = 'create';
			this.dialog = false;
			this.defaultBranchValues = null;
		},
		initDistribution(entity) {
			this.tempEntity = Object.assign({}, entity);
			this.pushDialog = true;
		},
		discardDistribution() {
			this.tempEntity = null;
			this.pushDialog = false;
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
				this.selectedExportBranch
			}_${this.$moment(new Date()).format('DD_MM_YYYY')}.json`;
		},
		exportEntity() {
			let payload = {};
			this.exportLoading = true;
			if (this.selectedExportFetchMode === 'branch') {
				payload.branchId = this.selectedExportBranch;
			} else if (this.selectedExportFetchMode === 'mergedBranch') {
				payload.mergedBranchId = this.selectedExportBranch;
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
			this.exportLoading = false;
			this.selectedExportBranch = null;
			this.selectedExportFetchMode = 'branch';
		},
		selectExportBranch(entity) {
			this.selectedExportBranch = entity.id;
			this.exportDialog = true;
		},
		dateSelected(date) {
			let eventDate = new Date(date);
			let currentDate = this.$moment(new Date()).format(Formatters.DATE_FORMAT);
			if (eventDate < currentDate) {
				return;
			}

			this.actionOverride = 'create';
			this.dialog = true;
			this.defaultBranchValues = {
				status: 'Open',
				plannedActivationDate: date,
			};
		},
		eventBranchSelected(branch) {
			this.initEditingOfEntity(branch);
		},
		refreshBranchStatuses() {
			this.$store.dispatch('versioning/refreshBranchStatuses');
		},
		manageLock(entity) {
			this.tempBranch = Object.assign({}, entity);
			this.isLockManagement = true;
		},
		actionDiscardLockManagement() {
			this.tempBranch = Object.assign({}, null);
			this.isLockManagement = false;
		},
		branchLockUpdated() {
			this.actionDiscardLockManagement();
			this.fetch();
		},
		toggleHideNonOpenBranches() {
			this.hideNonOpenBranches = !this.hideNonOpenBranches;
			this.$nextTick(() => {
				this.$refs?.list?.fetch({ withResetFetchOptions: true });
			});
		},
	},
};
</script>

<style scoped></style>
