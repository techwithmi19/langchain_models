export const MPG_PERIOD_TYPE = Object.freeze({
	CHARGE_PERIOD: 'Charge Period',
	COMMITMENT_PERIOD: 'Commitment Period',
	NONE: 'None',
	BOTH: 'Both',
});

export const MPG_DISCLAIMER_ID = Object.freeze({
	HISTORICAl_DISCLAIMER: 'historical_disclaimer',
	MPG_DISCLAIMER: 'mpg_disclaimer',
});

export const MPG_QR = Object.freeze({
	ALL: 'ALL',
	ASSOCIATED: 'associated',
	PRIMARY: 'primary',
	SELECT_ALL: 'Select All',
});

export const MPG_QR_EVENT = Object.freeze({
	DELETE: 'delete',
	REVERT: 'revert',
	ADD: 'add',
});

export const MPG_QR_DELETE_MSG = Object.freeze({
	SELECTED: 'only selected QR',
	ALL: 'all the deleted QR',
});

export const MPG_STATUS = Object.freeze({
	ACTIVE: 'ACTIVE',
	DRAFT: 'DRAFT',
	PENDING_ACTIVATION: 'PENDING ACTIVATION',
});
