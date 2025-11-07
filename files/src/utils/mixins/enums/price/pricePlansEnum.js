import topLevelOfferingRepository from '@/utils/repository/tmo/offering/topLevelOfferingRepository';

export const PRICE_PLAN_TYPE = Object.freeze({
	MRC: 'mrc',
	DATA: 'data',
	SUSPEND: 'suspend',
	DORMANCY: 'dormancy',
	ACCESS: 'access',
	VOICE: 'voice',
	SMS: 'sms',
	MMS: 'mms',
	ILD_VOICE: 'ildVoice',
	SUSPEND_FEE: 'suspendFee',
	COMBINED_UNITS: 'combinedUnits',
	DA_VOICE: 'daVoice',
	INTL_VOICE: 'irpVoice',
	INTL_DATA: 'irpData',
	INTL_SMS: 'irpSms',
	ILD: 'ILD',
	DORMANCY_FEE: 'dormancyFee',
	SERVICE_FEE: 'serviceFee',
	PLATFORM_FEE: 'platformFee',
	SUSPEND_DORMANCY_FEE: 'suspendDormancyFee',
	SLO_PRICING: 'sloPricingConfiguration',
	ONE_TIME_CHARGES: 'oneTimeCharges',
	ONE_TIME_CHARGES_TIERS: 'oneTimeChargesTiers',
	ONE_TIME_CHARGES_EXCEPTIONS: 'oneTimeChargesExceptions',
	CUSTOMIZED: 'Customized',
	STANDARD: 'Standard',
	MPG: 'mpg',
	IRG: 'irg',
	MPG_TERMS: 'mpgTerms',
	MPG_COMMITMENTS: 'mpgCommitments',
	MPG_QR: 'mpgQr',
	BRPS_TERMS: 'brpsTerms',
	BRPS_QR: 'brpsQr',
	BRPS_REVENUE: 'brpsRevenue',
});

export const PRICE_PLAN_STATUSES = Object.freeze({
	ACTIVE: 'Active',
	NEW: 'New',
	EXPIRED: 'Expired',
	FUTURE: 'Future',
	DELETED: 'Deleted',
	PENDING_DELETE: 'Pending Delete',
});

export const PRICE_PLAN_MODE = Object.freeze({
	MODIFY: 'modify',
	CREATE: 'create',
});

export const PRICE_PLAN_FORM_STATE = Object.freeze({
	VIEW: 'view',
	EDIT: 'edit',
	CREATE: 'create',
});

export const MAP_PRICE_PLAN_STATUSES_TO_FORM_STATE = Object.freeze({
	ACTIVE: 'view',
	NEW: 'edit',
	EXPIRED: 'view',
	FUTURE: 'view',
	DELETED: 'view',
	'PENDING DELETE': 'view',
});

export const PRICE_PLAN_TYPE_MAPPING_TO_API = Object.freeze({
	MRC: 46,
	SUSPEND: 74,
	ACCESS: 109,
	DATA: 3,
	VOICE: 1,
	SMS: 2,
	MMS: '4',
	SUSPEND_FEE: 3,
	ILD_VOICE: 1,
	MRC_PPA_ID: '2,32',
	INTERNATIONAL_ROAMING_VOICE: '20',
	INTERNATIONAL_ROAMING_DATA: '21',
	INTERNATIONAL_ROAMING_SMS: '28',
	COMBINED_UNITS: 'Combined%20Units',
	DA_VOICE: 'Directory%20Assistance',
	ILD: 'ILD',
	DORMANCY_FEE_BY_SUSPENDED_DAYS: '34',
	DORMANCY_FEE_BY_SUBSCRIBER_COUNTS: '28',
});

export const PRICING_CATEGORY = Object.freeze({
	TIER_PRICING: 'Tier Pricing',
	STANDARD_PRICING: 'Standard Pricing',
});

export const PRICING_MRC_UNIT_OF_MEASUREMENT_FILTER = Object.freeze({
	SUBSCRIBE_USAGE: ['KB', 'MB', 'GB'],
	COUNT_USAGE: ['Count'],
	MINUTE_USAGE: ['Minute'],
	BYTE_USAGE: ['MB', 'GB'],
});

export const PRICING_MRC_FIELDS_DICTIONARY = Object.freeze({
	UNIT_OF_MEASUREMENT: 'UnitOfMeasurement',
	MRC_AGGREGATION_TYPE: 'MrcAggregationType',
});

export const PRICING_MRC_THRESHOLD_VALUES = Object.freeze({
	SUBSCRIBE_USAGE: 'SubscriberUsage',
	TOT_AVG_ACT_SUB_CNT: 'Tot Avg Act Sub Cnt by Plan',
	BILL_DAY_TOTAL_ACCT_SUB_CNT: 'Bill Day Tot Act Sub Cnt by Plan',
	TOT_ONNET_VOICE_USAGE: 'Tot On-Net Voice Usg by Plan',
	TOT_DOM_ROM_VOICE_USAGE: 'Tot Dom Roam Voice Usg by Plan',
	AVG_SUB_ONNET_VOICE_USAGE: 'Avg Sub On-Net Voice Usg by Plan',
	AVG_SUB_ONNET_GPRS_USAGE: 'Avg Sub On-Net GPRS Usg by Plan',
	TOT_ONNET_GPRS_USAGE: 'Tot On-Net GPRS Usg by Plan',
	TOT_DOM_ROM_GPRS_USAGE: 'Tot Dom Roam GPRS Usg by Plan',
});

export const PRICING_ACTIONS = Object.freeze({
	ADD: 'Add',
	MODIFY: 'Modify',
	TERMINATE: 'Terminate',
});

