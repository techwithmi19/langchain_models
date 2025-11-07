import { ACTION_TYPE } from './business-rules/defaultBusinessPolicyActionType';
import { VALUE_TYPE } from './characteristics/valueTypeEnum';
import { BUSINESS_TYPE } from './characteristics/valueTypeEnum';
import { ENTITY_TYPE } from './entity-test/entityTypeEnum';
import { MARKETING_ATTRIBUTE_SPEC_TYPE_ENUM } from './marketing/marketingAttributeSpecTypeEnum';
import { TANGIBLE_PRODUCT_SALE_TYPE } from './price/sale-type/tangibleProductSaleTypeEnum';
import { PRICE_SPECIFICATION_TYPE } from './price/priceSpecificationTypeEnum';
import { PRODUCT_TYPE } from './sale-type/productTypeEnum';
import { BRANCH_STATUS } from './versioning/branch/branchStatusEnum';
import { CHANGE_REQUEST_STATUS } from './versioning/change-request/changeRequestStatusEnum';
import { CONDITION_SCOPE } from './business-rules/businessRuleConditionScope';
import { CALCULATION_MODE } from './business-rules/businessRuleCalculationMode';
import { SUB_MODULES } from './sub-modules/subModulesEnum';
import { BILLING_SPECIFICATION_PRODUCT_TYPE } from './billing/billingSpecificationType';
import { PERMISSIONS_ENUM } from './permissions/permissionsEnum';

export const globalEnums = {
	CALCULATION_MODE: CALCULATION_MODE,
	CONDITION_SCOPE: CONDITION_SCOPE,
	ACTION_TYPE: ACTION_TYPE,
	VALUE_TYPE: VALUE_TYPE,
	BUSINESS_TYPE: BUSINESS_TYPE,
	ENTITY_TYPE: ENTITY_TYPE,
	MARKETING_ATTRIBUTE_SPEC_TYPE_ENUM: MARKETING_ATTRIBUTE_SPEC_TYPE_ENUM,
	TANGIBLE_PRODUCT_SALE_TYPE: TANGIBLE_PRODUCT_SALE_TYPE,
	PRICE_SPECIFICATION_TYPE: PRICE_SPECIFICATION_TYPE,
	PRODUCT_TYPE: PRODUCT_TYPE,
	BRANCH_STATUS: BRANCH_STATUS,
	CHANGE_REQUEST_STATUS: CHANGE_REQUEST_STATUS,
	SUB_MODULES: SUB_MODULES,
	BILLING_SPECIFICATION_PRODUCT_TYPE: BILLING_SPECIFICATION_PRODUCT_TYPE,
	PERMISSIONS: PERMISSIONS_ENUM,
};

export default {
	data: () => ({
		enums: globalEnums,
	}),
};
