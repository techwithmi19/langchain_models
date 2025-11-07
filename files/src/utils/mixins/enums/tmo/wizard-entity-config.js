export const WIZARD_ENTITY_CONFIG = Object.freeze({
	VALIDATION_ERRORS_WARNINGS: 'validationErrorsWarnings',
	CHANGE_REQUEST: 'changeRequest',
	TAX_TEAM_APPROVALS: 'taxTeamApprovals',
	ACCOUNTING_TEAM_APPROVALS: 'accountingTeamApprovals',
	TAX_OVERRIDE: 'taxOverride',
	CHANGE_REQUEST_INFO: 'changeRequestInfo',
	IMSI_RANGE: 'imsiRange',
	BILLING_AND_TAX: 'billingTax',
	MPG: 'mpg',
	BRPS: 'brps',
	OFFERINGS: 'offerings',
	IRGS: 'irgs',
	TOP_LEVEL_OFFERINGS: 'topLevelOfferings',
	SECOND_LEVEL_OFFERINGS: 'secondLevelOfferings',
	PRICING: 'pricing',
	PROMOTION_AND_DISCOUNT: 'promotionDiscounts',
	REPORTS: 'reports',
	SUMMARY: 'summary',
	TLO_CONFIGURATION: 'tloConfiguration',
	TLO_CHARACTERISTICS: 'tloCharacteristics',
	BUSINESS_RULES: 'businessRules',
	SLO_CONFIGURATION: 'sloConfiguration',
	SLO_PRICING: 'sloPricing',
	OTC_FEE: 'otcFee',
	SERVICE_FEE: 'serviceFee',
	PLATFORM_FEE: 'platformFee',
});

export const WIZARD_IOTCC_ENTITY_CONFIG = Object.freeze({
	CHANGE_REQUEST: 'changeRequest',
	MPG: 'mpg',
	INFO: 'changeRequestInfo',
	SUMMARY: 'summary',
});

export const WIZARD_SLO_OFFERING_CONFIG = Object.freeze({
	SLO_OFFERING_CONFIGURATION: 'sloOfferingConfiguration',
	SLO_CHARACTERISTICS: 'sloCharacteristics',
});

export const PRICE_PLAN_CONFIG = Object.freeze({
	PRICE_PLAN_CONFIGURATION: 'pricePlanConfiguration',
	BILLING_PRICING: 'billingPricing',
	DAILY_RATING_PRICES: 'dailyRatingPrices',
	MRC_GL_ALLOCATION: 'mrcGlAllocation',
});

export const SLO_PRICING_CONFIG = Object.freeze({
	SLO_PRICING_CONFIGURATION: 'sloPricingConfiguration',
});

export const OTC_CONFIG = Object.freeze({
	OTC_CONFIGURATION: 'otcConfiguration',
	OTC_TIERS: 'otcTiers',
	OTC_EXCEPTIONS: 'otcExceptions',
});

export const PROMOS_CONFIG = Object.freeze({
	PROMOTION_INFORMATION: 'promotionInformation',
	DISCOUNT_STRUCTURE: 'discountStructure',
	ELIGIBILITY_RULE: 'eligibilityRule',
	CHARGE_TYPE_RULE: 'chargeTypeRule',
});

export const MPG_CONFIG = Object.freeze({
	MPG_TERMS: 'mpgTerms',
	MPG_COMMITMENT_CHARGE: 'mpgCommitmentCharge',
	MPG_QR: 'mpgQualifyingRevenue',
});

export const BRPS_CONFIG = Object.freeze({
	BRPS_TERMS: 'brpsTerms',
	BRPS_REVENUE: 'brpsRevenue',
});
