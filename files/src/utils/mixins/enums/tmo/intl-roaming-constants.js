export const INTERNATIONAL_ROAMING_TYPE = Object.freeze({
	VOICE: 'VOICE',
	DATA: 'DATA',
	SMS: 'SMS',
});

export const CHARGE_UOM_DEFAULT_VALUE = Object.freeze({
	DATA: { id: 'MB', name: 'MB' },
	SMS: { id: 'Message Count', name: 'Message Count' },
	VOICE: { id: 'Minute', name: 'Minute' },
});

export const REFERENCE_QUERY_VALUE = Object.freeze({
	DATA: '15',
	SMS: '24',
	VOICE: '16',
});