export const PRICING_OPTIONS = Object.freeze({
	OVERAGE: 'Overage',
	ON_NET_PRICING: 'On-Net Pricing',
	DOMESTIC_ROAMING: 'Domestic Roaming',
});

export const PRICING_TYPE = Object.freeze({
	TIER_PRICING: 'Tier Pricing',
	NON_TIERED: 'Non-Tiered',
});

export const PRICE_PLAN_CONFIGURATION_TYPE = Object.freeze({
	MONTHLY_TYPE: '9164228804013776181',
	ANNUAL_TYPE: '9164228805013776181',
	MONTHLY_TYPE_NAME: 'NBIoT Upfront/Prepaid Monthly Price Plan',
	ANNUAL_TYPE_NAME: 'NBIoT Upfront/Prepaid Annual Price Plan',
	STANDARD: '9164228803013776181',
});

export const TLO_OFFERING_NBIOT_TEMPLATE = Object.freeze({
	MONTHLY: '9163322270665832222',
	ANNUAL: '9163322270665832117',
});

export const IMSI_PRICE_PLAN_TYPE = Object.freeze({
	IMSI_FROM_CDR: 'IMSI from CDR',
	IMSI_FROM_FILE: 'IMSI from File',
	IMSI_FROM_RANGES: 'IMSI from Ranges',
	IMSI_FROM_IMSI_RANGES: 'IMSI from IMSI Ranges',
});

export const PRICING_OTC_VOICE_OR_DATA_ENABLED = Object.freeze({
	VOICE_ENABLED: 'Voice Enabled',
	DATA_ENABLED: 'Data Enabled',
});

export const PRICING_OTC_TIER_LEVEL = Object.freeze({
	PARTNER_LEVEL: 'Partner Level',
	BRAND_LEVEL: 'Brand',
	TLO_LEVEL: 'TLO Level',
	WPS_LEVEL: 'WPS Level',
});

export const PRICE_PLAN_ATTRIBUTES = Object.freeze({
	PRICING_STD_SUSPEND_MRC: 'Pricing_Std_Suspend_MRC',
	PRICING_ACCESS_MRC: 'Pricing_Access_MRC',
	PRICING_MRC: 'Pricing_MRC',
	PRICING_SUSPEND_MRC: 'Pricing_Suspend_MRC',
	DORMANCY_FEE_MRC: 'DormancyFee_MRC',
});

export const FEE_TYPE_LEVEL = Object.freeze({
	PARTNER: 'partner',
	PLAN: 'plan',
});

export const SUSPEND_THRESHOLD_TYPE = Object.freeze({
	SUSPEND_DAYS: 'Dormancy Fee By Suspended Days',
	SUBSCRIBER_COUNTS: 'Dormancy Fee By Subscriber Counts',
});

export const SUSPEND_DORMANCY_FEE = Object.freeze({
	CATEGORY: { id: 'Dormancy Charge', name: 'Dormancy Charge' },
	CODE_TAX_CATEGORY: { id: '10039', name: '8|9  -  NO TAX|NO TAX' },
});

export const SUSPEND_DORMANCY_CONFIGURATION_TYPE = Object.freeze({
	PLAN_LEVEL_SUSPEND: 'PLAN_LEVEL_SUSPEND',
	DORMANCY: 'DORMANCY',
	PARTNER_SUSPEND: 'PARTNER_SUSPEND',
});

export const MRC_PRICE_CATEGORIES = Object.freeze({
	ACCESS_FEE: 'Access Fee',
	DORMANCY_CHARGE: 'Dormancy Charge',
	FEATURE_CHARGE: 'Feature Charge',
	MISC_CHARGE: 'Misc Charge',
	PLAN_CHARGE: 'Plan Charge',
});

export const DEFAULT_RATING = Object.freeze({
	STANDARD_911: 'Standard 911',
	ROAMING_911: 'Roaming 911',
	STANDARD_988: 'Standard 988',
	ROAMING_988: 'Roaming 988',
	STANDARD: 'Standard',
	STANDARD_2G: 'Standard 2G',
	STANDARD_3G: 'Standard 3G',
	STANDARD_5G: 'Standard 5G',
	STANDARD_LTE: 'Standard LTE',
	STANDARD_WIFI: 'Standard WiFi',
	STANDARD_VOICE_ONNet: 'Standard Voice On-net',
	STANDARD_MMS: 'Standard MMS',
	CUSTOMIZED_MMS: 'Customized MMS',
	NEAREST: 'Nearest',
	NONE: 'None',
	ROUNDUP: 'RoundUp',
	NA: 'N/A',
	MINUTE: 'Minute',
	MESSAGE_COUNT: 'Message Count',
	LOCAL_AIRTIME_INTERSTATE: 'Local Airtime/interstate',
	LOCAL_AIRTIME_INTRASTATE: 'Local Airtime/intrastate',
	LOCAL_DISTANCE_DOMESTIC_INTERSTATE: 'Long Distance Domestic/interstate',
	LOCAL_DISTANCE_DOMESTIC_INTRASTATE: 'Long Distance Domestic/intrastate',
	MMS_MO: 'MMS - MO',
	MMS_MT: 'MMS - MT',
	DIRECTORY_ASSISTANCE: 'Directory Assistance',
	ILD_VOICE_PRICING: 'ILD Voice Pricing',
	IRG_PRICING: 'IRG Pricing',
});

export const ROAMING_TYPE = Object.freeze({
	INTL_VOICE: 'International Voice',
	INTL_DATA: 'International Data',
	INTL_SMS: 'International SMS',
});
