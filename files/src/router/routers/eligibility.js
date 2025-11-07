import { childRedirectWithAccessContext } from '@/plugins/casl/route-access-resolver';

const children = [
	{
		path: 'eligibility-conditions',
		name: 'eligibility-conditions',
		meta: {
			titleLocalizationKey: 'app.tab.ELIGIBILITY_CONDITIONS',
			helpPage: '06__Eligibility/eligibility',
		},
		component: () =>
			import('../../components/eligibility/conditions/EligibilityConditionListComponent'),
	},
	{
		path: 'price-eligibility-conditions',
		name: 'price-eligibility-conditions',
		meta: {
			titleLocalizationKey: 'app.tab.PRICE_ELIGIBILITY_CONDITIONS',
			helpPage:
				'06__Eligibility/2__Price_Eligibility_Conditions/create-price-eligibility-condition',
		},
		component: () =>
			import(
				'../../components/product-offering-price-supplementary/price-eligibility/PriceEligibilityConditionList'
			),
	},
	{
		path: 'markets',
		name: 'markets',
		meta: {
			titleLocalizationKey: 'app.tab.MARKETS',
			helpPage: '06__Eligibility/3__Markets/markets',
		},
		component: () => import('../../components/eligibility/market/EligibilityMarketTreeComponent'),
	},
	{
		path: 'brands',
		name: 'brands',
		meta: {
			titleLocalizationKey: 'app.tab.BRANDS',
			helpPage: '06__Eligibility/4__Brands/brands',
		},
		component: () => import('../../components/eligibility/brand/EligibilityBrandTreeComponent'),
	},
	{
		path: 'distribution-channels',
		name: 'distribution-channels',
		meta: {
			titleLocalizationKey: 'app.tab.DISTRIBUTION_CHANNELS',
			helpPage: '06__Eligibility/5__Distribution_Channels/distribution-channels',
		},
		component: () =>
			import(
				'../../components/eligibility/distribution-channel/EligibilityDistributionChannelTreeComponent'
			),
	},
	{
		path: 'customer-categories',
		name: 'customer-categories',
		meta: {
			titleLocalizationKey: 'app.tab.CUSTOMER_CATEGORIES',
			helpPage: '06__Eligibility/6__Customer_Categories/customer-categories',
		},
		component: () =>
			import(
				'../../components/eligibility/customer-category/EligibilityCustomerCategoryTreeComponent'
			),
	},
];

export default [
	{
		path: '/eligibility',
		name: 'eligibility',
		redirect: function () {
			return childRedirectWithAccessContext('/eligibility', children, 'eligibilityDashboard');
		},
		meta: {
			titleLocalizationKey: 'app.tab.ELIGIBILITY',
		},
		component: () => import('../../views/_dashboards/EligibilityDashboard'),
		children: children,
	},
	{
		path: '/eligibility/eligibility-condition/:id/:changeRequestId',
		name: 'eligibility-condition',
		props: true,
		meta: {
			title: 'Eligibility Condition',
			breadcrumb: [
				{
					localizationKey: 'app.tab.ELIGIBILITY_CONDITIONS',
					to: '/eligibility/eligibility-conditions',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/eligibility/EligibilityConditionView'),
	},
	{
		path: '/eligibility/price-eligibility-condition/:id/:changeRequestId',
		name: 'price-eligibility-condition',
		props: true,
		meta: {
			title: 'Price Eligibility Condition',
			breadcrumb: [
				{
					localizationKey: 'app.tab.PRICE_ELIGIBILITY_CONDITIONS',
					to: '/eligibility/price-eligibility-conditions',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/price/PriceEligibilityConditionView'),
	},
];
