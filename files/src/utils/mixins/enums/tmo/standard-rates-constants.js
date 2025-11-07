export const INTL_STANDARD_RATES_TEMPLATE = Object.freeze({
	MVNO: '9165019374013098034',
	M2M: '9165139988913201690',
});

export const ILD_STANDARD_RATES_TEMPLATE = Object.freeze({
	MVNO: '9165432947213320624',
});

export const STANDARD_RATE_TABLE_CONFIG = Object.freeze({
	MVNO: {
		label: 'Set Standard MVNO Rates',
		action: 'setStandardMVNOrates',
	},
	M2M: {
		label: 'Set Standard M2M Rates',
		action: 'setStandardM2Mrates',
	},
	PARTNER: {
		label: 'Set Partner Standard Rates',
		action: 'setStandardPartnerRates',
	},
	COPY: {
		label: 'Copy Rates From First Row',
		action: 'copyRatesFirstRow',
	},
	CLEAR: {
		label: 'Clear All Rates',
		action: 'clearAllRates',
	},
});

export const STANDARD_RATE_ACTIONS = Object.freeze({
	MVNO: 'MVNO',
	M2M: 'M2M',
	PARTNER: 'PARTNER',
	COPY: 'COPY',
	CLEAR: 'CLEAR',
});

export const ILD_EVENT_CLASSES = Object.freeze({
	OFFNET: [{ id: '1474', name: 'Roaming ILD' }],
	ONNET: [{ id: '1473', name: 'Standard ILD' }],
});

export const DA_EVENT_CLASSES = Object.freeze({
	OFFNET: { id: '2', name: 'Roaming' },
	ONNET: { id: '1', name: 'Standard' },
});

export const PRICING_TYPE_NAMES = Object.freeze({
	INTL_VOICE: 'INTL Voice',
	INTL_SMS: 'INTL SMS',
	INTL_DATA: 'INTL Data',
	ILD_VOICE: 'ILD Voice',
});
