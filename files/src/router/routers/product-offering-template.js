import { childRedirectWithAccessContext } from '@/plugins/casl/route-access-resolver';
import store from '@/store/store';

const children = [
	{
		path: 'product-offering-templates',
		name: 'product-offering-templates',
		meta: {
			titleLocalizationKey: 'app.tab.TEMPLATES',
			helpPage: '04__Product_Offering_Templates/product-offering-templates',
		},
		component: () =>
			import('../../components/product-offering-template/ProductOfferingTemplateListComponent'),
	},
	{
		path: 'product-offering-characteristics',
		name: 'product-offering-characteristics',
		props: {
			entityType: 'ProductOfferingCharacteristic',
			alertInfoLocalizationKey: 'app.hint.EXTERNAL_IDS_FOR_PROD_OFFER_CHAR_MUST_BE_CONFIGURED',
		},
		meta: {
			titleLocalizationKey: 'app.tab.CHARACTERISTICS',
			helpPage:
				'04__Product_Offering_Templates/2__Product_Offering_Characteristics/product-offering-characteristics',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'product-offering-hierarchical-categories',
		name: 'product-offering-hierarchical-categories',
		props: {
			entityType: 'ProductOfferingHierarchicalCategory',
		},
		meta: {
			titleLocalizationKey: 'app.tab.HIERARCHICAL_CATEGORIES',
			helpPage:
				'04__Product_Offering_Templates/3__Product_Offering_Hierarchical_Categories/hierarchical-categories',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'legal-product-types',
		name: 'legal-product-types',
		props: {
			entityType: 'LegalProductType',
		},
		meta: {
			titleLocalizationKey: 'app.tab.LEGAL_PRODUCT_TYPES',
			helpPage: '04__Product_Offering_Templates/4__Legal_Product_Types/legal-product-types',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'product-specifications',
		name: 'product-specifications',
		redirect: '/templates/product-specifications/specifications',
		meta: {
			titleLocalizationKey: 'app.tab.PRODUCT_SPECIFICATIONS',
			helpPage: '04__Product_Offering_Templates/5__Product_Specifications/product-specifications',
		},
		component: () => import('../../views/product-specification/ProductSpecificationsListView'),
		children: [
			{
				path: 'specifications',
				name: 'specifications',
				meta: {
					titleLocalizationKey: 'app.tab.PRODUCT_SPECIFICATIONS',
					helpPage:
						'04__Product_Offering_Templates/5__Product_Specifications/product-specifications',
				},
				component: () => import('../../views/product-specification/SpecificationsListView'),
			},
			{
				path: 'barrings',
				name: 'barrings',
				meta: {
					titleLocalizationKey: 'app.tab.BARRING_SPECIFICATIONS',
					helpPage:
						'04__Product_Offering_Templates/5__Product_Specifications/product-specifications',
				},
				component: () => import('../../views/product-specification/BarringSpecificationsListView'),
			},
		],
	},
	{
		path: 'product-families',
		name: 'product-families',
		props: {
			entityType: 'ProductFamily',
		},
		meta: {
			titleLocalizationKey: 'app.tab.PRODUCT_FAMILIES',
			helpPage: '04__Product_Offering_Templates/6__Product_Families/product-families',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'product-offering-template-groups',
		name: 'product-offering-template-groups',
		props: {
			entityType: 'ProductOfferingTemplatesGroup',
		},
		meta: {
			titleLocalizationKey: 'app.tab.TEMPLATE_GROUPS',
			helpPage:
				'04__Product_Offering_Templates/7__Product_Offering_Template_Groups/product-offering-template-groups',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'resource-pool-specifications',
		name: 'resource-pool-specifications',
		props: {
			entityType: 'ResourcePoolSpecification',
			temporalEntityAllowDeleteOnlyFirstVersion: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.RESOURCE_POOL_SPECIFICATIONS',
			helpPage:
				'04__Product_Offering_Templates/8__Resource_Pool_Specifications/resource-pool-specification',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
];

export default [
	{
		path: '/templates',
		name: 'templates',
		redirect: function () {
			return childRedirectWithAccessContext('/templates', children, 'templatesDashboard');
		},
		meta: {
			titleLocalizationKey: 'app.tab.TEMPLATES',
		},
		component: () => import('../../views/_dashboards/TemplatesDashboard'),
		children: children,
	},
	{
		path: '/templates/product-offering-template/:id/:changeRequestId',
		name: 'product-offering-template',
		props: true,
		meta: {
			title: 'Product Offering Template',
			breadcrumb: [
				{
					localizationKey: 'app.tab.TEMPLATES',
					to: '/templates',
					name: 'templates',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () =>
			import('../../views/template/product-offering-template/ProductOfferingTemplateView.vue'),
	},
	{
		path: '/templates/product-offering-hierarchical-category/:id/:changeRequestId',
		name: 'product-offering-hierarchical-category',
		props: true,
		meta: {
			title: 'Product Offering Hierarchical Category',
			breadcrumb: [
				{
					localizationKey: 'app.tab.TEMPLATES',
					to: '/templates',
					name: 'templates',
				},
				{
					localizationKey: 'app.tab.HIERARCHICAL_CATEGORIES',
					to: '/templates/product-offering-hierarchical-categories',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () =>
			import(
				'../../views/template/product-offering-hierarchical-category/ProductOfferingHierarchicalCategoryView.vue'
			),
	},
	{
		path: '/templates/product-offering-characteristic/:id/:changeRequestId',
		name: 'product-offering-characteristic',
		props: true,
		meta: {
			title: 'Product Offering Characteristic',
			breadcrumb: [
				{
					localizationKey: 'app.tab.TEMPLATES',
					to: '/templates',
					name: 'templates',
				},
				{
					localizationKey: 'app.tab.CHARACTERISTICS',
					to: '/templates/product-offering-characteristics',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () =>
			import(
				'../../views/template/product-offering-characteristic/ProductOfferingCharacteristicView.vue'
			),
	},
	{
		path: '/templates/legal-product-type/:id/:changeRequestId',
		name: 'legal-product-type',
		props: true,
		meta: {
			title: 'Legal Product Type',
			breadcrumb: [
				{
					localizationKey: 'app.tab.TEMPLATES',
					to: '/templates',
				},
				{
					localizationKey: 'app.tab.LEGAL_PRODUCT_TYPES',
					to: '/templates/legal-product-types',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/template/LegalProductTypeView'),
	},
	{
		path: '/templates/product-specification/:id/:changeRequestId',
		name: 'product-specification',
		props: true,
		meta: {
			title: 'Product Specification',
			breadcrumb: [
				{
					localizationKey: 'app.tab.TEMPLATES',
					to: '/templates',
					name: 'settings',
				},
				{
					localizationKey: 'app.tab.PRODUCT_SPECIFICATIONS',
					to: '/templates/product-specifications',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('@/views/product-specification/ProductSpecificationView'),
	},
	{
		path: '/templates/product-characteristic-specification/:id/:changeRequestId',
		name: 'product-characteristic-specification',
		props: true,
		meta: {
			title: 'Product Specification',
			breadcrumb: [
				{
					localizationKey: 'app.tab.TEMPLATES',
					to: '/templates',
					name: 'settings',
				},
				{
					text: 'Product Specifications & Characteristics',
					localizationKey: 'app.tab.PRODUCT_CHARACTERISTIC_SPECIFICATIONS',
					to: '/templates/product-specifications',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('@/views/product-specification/ProductCharacteristicSpecificationView'),
	},
	{
		path: '/templates/barring-specification/:id/:changeRequestId',
		name: 'barring-specification',
		props: true,
		meta: {
			title: 'Barring Specification',
			breadcrumb: [
				{
					localizationKey: 'app.tab.TEMPLATES',
					to: '/templates',
					name: 'settings',
				},
				{
					localizationKey: 'app.tab.PRODUCT_SPECIFICATIONS',
					to: '/templates/product-specifications',
				},
				{
					localizationKey: 'app.tab.BARRING_SPECIFICATIONS',
					to: '/templates/product-specifications/barrings',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('@/views/product-specification/BarringSpecificationView'),
	},
	{
		path: '/templates/product-family/:id/:changeRequestId',
		name: 'product-family',
		props: true,
		meta: {
			title: 'Product Family',
			breadcrumb: [
				{
					localizationKey: 'app.tab.TEMPLATES',
					to: '/templates',
					name: 'settings',
				},
				{
					localizationKey: 'app.tab.PRODUCT_FAMILIES',
					to: '/templates/product-families',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/template/ProductFamilyView'),
	},
];
