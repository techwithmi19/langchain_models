<template>
	<v-container fluid>
		<template>
			<tmo-entity-simple-dialog
				:show-dialog="showDialog"
				:message="dialogProps.message"
				button-name="continue"
				:title="computedTitlePopup"
				:button-type="dialogProps.buttonType"
				@onOk="dispatchActionChangeRequest"
				@onCancel="showDialog = false"
			/>
			<entity-dialog
				v-model="reviseDialog"
				width="440"
				@close="reviseDialog = false"
				:revise-dialog-resize="true"
			>
				<entity-banner
					:banner-text="$t('app.label.tmo.REVISE_REQUEST')"
					:icon="globalIcons.label.alertOutline"
					:icon-color="'#000'"
					:banner-color="'#fff'"
					banner-width="100%"
				/>
				<div class="ml-11">{{ $t('app.label.tmo.REVISE_MESSAGE') }}</div>
				<div class="ml-11 mt-4">{{ $t('app.label.tmo.CONTINUE_MESSAGE') }}</div>
				<div class="d-flex mt-5 ml-11">
					<entity-secure-button
						contentClass="mb-3 mr-2 primary"
						:label="$t('app.buttonNames.tmo.CONTINUE')"
						small
						@click="dispatchActionChangeRequest"
					/>
					<entity-secure-button
						:label="$t('app.dynamic.buttonNames.Cancel')"
						content-class="mb-3 mr-2"
						small
						@click="reviseDialog = false"
					/>
				</div>
			</entity-dialog>
		</template>
		<v-row>
			<v-col class="d-flex flex-row align-center">
				<dashboard-view-header />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<entity-list
					ref="changeRequestList"
					permission-type="ChangeRequest"
					custom-creation-button
					item-no-delete
					item-no-edit
					:dynamicHideHeaderConfiguration="dynamicHideConfig"
					:hideIf="isProductionEnabled"
					@filterList="filterQuery = $event"
				>
					<template v-slot:customTableCol="{ entity, customHeader }">
						<template v-if="customHeader.value === 'exportSelect'">
							<v-simple-checkbox
								v-ripple
								:value="entity.exportSelect"
								color="primary"
								@input="handleExportSelection(entity, $event)"
							/>
						</template>
						<template v-if="customHeader.value === 'id'">
							<entity-id-field :entity-id="entity.id">
								<template v-slot:idField>
									<entity-router-link
										name-key="id"
										:entity="entity"
										:route="prepareRoute(entity)"
									/>
								</template>
							</entity-id-field>
						</template>
						<template v-if="customHeader.value === 'name'">
							<entity-router-link
								:entity="entity.name ? entity : { ...entity, name: '[no name]' }"
								:route="prepareRoute(entity)"
							/>
						</template>
					</template>

					<template v-slot:entityCreationButton>
						<entity-secure-button
							color="primary"
							:label="$t('app.buttonNames.tmo.NEW_PARTNER_ONBOARDING')"
							:icon-embedded="globalIcons.actions.add"
							:permission-key="CR_CREATE"
							@click="navigate('change-request-new')"
						>
						</entity-secure-button>
					</template>

					<template v-slot:entityCreationButtonAppend>
						<div class="ml-2">
							<tmo-upload-component
								:accept="importFileConfig.allowedFormat"
								:text="$t('app.buttonNames.tmo.IMPORT_CHANGE_REQUEST')"
								:loading="importFileConfig.loading"
								:permission-key="CR_IMPORT"
								@filesChange="filesChange"
							/>
						</div>
						<div class="ml-2" v-if="selectedCRsCount">
							<entity-secure-button
								text
								color="primary"
								icon-size="16"
								:label="
									$t('app.buttonNames.tmo.EXPORT_CHANGE_REQUEST', {
										selectedCRsCount,
									})
								"
								:loading="multipleExportLoading"
								:icon-embedded="globalIcons.actions.upload"
								:permission-key="CR_CREATE"
								@click="exportChangeRequest(null, true)"
							/>
						</div>
						<div class="ml-2">
							<entity-secure-button
								text
								color="primary"
								icon-size="16"
								:label="$t('app.buttonNames.tmo.DOWNLOAD_CR_LIST')"
								:loading="multipleExportLoading"
								:icon-embedded="globalIcons.actions.download"
								:permission-key="DOWNLOAD_CR_LIST"
								@click="downloadCrList()"
							/>
						</div>
						<div class="ml-2" v-if="isProductionEnabled">
							<entity-secure-button
								text
								color="primary"
								icon-size="16"
								:label="$t('app.buttonNames.tmo.SET_TARGET_UAT_ENVIRONMENT')"
								:icon-embedded="globalIcons.actions.target"
								content-class="no-capitalize"
								:permission-key="TARGET_UAT_ENVIRONMENT"
								@click="handleDialogUat(true)"
							/>
						</div>
					</template>

					<template v-slot:entityManagementActionsPrepend="{ entity }">
						<div
							v-if="entity.transition && entity?.transition !== '9162923677313774444'"
							class="mr-4"
						>
							{{ getDictionaryListValueText('TransitionsDictionary', entity.transition) }}
						</div>
						<entity-secure-button
							v-for="action of getActions(entity)"
							v-else
							:key="action.name"
							:name="action.name"
							:icon="action.icon"
							:disabled="action.disabled ?? entityLoadingMap[entity.id]"
							:icon-tooltip-text="action.name"
							:permission-key="action.permissionKey"
							permission-type="ChangeRequest"
							content-class="mr-1"
							icon-only
							@click="showConfirmationDialog(action.action, entity)"
						/>
					</template>
					<template v-slot:entityManagementActionsAppend="{ entity }">
						<entity-secure-button
							v-if="showLastError(entity)"
							name="error"
							icon="mdi-alert-circle"
							:icon-tooltip-text="entity.lastActiveError.errorMessage"
							permission-type="ChangeRequest"
							content-class="mr-1 red--text"
							icon-only
						/>

						<tmo-multiple-button
							only-icon
							permission-type="ChangeRequest"
							:items="moreItemList(entity)"
							:loading="entityLoadingMap[entity.id]"
							@item-click="onMoreButtonItemClick($event, entity)"
						></tmo-multiple-button>
					</template>
				</entity-list>
			</v-col>
		</v-row>
		<entity-dialog
			v-model="uatDialog"
			:title="$t('app.buttonNames.tmo.SET_TARGET_UAT_ENVIRONMENT')"
			width="600"
			@close="handleDialogUat(false)"
			:persistent="true"
		>
			<ChangeRequestSetTargetUatEnviroment
				:uatDialog="uatDialog"
				@handleDialog="handleDialogUat(false)"
			/>
		</entity-dialog>
		<entity-dialog
			v-model="environmentsActionsDialogVisible"
			:title="environmentsActionsDialogTitle"
			@close="onEnvironmentsActionsDialogClose"
		>
			<tmo-environments-actions :change-request="selectedChangeRequest" />
		</entity-dialog>
	</v-container>
