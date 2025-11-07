<template>
	<div class="tmo-environments-actions">
		<div>
			<status-chips-component
				class="tmo-environments-actions__status"
				dictionary-type="ChangeRequestTypeDictionary"
				:status-id="changeRequest.wizardType"
			/>

			<status-chips-component
				class="tmo-environments-actions__status"
				dictionary-type="ChangeRequestStatusDictionary"
				:status-id="changeRequest.status"
			/>
		</div>

		<div class="tmo-environments-actions__table-wrapper">
			<entity-data-table
				entity-headers-name="headersEnvironmentsActions"
				item-no-delete
				item-no-edit
				disable-search
				:entities="entities"
				:loading="loading"
				@refreshDataTableData="fetchEnvironments"
			>
				<template v-slot:custom.status="{ entity }">
					<div class="d-inline-flex">
						<entity-value-render
							:entity="entity"
							:definition="{
								value: 'status',
								type: 'color-status',
								listName: 'ChangeRequestStatusDictionary',
							}"
							fetch-reference
						/>

						<span class="pa-1">
							{{ $t('app.label.tmo.IN_ENVIRONMENT', { environment: entity.name }) }}
						</span>
					</div>
				</template>

				<template v-slot:custom.lastModifiedDate="{ entity }">
					<entity-value-render
						renderFullTimestamp
						:entity="entity"
						:definition="{
							value: 'lastModifiedDate',
							type: 'dateTime',
						}"
					/>
				</template>

				<template v-slot:entityManagementActionsPrepend="{ entity }">
					<div v-if="entity.transition && entity.transition !== '9162923677313774444'" class="mr-4">
						{{ getDictionaryListValueText('TransitionsDictionary', entity.transition) }}
					</div>

					<entity-secure-button
						v-else
						v-for="changeRequestAction of getActions(entity.status)"
						permission-type="ChangeRequest"
						content-class="mr-1"
						:key="changeRequestAction.name"
						:name="changeRequestAction.name"
						:icon="changeRequestAction.icon"
						:icon-tooltip-text="changeRequestAction.name"
						:permission-key="changeRequestAction.permissionKey"
						:loading="getActionLoading(changeRequestAction.action, entity.id)"
						@click="showConfirmationDialog(changeRequestAction.action, entity)"
					/>
				</template>

				<template v-slot:entityManagementActionsAppend="{ entity }">
					<entity-secure-button
						v-if="showLastError(entity)"
						name="error"
						icon="mdi-alert-circle"
						:icon-tooltip-text="entity.lastActiveError.errorMessage || entity.lastActiveError.name"
						permission-type="ChangeRequest"
						content-class="mr-1 red--text"
						icon-only
					/>
				</template>
			</entity-data-table>
		</div>

		<tmo-entity-simple-dialog
			v-if="confirmationDialogConfig"
			button-name="continue"
			:show-dialog="confirmationDialogVisible"
			:message="confirmationDialogConfig.message"
			:title="confirmationDialogConfig.title"
			:button-type="confirmationDialogConfig.buttonType"
			@onOk="dispatchActionChangeRequest"
			@onCancel="hideConfirmationDialog"
		/>
	</div>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import StatusChipsComponent from '@/components/commons/StatusChipsComponent.vue';
import EntityDataTable from '@/components/commons/EntityDataTable.vue';
import { TmoChangeRequestDetailsType, TmoChangeRequestType } from '@/models/change-request.model';
import { TmoEnvironmentType } from '@/models/environments.model';
import {
	TmoActionType,
	TmoButtonType,
	TmoConfirmationDialogConfigType,
	TmoEnvironmentAction,
	TmoEnvironmentsActionsEntityType,
} from '@/components/tmo/change-requests/EnvironmentsActions/environmens-actions.model';
import { EventBus } from '@/plugins/event-bus';
import { CHANGE_REQUEST_STATUSES } from '@/utils/mixins/enums/tmo/change-request-statuses';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton.vue';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import {
	CANCEL,
	DEPLOY,
	ERROR_BUTTON_TYPE,
	NO_NAME,
	NOT_IMPORTED,
	PRIMARY_BUTTON_TYPE,
	PUSH,
} from '@/utils/mixins/enums/tmo/constants';
import TmoEntitySimpleDialog from '@/components/commons/tmo/TmoEntitySimpleDialog.vue';
import { LocaleMessages } from 'vue-i18n';
import EntityValueRender from '@/components/commons/EntityValueRender.vue';
import { namespace } from 'vuex-class';

