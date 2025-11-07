import { CHANGE_REQUEST_STATUSES } from '@/utils/mixins/enums/tmo/change-request-statuses';

// change request statuses
export const NOT_IMPORTED = CHANGE_REQUEST_STATUSES.NOT_IMPORTED;
export const CANCEL = 'cancel';
export const DEPLOY = 'deploy';
export const PUSH = 'push';

// change request list view
export const NO_NAME = '[no name]';

// button types
export const ERROR_BUTTON_TYPE = 'error';
export const PRIMARY_BUTTON_TYPE = 'primary';

export const FIELD_TYPE = {
	dateInput: 'date-input',
};

export const DEFAULT_LOCAL_TIMEOUT = 60000;
export const DEFAULT_SERVER_TIMEOUT = 900000;
export const DEFAULT_SERVER_NOTIFICATION_TIMEOUT = 300000;