</template>

<script>
import EntityList from '@/components/commons/EntityList';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import EntityIdField from '@/components/commons/EntityIdField';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityBanner from '@/components/commons/EntityBanner';
import TmoEntitySimpleDialog from '@/components/commons/tmo/TmoEntitySimpleDialog';
import TmoMultipleButton from '@/components/commons/tmo/multiple-button/MultipleButtonComponent';
import TmoEnvironmentsActions from '@/components/tmo/change-requests/EnvironmentsActions/EnvironmentsActionsComponent';
import TmoUploadComponent from '@/components/commons/tmo/UploadComponent';
import DashboardViewHeader from '@/components/commons/utils/DashboardViewHeader';
import ChangeRequestSetTargetUatEnviroment from '@/components/tmo/change-requests/ChangeRequestSetTargetUatEnviroment';

import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EntityRouteResolver } from '@/utils/TypeRouteList';
import { downloadFile } from '@/utils/helpers/file.helper.ts';
import { EventBus } from '@/plugins/event-bus';
import { cloneDeep } from 'lodash-es';

import { FILE_TYPES, ROLE_ID_LIST } from '@/utils/mixins/enums/tmo/common-constants';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { SCENARIO_KEYS_ENUM } from '@/utils/mixins/enums/permissions/scenarioKeysEnum';
import { CR_TYPES } from '@/utils/mixins/enums/tmo/change-request-constants';
import { CHANGE_REQUEST_STATUSES } from '@/utils/mixins/enums/tmo/change-request-statuses';
import {
	CANCEL,
	ERROR_BUTTON_TYPE,
	NO_NAME,
	PRIMARY_BUTTON_TYPE,
} from '@/utils/mixins/enums/tmo/constants';
import { mapGetters } from 'vuex';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';