const dictionary = namespace('dictionary');

const ALL_ACTIONS: readonly TmoEnvironmentAction[] = [
	{
		name: 'Close',
		icon: 'mdi-close',
		action: CANCEL,
		permissionKey: PERMISSION_KEYS_ENUM.CR_CANCEL,
	},
	{
		name: 'Deploy',
		icon: 'mdi-cogs',
		action: DEPLOY,
		permissionKey: PERMISSION_KEYS_ENUM.CR_APPROVE,
	},
	{
		name: 'Push',
		icon: 'mdi-exit-to-app',
		action: PUSH,
		permissionKey: PERMISSION_KEYS_ENUM.CR_PUSH,
	},
];

const TRANSITION_NONE = '9162923677313774444';

@Component({
	components: {
		StatusChipsComponent,
		EntityDataTable,
		EntitySecureButton,
		TmoEntitySimpleDialog,
		EntityValueRender,
	},
})
export default class TmoEnvironmentsActions extends Vue {
	@Prop()
	public changeRequest!: TmoChangeRequestType;

	public environments: TmoEnvironmentType[] = [];
	public environmentActions: TmoEnvironmentAction[] = [...ALL_ACTIONS];
	public loading = false;
	public confirmationDialogVisible = false;
	public confirmationDialogConfig: TmoConfirmationDialogConfigType | null = null;
	public actionLoadingMap: { id: string; action: TmoActionType } | null = null;

	@Watch('changeRequest')
	private changeRequestChange(): void {
		this.clearEnvironments();
		this.fetchEnvironments();
	}

	@dictionary.Getter
	public getDictionaryListValueText!: (type: string, transitionId: string) => string;

	get entities(): TmoEnvironmentsActionsEntityType[] {
		return this.environments.map((environment: TmoEnvironmentType) => {
			const status: string = environment.changeRequestDetails
				? environment.changeRequestDetails.status
				: NOT_IMPORTED;

			const environmentActionEntity: TmoEnvironmentsActionsEntityType = {
				id: environment.neighbour.id,
				name: environment.neighbour.name,
				baseUrl: environment.neighbour.baseUrl,
				status,
				lastModifiedDate: environment.changeRequestDetails?.lastModifiedDate ?? '',
				transition: environment.changeRequestDetails?.transition ?? '',
				lastActiveError: environment.changeRequestDetails?.lastActiveError,
			};

			return environmentActionEntity;
		});
	}

	public created(): void {
		this.fetchEnvironments();
	}

	public async fetchEnvironments(): Promise<void> {
		try {
			this.loading = true;

			const { data: environments } = await RepositoryFactory.get(
				'environmentsActions'
			).getEnvironments(this.changeRequest.id);

			this.environments = [...environments];
		} catch (e) {
			EventBus.$emit('global-error', e);
		} finally {
			this.loading = false;
		}
	}

