import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';

const EMPTY_LIST = [
	{
		value: null,
		text: 'LIST IS EMPTY',
	},
];

const TMO_DICTIONARY_MAPPING = {
	'9135888560413426581': 'PartnerAccountStatusDictionary',
	'7021759771013444983': 'OfferingStatusDictionary',
	'9148032178013405759': 'PoolOfferTypeDictionary',
	'9152673168813311344': 'NotificationFormatDictionary',
	'9144533842313303498': 'BillingIndicatorDictionary',
	'9149426139113261039': 'ReportsAllowedDictionary',
	'9147034454513378238': 'CurrentOperationDictionary',
	'9147076913013385744': 'ACRTypeDictionary',
	'9147036200013379111': 'ACRStatusDictionary',
	'9162676449013532296': 'ChangeRequestStatusDictionary',
	'9162676449913532196': 'ChangeRequestTypeDictionary',
	'9132303543213909101': 'CharacteristicTypeDictionary',
	'9162923673413774444': 'TransitionsDictionary',
	'9146478029413613222': 'SuspendMrcValueAllowed',
	'9150739980413292297': 'RequestedBillCycleRunDate',
	'9150745883913293413': 'RequestedBillPeriodCloseDate',
	'9150944302713529841': 'PartnerDufFrequency',
	'9164228806413776181': 'PricePlanType',
	'9170118117813668200': 'ChangeRequestCrCategory',
	pricingType: 'PricingType',
	mrcAggregationType: 'MrcAggregationType',
	thresholdValueAttribute: 'ThresholdValueAttribute',
	chargeAppliedAttribute: 'ChargeAppliedAttribute',
	unitOfMeasurement: 'UnitOfMeasurement',
	costRounding: 'CostRounding',
	scalarRounding: 'ScalarRounding',
	scalarRoundingUnit: 'scalarRoundingUnit', // TODO: need to refactor
	itaType: 'itaType',
	promotionUom: 'promotionUom',
	otcTierLevel: 'otcTierLevel',
	partnerCategory: 'partnerCategory',
};

