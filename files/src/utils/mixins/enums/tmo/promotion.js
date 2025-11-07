import { FIELD_TYPE } from '@/utils/mixins/enums/tmo/constants';

export const ATTRIBUTES = Object.freeze([
	{ id: '2', name: 'Brand', fieldType: 'custom' },
	{ id: '5', name: 'TLO', fieldType: 'custom' },
	{ id: '7', name: 'PricePlan', fieldType: 'custom' },
	{ id: '4', name: 'NSPID', fieldType: 'text-input' },
	{ id: '3', name: 'OSPID', fieldType: 'text-input' },
	{ id: '52', name: 'Count of Active Days', fieldType: 'number-input' },
	{
		id: '1',
		name: 'Activation Date',
		fieldType: FIELD_TYPE.dateInput,
	},
	{
		id: '8',
		name: 'PricePlan Start Date',
		fieldType: FIELD_TYPE.dateInput,
	},
	{
		id: '6',
		name: 'TLO Start Date',
		fieldType: FIELD_TYPE.dateInput,
	},
	{ id: '12', name: 'Brand', fieldType: 'custom' },
	{ id: '14', name: 'Cost Band', fieldType: 'custom' },
	{ id: '13', name: 'Event Class', fieldType: 'custom' },
	{ id: '15', name: 'Overage Sub Type', fieldType: 'custom' },
	{ id: '11', name: 'PricePlan', fieldType: 'custom' },
	{ id: '9', name: 'Product Price Attribute', fieldType: 'custom' },
	{ id: '10', name: 'TLO', fieldType: 'custom' },
]);

export const OPERATOR = Object.freeze({
	OR: '5',
	AND: '4',
	STANDARD: '1',
});

export const CUSTOM_ATTRIBUTES = Object.freeze({
	TLO: '5',
	BRAND: '2',
	PRICE_PLAN: '7',
	BRAND2: '12',
	COST_BAND: '14',
	EVENT_CLASS: '13',
	OVERAGE: '15',
	PRICE_PLAN2: '11',
	PRODUCT: '9',
	TLO2: '10',
});

export const PROMOTION_COMMON_CONSTANTS = Object.freeze({
	ELIGIBILITY: '53',
	COUNT_ACTIVE_DAYS_ATTRIBUTE: '52',
	EQUALS_TO_MATCH_TYPE: 'equals to',
});

export const PROMOTION_STATUS = Object.freeze({
	ACTIVE: 'Active',
	INACTIVE: 'Inactive',
	TERMINATE: 'Terminate',
	EXPIRED: 'Expired',
});

export const PERIOD_TYPE = Object.freeze({
	CALENDAR_BASED: { id: 'Calendar Based', name: 'Calendar Based' },
	DURATION_BASED: { id: 'Duration Based', name: 'Duration Based' },
});

export const BILLING_RATING_EVENT_TYPE_ID = Object.freeze({
	46: { name: 'MRC', ratingId: null },
	33: { name: 'VOICE', ratingId: 1 },
	35: { name: 'GPRS', ratingId: 3 },
	37: { name: 'SMS', ratingId: 2 },
	39: { name: 'MMS', ratingId: 4 },
	43: { name: 'VOICE_OVERAGE', ratingId: 1 },
	44: { name: 'SMS_OVERAGE', ratingId: 2 },
	45: { name: 'GPRS_OVERAGE', ratingId: 3 },
	36: { name: 'INTL_GPRS', ratingId: 21 },
	34: { name: 'INTL_VOICE', ratingId: 20 },
	38: { name: 'INTL_SMS', ratingId: 28 },
});

export const MATCH_TYPE_REFERENCE_VALUES = Object.freeze([
	{ id: '3', name: 'equals to' },
	{ id: '11', name: 'not equal to' },
]);

export const MATCH_TYPE_COUNT_ACTIVE_DAYS_VALUES = Object.freeze([{ id: '3', name: 'equals to' }]);