	public getActions(statusId: string): TmoEnvironmentAction[] {
		const isAllowPushAction: boolean =
			this.changeRequest?.status === CHANGE_REQUEST_STATUSES.SUBMITTED ||
			this.changeRequest?.status === CHANGE_REQUEST_STATUSES.PUSHED ||
			this.changeRequest?.status === CHANGE_REQUEST_STATUSES.DEPLOYED;

		if (this.changeRequest?.transition !== TRANSITION_NONE) {
			return [];
		}

		if (
			statusId === CHANGE_REQUEST_STATUSES.SUBMITTED ||
			statusId === CHANGE_REQUEST_STATUSES.PUSHED
		) {
			return this.environmentActions.filter(
				(changeRequestAction) =>
					changeRequestAction.action === CANCEL || changeRequestAction.action === DEPLOY
			);
		} else if (
			isAllowPushAction &&
			(statusId === CHANGE_REQUEST_STATUSES.NOT_IMPORTED ||
				statusId === CHANGE_REQUEST_STATUSES.DRAFT)
		) {
			return this.environmentActions.filter(
				(changeRequestAction) => changeRequestAction.action === PUSH
			);
		} else {
			return [];
		}
	}

	public showLastError(entity: TmoEnvironmentsActionsEntityType): boolean {
		return !!(entity.status === CHANGE_REQUEST_STATUSES.PUSHED && entity.lastActiveError);
	}

	public getActionLoading(action: TmoActionType, environmentId: string): boolean {
		return this.actionLoadingMap?.id === environmentId && this.actionLoadingMap?.action === action;
	}

	public showConfirmationDialog(
		action: TmoActionType,
		environment: TmoEnvironmentsActionsEntityType
	): void {
		const message: string | LocaleMessages = this.$t(
			'app.label.MESSAGE_CR_POPUP_WITH_ENVIRONMENT',
			{
				action,
				name: this.changeRequest.name ?? NO_NAME,
				environment: environment.name ?? NO_NAME,
			}
		);
		const buttonType: TmoButtonType = action === CANCEL ? ERROR_BUTTON_TYPE : PRIMARY_BUTTON_TYPE;
		const title = this.$t('app.label.CONFIRM_CR');

		this.confirmationDialogConfig = {
			title,
			message,
			buttonType,
			action,
			changeRequestId: this.changeRequest.id,
			environmentId: environment.id,
		};

		this.confirmationDialogVisible = true;
	}

	public hideConfirmationDialog(): void {
		this.confirmationDialogVisible = false;
	}

	public async dispatchActionChangeRequest(): Promise<void> {
		this.hideConfirmationDialog();

		if (!this.confirmationDialogConfig) {
			return;
		}

		const environmentId: string = this.confirmationDialogConfig.environmentId;
		const action: TmoActionType = this.confirmationDialogConfig.action;
		const changeRequestId: string = this.confirmationDialogConfig.changeRequestId;

		try {
			this.actionLoadingMap = {
				id: environmentId,
				action,
			};

			let updatedChangeRequest: TmoChangeRequestDetailsType;

			if (action === PUSH) {
				const { data: changeRequestDetails } = await RepositoryFactory.get(
					'repoChangeRequestActions'
				).pushAction(changeRequestId, environmentId);

				updatedChangeRequest = { ...changeRequestDetails };
			} else {
				const { data: changeRequestDetails } = await this.$store.dispatch(
					'changeRequest/postChangeRequestAction',
					{
						action,
						environmentId,
						id: changeRequestId,
					}
				);

				updatedChangeRequest = { ...changeRequestDetails };
			}

			this.updateEnvironmentsData(updatedChangeRequest, environmentId);
		} catch (e) {
			EventBus.$emit('global-error', e);
		} finally {
			this.actionLoadingMap = null;
		}
	}

	private updateEnvironmentsData(
		updatedChangeRequest: TmoChangeRequestDetailsType,
		environmentId: string
	): void {
		this.environments = this.environments.map((environment: TmoEnvironmentType) => {
			const oldEnvironment = { ...environment };

			if (oldEnvironment.neighbour.id === environmentId) {
				return { ...oldEnvironment, changeRequestDetails: { ...updatedChangeRequest } };
			} else {
				return oldEnvironment;
			}
		});
	}

	private clearEnvironments(): void {
		this.environments = [];
	}
}
</script>

<style scoped lang="scss">
.tmo-environments-actions {
	&__table-wrapper {
		margin-top: 16px;
	}

	&__status {
		& + & {
			margin-left: 8px;
		}
	}
}
</style>