const state = {
	staticLists: {
		changeRequestStatus: [
			{
				text: 'Open',
				value: 'Open',
				isEnabled: true,
			},
			{
				text: 'Developed',
				value: 'Developed',
				isEnabled: true,
			},
			{
				text: 'Rejected',
				value: 'Rejected',
				isEnabled: true,
			},
		],
		environmentType: [
			{
				value: 'catalogRuntime',
				text: 'Catalog Runtime',
				isEnabled: true,
			},
			{
				value: 'masterECAEnvironment',
				text: 'Master ECA Environment',
				isEnabled: true,
			},
			{
				value: 'distributionECAEnvironment',
				text: 'Distribution ECA Environment',
				isEnabled: true,
			},
			{
				value: 'contentHubEnvironment',
				text: 'Content Hub Environment',
				isEnabled: true,
			},
			{
				value: 'rtcdEnvironment',
				text: 'RTCD Environment',
				isEnabled: true,
			},
		],
		configurationPermissionType: [
			{
				value: 'manage',
				text: 'Manage',
				isEnabled: true,
			},
			{
				value: 'create',
				text: 'Create',
				isEnabled: true,
			},
			{
				value: 'read',
				text: 'Read',
				isEnabled: true,
			},
			{
				value: 'update',
				text: 'Update',
				isEnabled: true,
			},
			{
				value: 'delete',
				text: 'Delete',
				isEnabled: true,
			},
			{
				value: 'show',
				text: 'Show (only for menu)',
				isEnabled: true,
			},
		],
		productOfferingRelationType: [
			{
				text: 'Offering-to-Offering',
				value: 'O2O',
				isEnabled: true,
			},
			{
				text: 'Category-to-Offering',
				value: 'C2O',
				isEnabled: true,
			},
			{
				text: 'Offering-to-Category',
				value: 'O2C',
				isEnabled: true,
			},
		],
		prodOfferingPriceDownPaymentType: [
			{
				text: 'Monetary',
				value: 'Monetary',
				isEnabled: true,
			},
			// {
			// 	text: 'Percentage',
			// 	value: 'Percentage',
			// 	isEnabled: true,
			// },
		],
		promotionMonetaryFilterOperator: [
			{
				text: 'equals',
				value: 'equals',
				isEnabled: true,
			},
			{
				value: 'notEquals',
				text: 'not equals',
				isEnabled: true,
			},
			{
				value: 'within',
				text: 'within',
				isEnabled: true,
			},
			{
				value: 'notWithin',
				text: 'not within',
				isEnabled: true,
			},
		],
		policyStatementOperator: [
			{
				text: 'equals',
				value: 'equals',
				isEnabled: true,
			},
			{
				value: 'notEquals',
				text: 'not equals',
				isEnabled: true,
			},
			// 'within',
			{
				value: 'within',
				text: 'within',
				isEnabled: true,
			},
			{
				value: 'notWithin',
				text: 'not within',
				isEnabled: true,
			},
			{
				text: 'in',
				value: 'in',
				isEnabled: true,
			},
			{
				value: 'notIn',
				text: 'not in',
				isEnabled: true,
			},
			{
				value: 'empty',
				text: 'empty',
				isEnabled: true,
			},
			{
				value: 'notEmpty',
				text: 'not empty',
				isEnabled: true,
			},
		],
		ProdOfferingPriceRbmPeriodUnit: [
			{
				text: 'days',
				value: 'DAYS',
				isEnabled: true,
			},
			{
				text: 'months',
				value: 'MONTHS',
				isEnabled: true,
			},
			{
				text: 'weeks',
				value: 'WEEKS',
				isEnabled: true,
			},
		],
		ProdOfferingPriceChargeType: [
			{
				text: 'Activation Fee',
				value: 'ACTIVATION_FEE',
				isEnabled: true,
			},
			{
				text: 'Deactivation Fee',
				value: 'DEACTIVATION_FEE',
				isEnabled: true,
			},
			{
				text: 'Recurring Charge',
				value: 'RECURRING_CHARGE',
				isEnabled: true,
			},
			{
				text: 'Suspension Fee',
				value: 'SUSPENSION_FEE',
				isEnabled: true,
			},
			{
				text: 'Suspension Recurring Charge',
				value: 'SUSPEND_RECURRENT_CHARGE',
				isEnabled: true,
			},
			{
				text: 'Reactivation Fee',
				value: 'REACTIVATION_FEE',
				isEnabled: true,
			},
		],
		ProdOfferingPriceRecurringChargeType: [
			{
				text: 'Monthly',
				value: 'MONTHLY_CHARGE',
				isEnabled: true,
			},
			{
				text: 'Daily',
				value: 'DAILY_CHARGE',
				isEnabled: true,
			},
			{
				text: 'Quarterly',
				value: 'QUARTERLY_CHARGE',
				isEnabled: true,
			},
			{
				text: 'Annual',
				value: 'YEARLY_CHARGE',
				isEnabled: true,
			},
		],
		ProdOfferingPriceChargeOverrideType: [
			{
				text: 'Monetary',
				value: 'Monetary',
				isEnabled: true,
			},
		],
		ProdOfferingPriceChargeModType: [
			{
				text: 'Absolute',
				value: 'ABSOLUTE',
				isEnabled: true,
			},
			{
				text: 'No Charge',
				value: 'NO_CHARGE',
				isEnabled: true,
			},
		],
		ProdOfferingPriceAdpModType: [
			{
				text: 'No Modifier',
				value: 'NO_MODIFIER',
				isEnabled: true,
			},
			{
				text: 'Override',
				value: 'OVERRIDE',
				isEnabled: true,
			},
			{
				text: 'Monetary Modifier',
				value: 'MONETARY_MODIFIER',
				isEnabled: true,
			},
			{
				text: 'Percentage Modifier',
				value: 'PERCENTAGE_MODIFIER',
				isEnabled: true,
			},
			{
				text: 'No Charge',
				value: 'NO_CHARGE',
				isEnabled: true,
			},
		],
		chargePeriodUnitType: [
			{
				text: 'Month',
				value: 'Month',
				isEnabled: true,
			},
			{
				text: 'Day',
				value: 'Day',
				isEnabled: true,
			},
			{
				text: 'Week',
				value: 'Week',
				isEnabled: true,
			},
			{
				text: 'Year',
				value: 'Year',
				isEnabled: true,
			},
			{
				text: 'Quarter',
				value: 'Quarter',
				isEnabled: true,
			},
		],
		chargePeriodUnitBillingInstallmentsType: [
			{
				text: 'Month',
				value: 'Month',
				isEnabled: true,
			},
		],
		priceTypeType: [
			{
				text: 'Recurrent',
				value: 'Recurrent',
				isEnabled: true,
			},
			{
				text: 'Non Recurrent',
				value: 'NonRecurrent',
				isEnabled: true,
			},
			{
				text: 'Usage',
				value: 'Usage',
				isEnabled: true,
			},
		],
		BusinessPolicyActionAlertLevel: [
			{
				value: 'Error',
				text: 'Error',
				isEnabled: true,
			},
			{
				value: 'Warning',
				text: 'Warning',
				isEnabled: true,
			},
		],
		businessPolicyStatementOperator: [
			{
				value: 'equals',
				text: 'equals',
				isEnabled: true,
			},
			{
				value: 'notEquals',
				text: 'not equals',
				isEnabled: true,
			},
			{
				value: 'in',
				text: 'in',
				isEnabled: true,
			},
			{
				value: 'notIn',
				text: 'not in',
				isEnabled: true,
			},
			{
				value: 'within',
				text: 'within',
				isEnabled: true,
			},
			{
				value: 'notWithin',
				text: 'not within',
				isEnabled: true,
			},
			{
				value: 'contains',
				text: 'contains',
				isEnabled: true,
			},
			{
				value: 'empty',
				text: 'empty',
				isEnabled: true,
			},
			{
				value: 'notEmpty',
				text: 'not empty',
				isEnabled: true,
			},
		],
		businessPolicyRuleBehaviour: [
			{
				value: 'Installation',
				text: 'Installation',
				isEnabled: true,
			},
			{
				value: 'Retention',
				text: 'Retention',
				isEnabled: true,
			},
			{
				value: 'InstallationAndRetention',
				text: 'Installation & Retention',
				isEnabled: true,
			},
		],
		loaderStatus: [
			{
				value: 'New',
				text: 'New',
				isEnabled: true,
			},
			{
				value: 'InProgress',
				text: 'InProgress',
				isEnabled: true,
			},
			{
				value: 'Completed',
				text: 'Completed',
				isEnabled: true,
			},
			{
				value: 'Error',
				text: 'Error',
				isEnabled: true,
			},
		],
		loaderJobType: [
			{
				value: 'Import',
				text: 'Import',
				isEnabled: true,
			},
			{
				value: 'Export',
				text: 'Export',
				isEnabled: true,
			},
		],
		priceDetailsType: [
			{
				value: 'PRODUCT_OFFERING',
				text: 'Product Offering',
				isEnabled: true,
			},
			{
				value: 'PROMOTION',
				text: 'Promotion',
				isEnabled: true,
			},
		],
		entityTestEntityType: [
			{
				value: 'ProductOffering',
				text: 'Product Offering',
				isEnabled: true,
			},
			{
				value: 'Promotion',
				text: 'Promotion',
				isEnabled: true,
			},
			{
				value: 'SoftBundledOffering',
				text: 'Soft Bundled Offering',
				isEnabled: true,
			},
			{
				value: 'BusinessPolicyRule',
				text: 'Business Policy Rule',
				isEnabled: true,
			},
		],
		sessionType: [
			{
				value: 'Synchronization',
				text: 'Synchronization',
				isEnabled: true,
			},
			{
				value: 'Distribution',
				text: 'Distribution',
				isEnabled: true,
			},
			{
				value: 'TransformCatalog',
				text: 'Transformation',
				isEnabled: true,
			},
			{
				value: 'TransformEnrichments',
				text: 'Enrichments',
				isEnabled: true,
			},
			{
				value: 'Comparison',
				text: 'Comparison',
				isEnabled: true,
			},
		],
		TangibleProductSaleTypeProductType: [
			{
				value: 'PRODUCT_TYPE_STANDARD',
				text: 'Product',
				isEnabled: true,
			},
			{
				value: 'ONE_TIME_CHARGE',
				text: 'OTC',
				isEnabled: true,
			},
		],
		AssociationEntityType: [
			{
				value: 'ProductOffering',
				text: 'Product Offering',
				isEnabled: true,
			},
			{
				value: 'TangibleProduct',
				text: 'Tangible Product',
				isEnabled: true,
			},
		],
		BusinessPolicyConditionCalculationMode: [
			{
				value: 'IBS',
				text: 'IBS',
				isEnabled: true,
			},
			{
				value: 'QUOTE',
				text: 'Quote',
				isEnabled: true,
			},
			{
				value: 'ALL',
				text: 'All',
				isEnabled: true,
			},
		],
		ReratedEventsTaxMode: [
			{
				value: 'RERATED_EVENTS_TAX_MODE_PREDECESSOR',
				text: 'Tax each rerated event as per the previous taxation rule',
				isEnabled: true,
			},
			{
				value: 'RERATED_EVENTS_TAX_MODE_NEW_EVENT',
				text: 'Tax rerated events as new events on the current bill',
				isEnabled: true,
			},
		],
		TaxPointType: [
			{
				value: 'TAX_POINT_TYPE_ACTUAL_BILL_DATE',
				text: 'Actual Bill Date',
				isEnabled: true,
			},
			{
				value: 'TAX_POINT_TYPE_NOMINAL_BILL_DATE',
				text: 'Nominal Bill Date',
				isEnabled: true,
			},
		],
		TaxationModel: [
			{
				value: 'UST',
				text: 'UST',
				isEnabled: false, //commented, will be added later if needed for any project
				disabled: true,
			},
			{
				value: 'VAT/GST',
				text: 'VAT/GST',
				isEnabled: true,
			},
		],
		TechnicalBarringSpecType: [
			{
				value: 'BILLING',
				text: 'Billing',
				isEnabled: true,
			},
			{
				value: 'NETWORK',
				text: 'Network',
				isEnabled: true,
			},
		],
		ExtendedEntitySpecPropertyDataType: [
			{
				value: 'text',
				text: 'Text',
				isEnabled: true,
			},
			{
				value: 'text-description',
				text: 'Text Area',
				isEnabled: true,
			},
			{
				value: 'number',
				text: 'Number',
				isEnabled: true,
			},
			{
				value: 'bool',
				text: 'Boolean',
				isEnabled: true,
			},
		],
		defaultPricing: [
			{
				value: 'granular',
				text: 'Granular Pricing',
				isEnabled: true,
			},
			{
				value: 'pricePlans',
				text: 'Price Plans',
				isEnabled: true,
			},
			{
				value: 'both',
				text: 'Both (Compatibility Mode)',
				isEnabled: true,
			},
		],
		defaultLangStandard: [
			{
				value: 'ISO_639-1',
				text: 'ISO 639-1',
				isEnabled: true,
			},
			{
				value: 'ISO_639-3',
				text: 'ISO 639-3',
				isEnabled: true,
			},
		],
		QuantityBasedPriceCalculationType: [
			{
				value: 'PROGRESSIVE',
				text: 'Progressive',
				isEnabled: true,
			},
			// {
			// 	value: 'STAIRCASE',
			// 	text: 'Staircase',
			// 	isEnabled: false,
			// },
		],
		RequestedBillCycle: [
			{
				text: '1',
				value: '1',
				isEnabled: true,
			},
			{
				text: '2',
				value: '2',
				isEnabled: true,
			},
			{
				text: '3',
				value: '3',
				isEnabled: true,
			},
			{
				text: '4',
				value: '4',
				isEnabled: true,
			},
			{
				text: '5',
				value: '5',
				isEnabled: true,
			},
			{
				text: '6',
				value: '6',
				isEnabled: true,
			},
			{
				text: '7',
				value: '7',
				isEnabled: true,
			},
			{
				text: '8',
				value: '8',
				isEnabled: true,
			},
			{
				text: '9',
				value: '9',
				isEnabled: true,
			},
			{
				text: '10',
				value: '10',
				isEnabled: true,
			},
			{
				text: '11',
				value: '11',
				isEnabled: true,
			},
			{
				text: '12',
				value: '12',
				isEnabled: true,
			},
			{
				text: '13',
				value: '13',
				isEnabled: true,
			},
			{
				text: '14',
				value: '14',
				isEnabled: true,
			},
			{
				text: '15',
				value: '15',
				isEnabled: true,
			},
			{
				text: '16',
				value: '16',
				isEnabled: true,
			},
			{
				text: '17',
				value: '17',
				isEnabled: true,
			},
			{
				text: '18',
				value: '18',
				isEnabled: true,
			},
			{
				text: '19',
				value: '19',
				isEnabled: true,
			},
			{
				text: '20',
				value: '20',
				isEnabled: true,
			},
			{
				text: '21',
				value: '21',
				isEnabled: true,
			},
			{
				text: '22',
				value: '22',
				isEnabled: true,
			},
			{
				text: '23',
				value: '23',
				isEnabled: true,
			},
			{
				text: '24',
				value: '24',
				isEnabled: true,
			},
			{
				text: '25',
				value: '25',
				isEnabled: true,
			},
			{
				text: '26',
				value: '26',
				isEnabled: true,
			},
			{
				text: '27',
				value: '27',
				isEnabled: true,
			},
			{
				text: '28',
				value: '28',
				isEnabled: true,
			},
		],
		PricingCategory: [
			{
				value: 'Tier Pricing',
				text: 'Tier Pricing',
				isEnabled: true,
			},
			{
				value: 'Standard Pricing',
				text: 'Standard Pricing',
				isEnabled: true,
			},
		],
		tierPricingCategory: [
			{
				value: 'Tier Pricing',
				text: 'Tier Pricing',
				isEnabled: true,
			},
			{
				value: 'Non-Tiered',
				text: 'Non-Tiered',
				isEnabled: true,
			},
		],
		dAVoicePricingCategory: [
			{
				value: 'Directory Assistance',
				text: 'Directory Assistance',
				isEnabled: true,
			},
		],
		promotionStatus: [
			{
				text: 'Active',
				value: 'Active',
				isEnabled: true,
			},
			{
				text: 'Inactive',
				value: 'Inactive',
				isEnabled: true,
			},
			{
				text: 'Terminate',
				value: 'Terminate',
				isEnabled: true,
			},
		],
		mpgStatusList: [
			{
				text: 'Active',
				value: 'ACTIVE',
				isEnabled: true,
			},
			{
				text: 'Inactive',
				value: 'INACTIVE',
				isEnabled: true,
			},
			{
				text: 'Draft',
				value: 'DRAFT',
				isEnabled: true,
			},
			{
				text: 'Pending Activation',
				value: 'PENDING ACTIVATION',
				isEnabled: true,
			},
		],
		mpgPeriodList: [
			{
				text: 'Commitment Period',
				value: 'Commitment Period',
				isEnabled: true,
			},
			{
				text: 'Charge Period',
				value: 'Charge Period',
				isEnabled: true,
			},
		],
		priorityNum: [
			{
				text: '1',
				value: '1',
				isEnabled: true,
			},
			{
				text: '2',
				value: '2',
				isEnabled: true,
			},
			{
				text: '3',
				value: '3',
				isEnabled: true,
			},
			{
				text: '4',
				value: '4',
				isEnabled: true,
			},
			{
				text: '5',
				value: '5',
				isEnabled: true,
			},
		],
		voiceOrDataEnabled: [
			{
				text: 'Voice Enabled',
				value: 'Voice Enabled',
				isEnabled: true,
			},
			{
				text: 'Data Enabled',
				value: 'Data Enabled',
				isEnabled: true,
			},
		],
		mrcGlAllocation: [
			{
				text: '100.0',
				value: '100.0',
				isEnabled: true,
			},
			{
				text: '0.0',
				value: '0.0',
				isEnabled: true,
			},
		],
		feeTypeList: [
			{
				text: 'MRC',
				value: 'MRC',
				isEnabled: true,
			},
			{
				text: 'OTC',
				value: 'OTC',
				isEnabled: true,
			},
		],
		feeTypePlatformList: [
			{
				text: 'MRC',
				value: 'MRC',
				isEnabled: true,
			},
		],
		prorateList: [
			{
				text: 'T',
				value: 'T',
				isEnabled: true,
			},
			{
				text: 'F',
				value: 'F',
				isEnabled: true,
			},
		],
		pricePlanCategoryList: [
			{
				text: 'Plan Charge',
				value: 'Plan Charge',
				isEnabled: true,
			},
			{
				text: 'Misc Charge',
				value: 'Misc Charge',
				isEnabled: true,
			},
			{
				text: 'Access Fee',
				value: 'Access Fee',
				isEnabled: true,
			},
			{
				text: 'Dormancy Charge',
				value: 'Dormancy Charge',
				isEnabled: true,
			},
			{
				text: 'Feature Charge',
				value: 'Feature Charge',
				isEnabled: true,
			},
		],
		pricePlanCategoryPlatformList: [
			{
				text: 'Plan Charge',
				value: 'Plan Charge',
				isEnabled: true,
			},
			{
				text: 'Misc Charge',
				value: 'Misc Charge',
				isEnabled: true,
			},
			{
				text: 'Access Fee',
				value: 'Access Fee',
				isEnabled: true,
			},
			{
				text: 'Dormancy Charge',
				value: 'Dormancy Charge',
				isEnabled: true,
			},
			{
				text: 'Platform Charge',
				value: 'Platform Charge',
				isEnabled: true,
			},
			{
				text: 'Feature Charge',
				value: 'Feature Charge',
				isEnabled: true,
			},
		],
		SendUsageNotificationList: [
			{
				text: 'Yes',
				value: true,
				isEnabled: true,
			},
			{
				text: 'No',
				value: false,
				isEnabled: true,
			},
		],
	},
	lists: {},
	staticHiddenLists: {
		Direction: [
			{ value: 'from', text: 'From', isEnabled: true },
			{ value: 'to', text: 'To', isEnabled: true },
		],
	},
};