const EXPORT = 'EXPORT';
const ENVIRONMENTS = 'ENVIRONMENTS';
const OVERRIDE = 'OVERRIDE';

const DEFAULT_DIALOG_PROPS = {
	message: '',
	buttonType: '',
	action: '',
	changeRequestId: '',
};

export default {
	name: 'ChangeRequestListView',
	components: {
		TmoUploadComponent,
		EntityRouterLink,
		EntityList,
		DashboardViewHeader,
		EntitySecureButton,
		EntityIdField,
		TmoEntitySimpleDialog,
		TmoMultipleButton,
		EntityDialog,
		EntityBanner,
		TmoEnvironmentsActions,
		ChangeRequestSetTargetUatEnviroment,
	},
	data() {
		return {
			submitAction: {
				name: 'Submit',
				icon: 'mdi-checkbox-marked-outline',
				action: 'submit',
				permissionKey: PERMISSION_KEYS_ENUM.CR_SUBMIT,
			},
			cancelAction: {
				name: 'Cancel CR',
				icon: 'mdi-close',
				action: 'cancel',
				permissionKey: PERMISSION_KEYS_ENUM.CR_CANCEL,
			},
			rejectAction: {
				name: 'Reject CR',
				icon: 'mdi-close',
				action: 'cancel',
				permissionKey: PERMISSION_KEYS_ENUM.CR_CANCEL,
			},
			revertAction: {
				name: 'Revert',
				icon: 'mdi-backup-restore',
				action: 'revert',
				permissionKey: PERMISSION_KEYS_ENUM.CR_APPROVE,
			},
			reviseAction: {
				name: 'Revise',
				icon: 'mdi-clipboard-edit-outline',
				action: 'revise',
				permissionKey: PERMISSION_KEYS_ENUM.CR_REVISE,
			},
			deployAction: {
				name: 'Deploy',
				icon: 'mdi-cogs',
				action: 'deploy',
				permissionKey: PERMISSION_KEYS_ENUM.CR_APPROVE,
			},
			entityLoadingMap: {},
			importFileConfig: {
				allowedFormat: FILE_TYPES.JSON,
				loading: false,
			},
			CR_CREATE: PERMISSION_KEYS_ENUM.CR_CREATE,
			CR_IMPORT: PERMISSION_KEYS_ENUM.CR_IMPORT,
			DOWNLOAD_CR_LIST: PERMISSION_KEYS_ENUM.DOWNLOAD_CR_LIST,
			TARGET_UAT_ENVIRONMENT: PERMISSION_KEYS_ENUM.TARGET_UAT_ENVIRONMENT,
			dialogProps: { ...DEFAULT_DIALOG_PROPS },
			uatDialog: false,
			showDialog: false,
			environmentsActionsDialogVisible: false,
			environmentsActionsDialogTitle: '',
			selectedChangeRequest: null,
			moreItems: [
				{ title: 'Export', value: EXPORT },
				{ title: 'Environments', value: ENVIRONMENTS },
			],
			triggerComputed: 0,
			multipleExportLoading: false,
			filterQuery: null,
			reviseDialog: false,
		};
	},
	watch: {
		isCrJustDeployed: {
			handler(newStatus) {
				if (newStatus) {
					this.$store.dispatch('changeRequest/setCrJustDeployed', false);
					this.$refs.changeRequestList.fetch();
				}
			},
		},
	},
	computed: {
		...mapGetters('dictionary', ['getDictionaryListValueText']),
		...mapGetters('changeRequest', ['isCrJustDeployed', 'getChangeRequest']),
		...mapGetters('config', ['getSystemInfo']),
		...mapGetters('applicationState', ['getUser']),
		computedTitlePopup() {
			return this.$t('app.label.CONFIRM_CR');
		},
		selectedCRsCount() {
			this.triggerComputed;
			return (
				this.$refs.changeRequestList?.entityCollection.filter(
					(changeRequest) => changeRequest?.exportSelect === true
				).length ?? 0
			);
		},
		dynamicHideConfig() {
			return {
				['uatExtracted']: () => this.isProductionEnabled,
				['validationTestResult']: () => this.isProductionEnabled,
				['jobId']: () => this.isProductionEnabled,
				['userName']: () => this.isProductionEnabled,
				['jobDtm']: () => this.isProductionEnabled,
				['overrideBy']: () => this.isProductionEnabled,
				['overridden']: () => this.isProductionEnabled,
				['crCategory']: () => this.isProductionEnabled,
			};
		},
		selectedUat() {
			return 's';
		},
		isProductionEnabled() {
			return this.getSystemInfo?.toggleInfo?.toggleConfig?.find(
				(el) => el?.key === 'wizard.production.uat.extracts.enabled'
			)?.value;
		},
		isPhaseTwo() {
			const isNonGenCr = this.getSystemInfo?.toggleInfo?.toggleConfig?.find(
				(el) => el?.key === 'IsNonGenCr'
			)?.value;
			const taxApprovalPhase2 = this.getSystemInfo?.toggleInfo?.toggleConfig?.find(
				(el) => el?.key === 'TaxApprovalPhase2'
			)?.value;
			const accountingApprovalPhase2 = this.getSystemInfo?.toggleInfo?.toggleConfig?.find(
				(el) => el?.key === 'AccountingApprovalPhase2'
			)?.value;
			return isNonGenCr && (taxApprovalPhase2 || accountingApprovalPhase2);
		},
	},
	mounted() {
		this.$watch(
			() => {
				return this.$refs.changeRequestList.entityCollection;
			},
			(newCrListValues) => {
				if (
					!newCrListValues.every((changeRequest) => changeRequest.hasOwnProperty('exportSelect'))
				) {
					const entityCollection = cloneDeep(this.$refs.changeRequestList.entityCollection);
					this.$refs.changeRequestList.entityCollection = entityCollection.map((changeRequest) => {
						return { ...changeRequest, exportSelect: changeRequest?.exportSelect ?? false };
					});
				}
			}
		);
	},
	methods: {
		moreItemList(entity) {
			return this.isProductionEnabled &&
				this.getUser?.roleNames?.includes('PCW Override Status') &&
				this.getPocAccounts(entity) &&
				entity?.status === CHANGE_REQUEST_STATUSES.WQE_REJECTED
				? [...this.moreItems, { title: 'Override', value: OVERRIDE }]
				: this.moreItems;
		},
		getPocAccounts(entity) {
			return (
				(this.getSystemInfo?.hasOwnProperty('pocAccounts') &&
					!this.getSystemInfo?.pocAccounts?.length) ||
				(!!this.getSystemInfo?.pocAccounts?.length &&
					this.getSystemInfo?.pocAccounts?.includes(entity?.newPartnerName))
			);
		},
		getActions(entity, wizardType) {
			const statusId = entity.status;
			switch (statusId) {
				case CHANGE_REQUEST_STATUSES.DRAFT:
					return [this.submitAction, this.cancelAction];
				case CHANGE_REQUEST_STATUSES.SUBMITTED:
					return [
						this.reviseAction,
						this.rejectAction,
						this.getActionWithScenario(cloneDeep(this.deployAction), wizardType, entity),
					];
				case CHANGE_REQUEST_STATUSES.PUSHED:
					return [this.reviseAction, this.cancelAction, this.deployAction];
				case CHANGE_REQUEST_STATUSES.CANCELLED:
					return this.isPhaseTwo ? [] : [this.reviseAction];
				case CHANGE_REQUEST_STATUSES.WQE_APPROVED:
					return [
						this.getActionWithPermission(this.rejectAction, wizardType, entity),
						this.getActionWithPermission(this.deployAction, wizardType, entity),
					];
				case CHANGE_REQUEST_STATUSES.WQE_REJECTED:
					return [this.getActionWithPermission(this.rejectAction, wizardType, entity)];
				case CHANGE_REQUEST_STATUSES.WQE_TESTING:
					return [this.getActionWithPermission(this.rejectAction, wizardType, entity)];
				case CHANGE_REQUEST_STATUSES.OVERRIDE_APPROVED:
					return [this.getActionWithPermission(this.deployAction, wizardType, entity)];
				default:
					return [];
			}
		},
		showLastError(entity) {
			const statusList = [CHANGE_REQUEST_STATUSES.SUBMITTED, CHANGE_REQUEST_STATUSES.PUSHED];
			if (this.isProductionEnabled) statusList.push(CHANGE_REQUEST_STATUSES.DRAFT);
			return statusList.includes(entity.status) && entity.lastActiveError;
		},
		prepareRoute({ status }) {
			return this.getDictionaryListValueText('ChangeRequestStatusDictionary', status) === 'Draft'
				? 'change-request'
				: 'change-request-view';
		},
		navigate(routeName) {
			const route = EntityRouteResolver._resolveTypeRoute(routeName, null, null);
			this.$store.dispatch(
				'history/recordLastVisited',
				EntityRouteResolver.prepareUpdateLastVisitedPayload(route)
			);
			EntityRouteResolver.navigateToWizard(route, null);
		},
		showConfirmationDialog(action, entity) {
			const message = this.$t('app.label.MESSAGE_CR_POPUP', {
				action,
				name: entity.name || null,
			});
			const buttonType = action === CANCEL ? ERROR_BUTTON_TYPE : PRIMARY_BUTTON_TYPE;

			this.dialogProps = {
				message,
				buttonType,
				action,
				changeRequestId: entity.id,
			};
			if (this.isPhaseTwo && action === 'revise') {
				this.reviseDialog = true;
			} else {
				this.showDialog = true;
			}
		},
		dispatchActionChangeRequest() {
			this.entityLoadingMap = {
				...this.entityLoadingMap,
				[this.dialogProps.changeRequestId]: true,
			};
			this.$store
				.dispatch('changeRequest/postChangeRequestAction', {
					action: this.dialogProps.action,
					id: this.dialogProps.changeRequestId,
				})
				.then(async () => {
					this.$refs.changeRequestList.fetch();
					if (this.isPhaseTwo && this.dialogProps.action === 'revise') {
						EventBus.$emit('global-success', this.$t('app.label.tmo.CR_REVISE'));
						await this.discardOverride(this.dialogProps.changeRequestId);
					}
				})
				.finally(() => {
					delete this.entityLoadingMap[this.dialogProps.changeRequestId];
					this.entityLoadingMap = { ...this.entityLoadingMap };
				});

			this.showDialog = false;
			this.reviseDialog = false;
		},
		async downloadCrList() {
			const { data, headers } = await RepositoryFactory.get(
				'repoChangeRequestActions'
			).downloadCrList(this.filterQuery);

			const header = headers['content-disposition'];
			const fileName = header.split('filename=')[1]?.split(';')[0]?.replace(/"/g, '');
			const url = URL.createObjectURL(new Blob([data]));

			downloadFile(url, fileName);

			URL.revokeObjectURL(url);
		},
		async exportChangeRequest(entityId, multiple) {
			try {
				this.entityLoadingMap = { ...this.entityLoadingMap, [entityId]: true };
				this.multipleExportLoading = true;

				const entityIdsToExport = this.$refs.changeRequestList.entityCollection
					.map((changeRequest) => {
						return changeRequest.exportSelect ? changeRequest.id : undefined;
					})
					.filter((changeRequestId) => changeRequestId)
					.join();

				const { data: fileContent, headers } = await RepositoryFactory.get(
					'repoChangeRequestActions'
				).export(multiple ? entityIdsToExport : entityId);
				const header = headers['content-disposition'];
				const fileName = header.split('filename=')[1].split(';')[0].replace(/"/g, '');
				const url = URL.createObjectURL(new Blob([JSON.stringify(fileContent)]));

				downloadFile(url, fileName);

				URL.revokeObjectURL(url);
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				delete this.entityLoadingMap[entityId];
				this.entityLoadingMap = { ...this.entityLoadingMap };

				this.multipleExportLoading = false;
				this.$refs.changeRequestList.entityCollection.forEach(
					(changeRequest) => (changeRequest.exportSelect = false)
				);
			}
		},
		filesChange(event) {
			if (event.target.files?.length) {
				const formData = new FormData();
				formData.append('file', event.target.files[0]);

				this.importChangeRequest(formData);
			}
		},
		async importChangeRequest(formData) {
			try {
				this.importFileConfig.loading = true;

				await RepositoryFactory.get('repoChangeRequestActions').import(formData);

				this.$refs.changeRequestList.fetch();
			} catch (e) {
				EventBus.$emit('global-error', e);
			} finally {
				this.importFileConfig.loading = false;
			}
		},
		async onMoreButtonItemClick({ item }, changeRequest) {
			if (item.value === EXPORT) {
				this.exportChangeRequest(changeRequest.id, false);
			} else if (item.value === ENVIRONMENTS) {
				this.showEnvironmentsActionsDialog(changeRequest);
			} else if (item.value === OVERRIDE) {
				try {
					await RepositoryFactory.get('repoChangeRequestActions').updateStatus(changeRequest?.id);
					this.$refs?.changeRequestList?.fetch();
				} catch (e) {
					EventBus.$emit('global-error', e);
				}
			}
		},
		onEnvironmentsActionsDialogClose() {
			this.hideEnvironmentsActionsDialog();
		},
		showEnvironmentsActionsDialog(changeRequest) {
			this.environmentsActionsDialogTitle = changeRequest.name ?? NO_NAME;
			this.environmentsActionsDialogVisible = true;
			this.selectedChangeRequest = changeRequest;
		},
		hideEnvironmentsActionsDialog() {
			this.environmentsActionsDialogTitle = '';
			this.environmentsActionsDialogVisible = false;
		},
		handleExportSelection(entity, event) {
			const entityIndexInEntityList = this.$refs.changeRequestList.entityCollection.findIndex(
				(changeRequest) => changeRequest.id === entity.id
			);
			this.$refs.changeRequestList.entityCollection[entityIndexInEntityList].exportSelect = event;
			this.triggerComputed++;
		},
		handleDialogUat(value) {
			this.uatDialog = value;
		},
		getCurrentScenario(wizardType) {
			return wizardType === CR_TYPES.MODIFY
				? SCENARIO_KEYS_ENUM.MODIFY_PARTNER
				: SCENARIO_KEYS_ENUM.NEW_PARTNER;
		},
		getActionWithScenario(action, wizardType, entity) {
			this.hasDeployAccess(action, entity);
			return { ...action, scenario: this.getCurrentScenario(wizardType) };
		},
		getActionWithPermission(action, wizardType, entity) {
			if (action.name === 'Deploy') this.hasDeployAccess(action, entity);
			if (action.name === 'Reject CR' && this.isProductionEnabled)
				this.hasRejectAccess(action, entity);
			return { ...action };
		},
		hasDeployAccess(action, entity) {
			const isTaxUser = this.getUser?.isTaxDeployUser;
			const isTaxExemptionUser = this.getUser?.isTaxExemptionDeployUser;
			const isDeployUser = this.getUser?.isDeployUser;
			const isTaxCr = entity?.createdByRole?.includes(ROLE_ID_LIST.PCW_TAX_USER);
			const isTaxExemptionCr = entity?.createdByRole?.includes(ROLE_ID_LIST.PCW_TAX_EXEMPTION_USER);
			const isTaxCrEnabled = this.getSystemInfo?.toggleInfo?.toggleConfig?.find(
				(el) => el?.key === 'wizard.tax.user.create.cr.enabled'
			)?.value;
			const isTaxExemptionCrEnabled = this.getSystemInfo?.toggleInfo?.toggleConfig?.find(
				(el) => el?.key === 'wizard.tax.exemption.team.create.cr.enabled'
			)?.value;
			const isDeployRole = this.getUser?.roleIds?.some((role) =>
				[
					ROLE_ID_LIST.PCW_WHSL_OPERATIONS,
					ROLE_ID_LIST.PCW_WHSL_OPERATIONS_DEPLOY,
					ROLE_ID_LIST.PCW_WRITE_EDIT,
					ROLE_ID_LIST.PCW_DEPLOY_ACCESS,
					ROLE_ID_LIST.PCW_SUPER_USER,
				].includes(role)
			);
			const isApprovedCr = [
				CHANGE_REQUEST_STATUSES.WQE_APPROVED,
				CHANGE_REQUEST_STATUSES.OVERRIDE_APPROVED,
			].includes(entity?.status);

			if (isTaxCr && isTaxCrEnabled) {
				action.disabled = !(isTaxUser || isDeployUser);
			} else if (isTaxExemptionCr && isTaxExemptionCrEnabled) {
				action.disabled = !(isTaxExemptionUser || isDeployUser);
			} else if (isDeployRole && this.isProductionEnabled) {
				action.disabled =
					isApprovedCr && this.getPocAccounts(entity) ? !this.isProductionEnabled : true;
			}
		},

		hasRejectAccess(action, entity) {
			const isDeployRole = this.getUser?.roleIds?.some((role) =>
				[
					ROLE_ID_LIST.PCW_WHSL_OPERATIONS,
					ROLE_ID_LIST.PCW_WHSL_OPERATIONS_DEPLOY,
					ROLE_ID_LIST.PCW_WRITE_EDIT,
					ROLE_ID_LIST.PCW_DEPLOY_ACCESS,
					ROLE_ID_LIST.PCW_SUPER_USER,
				].includes(role)
			);
			const isRejectedCr = [
				CHANGE_REQUEST_STATUSES.WQE_APPROVED,
				CHANGE_REQUEST_STATUSES.WQE_REJECTED,
				CHANGE_REQUEST_STATUSES.WQE_TESTING,
			].includes(entity?.status);

			if (isDeployRole) {
				action.disabled = !isRejectedCr;
			}
		},
		async discardOverride(id) {
			await RepositoryFactory.get('repoChangeRequest')
				.get(id)
				.then(async ({ data: changeRequestData }) => {
					const action = changeRequestData?.changeSet?.find(
						(item) => item.action === WIZARD_ACTIONS.UPSERT_OVERRIDE_TAX
					);
					if (action) {
						const changeRequest = cloneDeep(changeRequestData);
						changeRequest.changeSet = changeRequest?.changeSet?.filter(
							(item) => item.action !== WIZARD_ACTIONS.UPSERT_OVERRIDE_TAX
						);
						await this.$store.dispatch('changeRequest/postChangeRequest', {
							id: changeRequest.id,
							entity: changeRequest,
						});
					}
				});
		},
	},
};
</script>

<style scoped></style>
