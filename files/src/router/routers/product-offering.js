import { childRedirectWithAccessContext } from '@/plugins/casl/route-access-resolver';
import store from '@/store/store';

const children = [
	{
		path: 'product-offerings',
		name: 'product-offerings',
		meta: {
			titleLocalizationKey: 'app.tab.OFFERINGS',
			helpPage: '01__Product_Offerings/product-offerings',
		},
		component: () => import('../../components/product-offering/ProductOfferingsListComponent'),
	},
	{
		path: 'soft-bundled-offerings',
		name: 'soft-bundled-offerings',
		props: {
			entityType: 'SoftBundledOffering',
			disableRouterLink: true,
			temporalEntityAllowDeleteOnlyFirstVersion: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.BUNDLES',
			helpPage: '01__Product_Offerings/2 __Bundles/bundles',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'tangible-products',
		name: 'tangible-products',
		props: {
			entityType: 'TangibleProduct',
			temporalEntityAllowDeleteOnlyFirstVersion: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.TANGIBLE_PRODUCTS',
			helpPage: '01__Product_Offerings/3__Tangible_Products/tangible-products',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'product-catalogs',
		name: 'product-catalogs',
		props: {
			entityType: 'ProductCatalog',
			temporalEntityAllowDeleteOnlyFirstVersion: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.PRODUCT_CATALOGS',
			helpPage: '01__Product_Offerings/4__Product_Catalogs/product-catalogs',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'promotions',
		name: 'promotions',
		props: {
			entityType: 'Promotion',
			temporalEntityAllowDeleteOnlyFirstVersion: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.PROMOTIONS',
			helpPage: '01__Product_Offerings/5__Promotions/promotions',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'promotion-groups',
		name: 'promotion-groups',
		meta: {
			titleLocalizationKey: 'app.tab.PROMOTION_GROUPS',
			helpPage: '01__Product_Offerings/6__Promotion_Groups/promotion-groups',
		},
		component: () => import('../../components/promotion-group/PromotionGroupListComponent'),
	},
	{
		path: 'product-offering-allowances',
		name: 'product-offering-allowances',
		props: {
			entityType: 'ProductOfferingAllowance',
		},
		meta: {
			titleLocalizationKey: 'app.tab.ALLOWANCES',
			helpPage: '01__Product_Offerings/7__Allowances/allowances',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'technical-categories',
		name: 'technical-categories',
		props: {
			entityType: 'ProductOfferingTechnicalCategory',
			temporalEntityAllowDeleteOnlyFirstVersion: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.TECHNICAL_CATEGORIES',
			helpPage: '01__Product_Offerings/8__Technical_Categories/technical categories',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'product-catalog-specifications',
		name: 'product-catalog-specifications',
		props: {
			entityType: 'ProductCatalogSpecification',
			disableAutoRoutingOnCreate: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.PRODUCT_CATALOG_SPECS_ADVANCED',
			helpPage:
				'01__Product_Offerings/9__Product_Catalog_Specifications/product-catalog-specifications',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	// {
	// 	path: 'override-context-keys',
	// 	name: 'override-context-keys',
	// 	meta: {
	// 		title: 'Context Keys (Advanced)',
	// 		breadcrumb: [
	// 			{ localizationKey: 'app.tab.HOME', to: '/home' },
	// 			{
	// 				localizationKey: 'app.tab.OFFERINGS',
	// 				to: '/offerings',
	// 			},
	// 			{ text: 'Context Keys (Advanced)' },
	// 		],
	// 	},
	// 	component: () =>
	// 		import('../../components/product-offering/context-key/OverrideContextKeyListComponent'),
	// },
];

export default [
	{
		path: '/offerings',
		name: 'offerings',
		redirect: function () {
			return childRedirectWithAccessContext('/offerings', children, 'productOfferingsDashboard');
		},
		meta: {
			titleLocalizationKey: 'app.tab.OFFERINGS',
			breadcrumb: [
				{ localizationKey: 'app.tab.HOME', to: '/home' },
				{ localizationKey: 'app.tab.OFFERINGS' },
			],
		},
		component: () => import('../../views/_dashboards/ProductOfferingsDashboard'),
		children: children,
	},
	{
		path: '/offerings/product-offering/:id/:changeRequestId?',
		name: 'product-offering',
		props: true,
		meta: {
			title: 'PIM - Product Offering',
			breadcrumb: [
				{
					localizationKey: 'app.tab.OFFERINGS',
					to: '/offerings',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/product-offering/ProductOfferingView.vue'),
	},
	{
		path: '/offerings/soft-bundled-offering/:id/:changeRequestId',
		name: 'soft-bundled-offering',
		props: true,
		meta: {
			title: 'PIM - Bundle',
			breadcrumb: [
				{
					localizationKey: 'app.tab.OFFERINGS',
					to: '/offerings',
				},
				{
					localizationKey: 'app.tab.BUNDLES',
					to: '/offerings/soft-bundled-offerings',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/bundle/SoftBundledOfferingView.vue'),
	},
	{
		path: '/offerings/product-catalog/:id/:changeRequestId',
		name: 'product-catalog',
		props: true,
		meta: {
			title: 'PIM - Product Catalog',
			breadcrumb: [
				{
					localizationKey: 'app.tab.OFFERINGS',
					to: '/offerings',
				},
				{
					localizationKey: 'app.tab.PRODUCT_CATALOGS',
					to: '/offerings/product-catalogs',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/product-catalog/ProductCatalogView.vue'),
	},
	{
		path: '/offerings/promotion/:id/:changeRequestId',
		name: 'promotion',
		props: true,
		meta: {
			title: 'PIM - Promotion',
			breadcrumb: [
				{
					localizationKey: 'app.tab.OFFERINGS',
					to: '/offerings',
				},
				{
					localizationKey: 'app.tab.PROMOTIONS',
					to: '/offerings/promotions',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/promotion/PromotionView.vue'),
	},
	{
		path: '/offerings/promotion-group/:id/:changeRequestId',
		name: 'promotion-group',
		props: true,
		meta: {
			title: 'Promotion Group',
			breadcrumb: [
				{
					localizationKey: 'app.tab.OFFERINGS',
					to: '/offerings',
				},
				{
					localizationKey: 'app.tab.PROMOTION_GROUPS',
					to: '/offerings/promotion-groups',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/promotion/PromotionGroupView'),
	},
	{
		path: '/offerings/product-offering-allowance/:id/:changeRequestId',
		name: 'product-offering-allowance',
		props: true,
		meta: {
			titleLocalizationKey: 'app.label.ALLOWANCE',
			breadcrumb: [
				{ localizationKey: 'app.tab.OFFERINGS', to: '/offerings' },
				{
					localizationKey: 'app.tab.ALLOWANCES',
					to: '/offerings/product-offering-allowances',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/allowance/ProductOfferingAllowanceView'),
	},
	{
		path: '/offerings/product-catalog-specification/:id/:changeRequestId',
		name: 'product-catalog-specification',
		props: true,
		meta: {
			title: 'PIM - Product Catalog Specification',
			breadcrumb: [
				{
					localizationKey: 'app.tab.OFFERINGS',
					to: '/offerings',
				},
				{
					localizationKey: 'app.tab.PRODUCT_CATALOG_SPECS_ADVANCED',
					to: '/offerings/product-catalog-specifications',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/product-catalog/ProductCatalogSpecificationView.vue'),
	},
	{
		path: '/offerings/technical-category/:id/:changeRequestId',
		name: 'technical-category',
		props: true,
		meta: {
			titleLocalizationKey: 'app.entity.TECHNICAL_CATEGORY',
			breadcrumb: [
				{
					localizationKey: 'app.tab.OFFERINGS',
					to: '/offerings',
				},
				{
					localizationKey: 'app.tab.TECHNICAL_CATEGORIES',
					to: '/offerings/technical-categories',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () =>
			import(
				'../../components/product-offering-technical-categories/components/ProductOfferingTechnicalCategoryViewComponent.vue'
			),
	},
	{
		path: '/offerings/tangible-product/:id/:changeRequestId',
		name: 'tangible-product',
		props: true,
		meta: {
			titleLocalizationKey: 'app.entity.TANGIBLE_PRODUCT',
			breadcrumb: [
				{
					localizationKey: 'app.tab.OFFERINGS',
					to: '/offerings',
				},
				{
					localizationKey: 'app.tab.TANGIBLE_PRODUCTS',
					to: '/offerings/tangible-products',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../components/tangible-product/TangibleProductViewComponent'),
	},
];