const getters = {
	getDictionary: (state) => () => {
		return state.lists;
	},
	getStaticDictionary: (state) => () => {
		return state.staticLists;
	},
	getStaticHiddenDictionary: (state) => () => {
		return state.staticHiddenLists;
	},
	getStaticHiddenDictionaryValue: (state) => (type, active) => {
		let list = state.staticHiddenLists[type];
		if (list) {
			if (active) {
				return list.filter((el) => el.isEnabled);
			} else {
				return list;
			}
		}
		return EMPTY_LIST;
	},
	getDictionaryListValues: (state) => (type, active) => {
		let result;

		if (type === '__lists__') {
			return Object.keys(state.lists).map((el) => ({
				displayName: el,
				dictionaryValue: el,
				dictionaryType: '__lists__',
				text: el,
				value: el,
				type: 'Dictionary',
				disabled: false,
				isEnabled: true,
			}));
		}

		if (state.lists[type]) {
			result = state.lists[type];
		} else if (state.staticLists[type]) {
			result = state.staticLists[type];
		}

		if (result && result.length > 0) {
			if (active) {
				return result.filter((el) => el['isEnabled']);
			} else {
				return result;
			}
		}

		return EMPTY_LIST;
	},
	getDictionaryListValue: (state) => (type, key) => {
		if (state.lists[type]) {
			return state.lists[type].find((el) => {
				return el.value === key;
			});
		} else if (state.staticLists[type]) {
			return state.staticLists[type].find((el) => {
				return el.value === key;
			});
		} else {
			return null;
		}
	},
	getDictionaryListValueText: (state) => (type, key) => {
		let result;
		if (state.lists[type]) {
			result = state.lists[type].find((el) => {
				return el.value === key;
			});
		} else if (state.staticLists[type]) {
			result = state.staticLists[type].find((el) => {
				return el.value === key;
			});
		}
		if (result) {
			return result['text'];
		} else {
			return ''; // todo: fix later, dictionary load later than another calls
		}
	},
};

