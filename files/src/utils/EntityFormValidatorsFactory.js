import { globalEnums } from '@/utils/mixins/enums/enums-configuration';

const _entityFormValidators = {
	ProductOfferingCharacteristic: {
		dynamicDisableAndNullifyConfig: {
			isList: (entity) => entity && entity.businessType !== 'SALE_TYPE',
			mask: (entity) => entity && !entity.isList,
		},
	},
	ProdOfferingPriceAlterationDiscount: {
		dynamicDisabledConfig: {
			minAmount: (entity) => entity['isOverridable'],
			maxAmount: (entity) => entity['isOverridable'],
			minAmountPercentage: (entity) => entity['isOverridable'],
			maxAmountPercentage: (entity) => entity['isOverridable'],
		},
	},
	TangibleProductSaleType: {
		dynamicDisableAndNullifyConfig: {
			isWithInstallments: (entity) =>
				!entity ||
				!entity['productType'] ||
				entity['productType'] === globalEnums.TANGIBLE_PRODUCT_SALE_TYPE.ONE_TIME_CHARGE,
		},
	},
	InvoicingCompany: {
		dynamicDisableAndNullifyConfig: {
			defaultCpsId: (entity) => entity && entity['taxationModel'] === 'VAT/GST',
			taxPointType: (entity) => entity && entity['taxationModel'] === 'VAT/GST',
		},
	},
	AdjustmentType: {
		dynamicDisableAndNullifyConfig: {
			legalProductTypeId: (entity) => !entity || entity['isAdjustmentTaxable'],
		},
	},
};

export const EntityFormValidatorsFactory = {
	get: (alias) => {
		return _entityFormValidators[alias];
	},
};
