import { i18n } from '@/plugins/vuetify';

export default {
	loader: {
		loader: [
			{
				label: i18n.t('app.loader.PRODUCT_OFFERING'),
				parentRepository: 'repoProductOfferingTemplate',
				parentName: 'Product Offering Template',
				type: 'ProductOffering',
				loaderRepositoryName: 'repoLoaderPORepository',
				filtrable: false,
				useMergedMode: true,
				configType: 'ProductOffering',
			},
			{
				label: i18n.t('app.loader.PRICE'),
				type: 'ProductOfferingPrice',
				loaderRepositoryName: 'repoLoaderPOPriceRepository',
				filtrable: true,
				configType: 'PriceKey',
			},
			{
				// eslint-disable-next-line @intlify/vue-i18n/no-missing-keys
				label: i18n.t('app.loader.PRICE_PLAN'),
				type: 'PricePlan',
				loaderRepositoryName: 'repoLoaderPricePlanRepository',
				filtrable: true,
				configType: 'PricePlan',
			},
			{
				label: i18n.t('app.loader.OTC_PRICE_PLAN'),
				type: 'OneTimeChargePricePlan',
				loaderRepositoryName: 'repoLoaderOTCPricePlanRepository',
				filtrable: true,
				configType: 'OneTimeChargePricePlan',
			},
			{
				label: i18n.t('app.loader.PROMOTION'),
				type: 'Promotion',
				loaderRepositoryName: 'repoLoaderPromotionRepository',
				filtrable: false,
				configType: 'Promotion',
			},
			{
				label: i18n.t('app.loader.PROMOTION_PRICE_ALTERATION'),
				type: 'PromotionPriceAlteration',
				loaderRepositoryName: 'repoLoaderPromotionPriceAlterationRepository',
				filtrable: false,
				configType: 'Price Alteration',
			},
			/*			{
				label: i18n.t('app.loader.TOMS_DISCOUNTS_EXPORT'),
				type: 'TOMSDiscount',
				loaderRepositoryName: 'repoLoaderTOMSPromotionRepository',
				filtrable: false,
				configType: 'TOMS Discount',
			},*/
			{
				label: i18n.t('app.loader.MARKETING_ENRICHMENT'),
				type: 'MarketingEnrichment',
				parentRepository: 'repoMarketingEnrichmentSpec',
				parentName: 'Marketing Enrichment Specification',
				loaderRepositoryName: 'repoLoaderMarketingSpec',
				filtrable: false,
				useMergedMode: true,
				subModuleName: 'marketing',
				configType: 'MarketingEnrichment',
			},
			{
				label: i18n.t('app.loader.MARKETING_ASSOCIATION'),
				type: 'MarketingAssociation',
				loaderRepositoryName: 'repoLoaderAssociationRepository',
				filtrable: false,
				subModuleName: 'marketing',
				configType: 'MarketingAssociation',
			},
			{
				label: i18n.t('app.loader.TANGIBLE_PRODUCT'),
				type: 'TangibleProduct',
				loaderRepositoryName: 'repoLoaderTangibleProductRepository',
				filtrable: false,
				configType: 'TangibleProduct',
			},
			{
				label: i18n.t('app.loader.COMPOSITE'),
				type: 'Composite',
				loaderRepositoryName: 'repoLoaderComposite',
				filtrable: false,
				configType: 'CompositeLoader',
			},
			{
				label: i18n.t('app.loader.PRODUCT_CHARACTERISTIC_SPECIFICATIONS'),
				type: 'ProductCharacteristicSpecification',
				loaderRepositoryName: 'repoLoaderProductCharacteristicSpecification',
				filtrable: false,
				configType: 'ProductCharacteristicSpecification',
			},
			{
				label: i18n.t('app.loader.PRODUCT_SPECIFICATIONS'),
				type: 'ProductSpecification',
				loaderRepositoryName: 'repoLoaderProductSpecification',
				filtrable: false,
				configType: 'ProductSpecification',
			},
			{
				label: i18n.t('app.loader.PRODUCT_SPECIFICATIONS_CHAR_USE'),
				type: 'ProductSpecificationCharUse',
				loaderRepositoryName: 'repoLoaderProductSpecificationCharUse',
				filtrable: false,
				configType: 'ProductSpecificationCharUse',
			},
			/*{
				label: 'Extended Loader Eligibility',
				type: 'ExtendedLoader',
				extendedLoaderType: 'Eligibility',
				loaderRepositoryName: 'repoExtendedLoader',
				filtrable: false,
				configType: 'ExtendedLoader',
			},*/
		],
		loaderPOPriceOperations: [
			{
				text: 'Prices',
				value: 'flatPrices',
				isEnabled: true,
			},
			{
				text: 'New Price for New Customers',
				value: 'newPriceForNewCustomers',
				isEnabled: true,
			},
			{
				text: 'New Price for New and Existing Customers',
				value: 'newPriceForAllCustomers',
				isEnabled: true,
			}, //TODO: temporary uncommented. Rakuten. Not tested by QA
		],
	},
};