const actions = {
	fetchDictionaries({ commit }) {
		RepositoryFactory.get('repoDictionary')
			.getAllTMO()
			.then((response) => {
				let result = response.data.reduce((map, obj) => {
					obj['value'] = obj['dictionaryValue'];
					obj['text'] = obj['displayName'];
					// obj['disabled'] = !obj['isEnabled'];
					obj['disabled'] = false;
					obj['isEnabled'] = true;
					obj['dictionaryType'] = TMO_DICTIONARY_MAPPING[obj['dictionaryType']];
					if (obj['dictionaryType']) {
						if (map[obj['dictionaryType']]) {
							map[obj['dictionaryType']].push(obj);
						} else {
							map[obj['dictionaryType']] = [obj];
						}
					}
					return map;
				}, {});
				commit('refreshDictionaries', result);
			});
	},
	createDictionaryRecord({ dispatch }, payload) {
		RepositoryFactory.get('repoDictionary')
			.create(payload.type, payload.value)
			.then((_) => {
				dispatch('fetchDictionaries');
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	},
	updateDictionaryRecord({ dispatch }, payload) {
		RepositoryFactory.get('repoDictionary')
			.update(payload.type, payload.id, payload.value)
			.then((_) => {
				dispatch('fetchDictionaries');
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	},
	setDictionaries({ commit }, payload) {
		commit('setDictionaries', payload);
	},
};

const mutations = {
	refreshDictionaries(state, payload) {
		state.lists = payload;
	},
	setDictionaries(state, payload) {
		state.lists[payload.listName] = payload.data;
	},
};

export default {
	namespaced: true,
	state,
	getters,
	actions,
	mutations,
};
