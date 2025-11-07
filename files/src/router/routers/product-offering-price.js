import store from '@/store/store';
import { childRedirectWithAccessContext } from '@/plugins/casl/route-access-resolver';

const childrenPriceSupplementary = [
	{
		path: 'price-specifications',
		name: 'price-specifications',
		props: {
			entityType: 'ProdOfferingPriceSpecification',
			hideCreationButtonFunction: function () {
				return !store.getters['applicationState/getFeatureState'](
					'isAllowPriceSpecificationModification'
				);
			},
			autoInjectActionsFunction: function () {
				return store.getters['applicationState/getFeatureState'](
					'isAllowPriceSpecificationModification'
				);
			},
			disableAutoRoutingOnCreate: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.PRICE_SPECIFICATIONS',
			helpPage: '02__Pricing/1__Pricing_Common_Configuration/pricing-commons',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'price-event-specifications',
		name: 'price-event-specifications',
		props: {
			entityType: 'ProdOfferingPriceEventSpecification',
			disableAutoRoutingOnCreate: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.PRICE_EVENT_SPECIFICATIONS',
			helpPage: '02__Pricing/1__Pricing_Common_Configuration/pricing-commons',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'price-details',
		name: 'price-details',
		props: {
			entityType: 'ProdOfferingPriceDetails',
			disableAutoRoutingOnCreate: true,
			disableRouterLink: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.PRICE_DETAILS',
			helpPage: '02__Pricing/1__Pricing_Common_Configuration/pricing-commons',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'price-conditions',
		name: 'price-conditions',
		meta: {
			titleLocalizationKey: 'app.tab.PRICE_CONDITIONS',
			helpPage: '02__Pricing/1__Pricing_Common_Configuration/pricing-commons',
		},
		component: () =>
			import(
				'../../components/product-offering-price-supplementary/price-policy-condition/PricePolicyConditionListComponent'
			),
	},
	{
		path: 'price-statements',
		name: 'price-statements',
		meta: {
			titleLocalizationKey: 'app.tab.PRICE_STATEMENTS',
			helpPage: '02__Pricing/1__Pricing_Common_Configuration/pricing-commons',
		},
		component: () =>
			import(
				'../../components/product-offering-price-supplementary/price-policy-statement/PricePolicyStatementListComponentNew'
			),
	},
	{
		path: 'age-dependent-prices',
		name: 'age-dependent-prices',
		props: {
			entityType: 'ProdOfferingPriceAgeDependentPrice',
		},
		meta: {
			titleLocalizationKey: 'app.tab.PRICE_AGE_DEPENDENT',
			helpPage: '02__Pricing/1__Pricing_Common_Configuration/pricing-commons',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'rating',
		name: 'rating',
		meta: {
			titleLocalizationKey: 'app.tab.RATING_PRICES',
			helpPage: '02__Pricing/1__Pricing_Common_Configuration/pricing-commons',
		},
		component: () => import('../../views/rating/RatingPricesView'),
	},
	{
		path: 'taxes',
		name: 'taxes',
		meta: {
			titleLocalizationKey: 'app.tab.TAXES',
			helpPage: '02__Pricing/1__Pricing_Common_Configuration/pricing-commons',
		},
		component: () => import('../../views/tax/TaxDashboard'),
	},
	{
		path: 'currencies',
		name: 'currencies',
		props: {
			entityType: 'Currency',
			disableAutoRoutingOnCreate: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.CURRENCIES',
			helpPage: '02__Pricing/1__Pricing_Common_Configuration/pricing-commons',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'revenue-codes',
		name: 'revenue-codes',
		props: {
			entityType: 'RevenueCode',
			disableRouterLink: true,
			disableAutoRoutingOnCreate: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.REVENUE_CODES',
			helpPage: '02__Pricing/1__Pricing_Common_Configuration/pricing-commons',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'sale-types',
		name: 'sale-types',
		props: {
			entityType: 'TangibleProductSaleType',
		},
		meta: {
			titleLocalizationKey: 'app.tab.SALE_TYPES',
			helpPage: '02__Pricing/1__Pricing_Common_Configuration/pricing-commons',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'installment-details',
		name: 'installment-details',
		props: {
			entityType: 'InstallmentDetails',
			disableRouterLink: true,
			disableAutoRoutingOnCreate: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.INSTALLMENT_DETAILS',
			helpPage: '02__Pricing/1__Pricing_Common_Configuration/pricing-commons',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
];

const children = [
	{
		path: 'price-plans',
		name: 'price-plans',
		meta: {
			titleLocalizationKey: 'app.tab.ALL_PRICES',
			helpPage: '02__Pricing/pricing',
		},
		component: () => import('../../views/price/PricePlansView'),
	},
	{
		path: 'price-keys',
		name: 'price-keys',
		meta: {
			titleLocalizationKey: 'app.tab.PRICES',
			helpPage: '02__Pricing/pricing',
		},
		component: () => import('../../views/price/PricesView'),
	},
	{
		path: 'prices-promotions',
		name: 'prices-promotions',
		meta: {
			titleLocalizationKey: 'app.tab.PRICE_PROMOTION',
			helpPage: '02__Pricing/pricing',
		},
		component: () => import('../../views/price/PricesPromotionsView'),
	},
	{
		path: 'price-lists',
		name: 'price-lists',
		props: {
			entityType: 'ProdOfferingPriceList',
			disableRouterLink: true,
			disableAutoRoutingOnCreate: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.PRICE_LISTS',
			helpPage: '02__Pricing/1__Pricing_Common_Configuration/pricing-commons',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'price-alterations',
		name: 'price-alterations',
		props: {
			entityType: 'ProdOfferingPriceAlterationDiscount',
		},
		meta: {
			titleLocalizationKey: 'app.tab.PRICE_ALTERATIONS',
			helpPage: '02__Pricing/1__Pricing_Common_Configuration/pricing-commons',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'price-supplementary',
		name: 'price-supplementary',
		redirect: function () {
			return childRedirectWithAccessContext(
				null,
				childrenPriceSupplementary,
				'pricesSupplementaryDashboard'
			);
		},
		meta: {
			titleLocalizationKey: 'app.tab.PRICING_CONFIGURATION',
		},
		component: () =>
			import(
				'../../components/product-offering-price-supplementary/ProductOfferingPriceSupplementaryComponent'
			),
		children: childrenPriceSupplementary,
	},
];

export default [
	{
		path: '/prices',
		name: 'prices',
		redirect: (to) => {
			return store.getters['config/getDefaultPricing'] === 'pricePlans' ||
				store.getters['config/getDefaultPricing'] === 'both'
				? childRedirectWithAccessContext(
						null,
						children.filter((el) => el.name !== 'price-keys'),
						'pricesDashboard'
				  )
				: childRedirectWithAccessContext(
						null,
						children.filter((el) => el.name !== 'price-plans'),
						'pricesDashboard'
				  );
		},
		meta: {
			titleLocalizationKey: 'app.tab.ALL_PRICES',
		},
		component: () => import('../../views/_dashboards/PricesDashboard'),
		children: children,
	},
	{
		path: '/prices/currency/:id/:changeRequestId',
		name: 'currency',
		props: true,
		meta: {
			titleLocalizationKey: 'app.entity.CURRENCY',
			breadcrumb: [
				{ localizationKey: 'app.tab.ALL_PRICES', to: '/prices' },
				{
					localizationKey: 'app.tab.PRICING_CONFIGURATION',
					to: '/prices/price-supplementary',
				},
				{ localizationKey: 'app.tab.CURRENCIES', to: '/prices/price-supplementary/currencies' },
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/price/CurrencyView'),
	},
	{
		path: '/prices/tax-definition/:id/:changeRequestId',
		name: 'tax-definition',
		props: true,
		meta: {
			title: 'Tax Definition Items',
			breadcrumb: [
				{ localizationKey: 'app.tab.ALL_PRICES', to: '/prices' },
				{
					localizationKey: 'app.tab.PRICING_CONFIGURATION',
					to: '/prices/price-supplementary',
				},
				{ localizationKey: 'app.tab.TAXES', to: '/prices/price-supplementary/taxes' },
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/tax/TaxDefinitionKeyView'),
	},
	{
		path: '/prices/po-usage-price/:id/:changeRequestId',
		name: 'po-usage-price',
		props: true,
		meta: {
			title: 'Product Offering Usage Prices',
			breadcrumb: [
				{ localizationKey: 'app.tab.ALL_PRICES', to: '/prices' },
				{
					localizationKey: 'app.tab.PRICING_CONFIGURATION',
					to: '/prices/price-supplementary',
				},
				{
					localizationKey: 'app.tab.RATING_PRICES',
					to: '/prices/price-supplementary/rating',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/rating/ProdOfferingUsagePriceView'),
	},
	{
		path: '/prices/price-specification/:id/:changeRequestId',
		name: 'price-specification',
		props: true,
		meta: {
			title: 'Price Specification',
			breadcrumb: [
				{ localizationKey: 'app.tab.ALL_PRICES', to: '/prices' },
				{
					localizationKey: 'app.tab.PRICING_CONFIGURATION',
					to: '/prices/price-supplementary',
				},
				{
					localizationKey: 'app.tab.PRICE_SPECIFICATIONS',
					to: '/prices/price-supplementary/price-specifications',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/price/PriceSpecificationViewComponent'),
	},
	{
		path: '/prices/age-dependent-price/:id/:changeRequestId',
		name: 'age-dependent-price',
		props: true,
		meta: {
			title: 'Age Dependent Price',
			breadcrumb: [
				{ localizationKey: 'app.tab.ALL_PRICES', to: '/prices' },
				{
					localizationKey: 'app.tab.PRICING_CONFIGURATION',
					to: '/prices/price-supplementary',
				},
				{
					localizationKey: 'app.tab.PRICE_AGE_DEPENDENT',
					to: '/prices/price-supplementary/age-dependent-prices',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/price/AgeDependentPriceViewComponent'),
	},
	{
		path: '/prices/price-condition/:id/:changeRequestId',
		name: 'price-condition',
		props: true,
		meta: {
			title: 'Price Condition',
			breadcrumb: [
				{ localizationKey: 'app.tab.ALL_PRICES', to: '/prices' },
				{
					localizationKey: 'app.tab.PRICING_CONFIGURATION',
					to: '/prices/price-supplementary',
				},
				{
					localizationKey: 'app.tab.PRICE_CONDITIONS',
					to: '/prices/price-supplementary/price-conditions',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/price/PriceConditionViewComponent'),
	},
	{
		path: '/prices/price-alteration/:id/:changeRequestId',
		name: 'price-alteration',
		props: true,
		meta: {
			title: 'Price Alteration',
			breadcrumb: [
				{ localizationKey: 'app.tab.ALL_PRICES', to: '/prices' },
				{
					localizationKey: 'app.tab.PRICE_ALTERATIONS',
					to: '/prices/price-alterations',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('@/views/price/PriceAlterationView'),
	},
	{
		path: '/prices/price-plan/:id/:changeRequestId',
		name: 'price-plan',
		props: true,
		meta: {
			title: 'Price Plan',
			breadcrumb: [
				{ localizationKey: 'app.tab.ALL_PRICES', to: '/prices' },
				{
					localizationKey: 'app.tab.PRICE_PLANS',
					to: '/prices/price-plans',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/price/PricePlan'),
	},
	{
		path: '/prices/price-plan-one-time-charge/:id/:changeRequestId',
		name: 'price-plan-one-time-charge',
		props: true,
		meta: {
			title: 'Price Plan One Time Charge',
			breadcrumb: [
				{ localizationKey: 'app.tab.ALL_PRICES', to: '/prices' },
				{
					localizationKey: 'app.tab.PRICE_PLANS',
					to: '/prices/price-plans',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/price/PriceOneTimePlan'),
	},
];
