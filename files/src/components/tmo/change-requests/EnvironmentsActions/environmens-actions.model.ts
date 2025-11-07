import { TmoNeighbourType } from '@/models/environments.model';
import { LocaleMessages } from 'vue-i18n';
import { TmoChangeRequestDetailsType } from '@/models/change-request.model';

export type TmoEnvironmentsActionsEntityType = Pick<TmoNeighbourType, 'id' | 'name' | 'baseUrl'> &
	Pick<
		TmoChangeRequestDetailsType,
		'status' | 'lastModifiedDate' | 'transition' | 'lastActiveError'
	>;

export type TmoActionType = 'deploy' | 'cancel' | 'push';

export type TmoEnvironmentAction = {
	name: 'Deploy' | 'Close' | 'Push';
	icon: 'mdi-cogs' | 'mdi-close' | 'mdi-exit-to-app';
	action: TmoActionType;
	permissionKey: string;
};

export type TmoButtonType = 'error' | 'primary';

export type TmoConfirmationDialogConfigType = {
	title: string | LocaleMessages;
	message: string | LocaleMessages;
	buttonType: TmoButtonType;
	action: TmoActionType;
	changeRequestId: string;
	environmentId: string;
};
