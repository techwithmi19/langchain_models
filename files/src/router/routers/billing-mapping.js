import { childRedirectWithAccessContext } from '@/plugins/casl/route-access-resolver';
import store from '@/store/store';

const childrenBillingSupplementary = [
	{
		path: 'invoicing-companies',
		name: 'invoicing-companies',
		props: {
			entityType: 'InvoicingCompany',
			temporalEntityAllowDeleteOnlyFirstVersion: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.INVOICING_COMPANIES',
			helpPage: '08__Billing__billing/05__Invoicing_Companies__billing/invoicing-companies',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'receivable-classes',
		name: 'receivable-classes',
		props: {
			entityType: 'ReceivableClass',
		},
		meta: {
			titleLocalizationKey: 'app.tab.RECEIVABLE_CLASSES',
			helpPage: '08__Billing__billing/06__Receivable_Classes__billing/receivable-classes',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'revenue-recognition-classes',
		name: 'revenue-recognition-classes',
		props: {
			entityType: 'RevenueRecognitionClass',
		},
		meta: {
			titleLocalizationKey: 'app.tab.REVENUE_RECOGNITION_CLASSES',
			helpPage:
				'08__Billing__billing/07__Revenue_Recognition_Classes__billing/revenue-recognition-classes',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'receivable-groups',
		name: 'receivable-groups',
		props: {
			entityType: 'ReceivableGroup',
			updateHook: function () {},
		},
		meta: {
			titleLocalizationKey: 'app.tab.BILLING_RECEIVABLE_GROUPS',
			helpPage: '08__Billing__billing/08__Receivable_Groups__billing/receivable_groups',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'payment-priorities',
		name: 'payment-priorities',
		props: {
			entityType: 'PaymentPriority',
			updateHook: function () {},
		},
		meta: {
			titleLocalizationKey: 'app.tab.BILLING_PAYMENT_PRIORITIES',
			helpPage: '08__Billing__billing/09__Payment_Priorities__billing/payment_priorities',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'contracted-point-of-supply',
		name: 'contracted-point-of-supply',
		props: {
			entityType: 'ContractedPointOfSupply',
		},
		meta: {
			titleLocalizationKey: 'app.tab.BILLING_CONTRACTED_POINTS_OF_SUPPLY',
			helpPage: '08__Billing__billing/10__Contracted_Points_Of_Supply__billing/contracted_pos',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'adjustment-types',
		name: 'adjustment-types',
		props: {
			entityType: 'AdjustmentType',
			updateHook: function () {},
		},
		meta: {
			titleLocalizationKey: 'app.tab.BILLING_ADJUSTMENT_TYPES',
			helpPage: '08__Billing__billing/11__Adjustment_Types__billing/adjustment_types',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'billing-sync-configuration',
		name: 'billing-sync-configuration',
		meta: {
			titleLocalizationKey: 'app.tab.DEFAULT_BILLING_CONFIGURATION',
			helpPage:
				'08__Billing__billing/12__Billing-Static-Configuration/billing-static-configuration',
		},
		component: () =>
			import('@/components/billing-mapping/billing-supplementary/BRCIDefaultConfiguration'),
	},
];

const children = [
	{
		path: 'billing-product-specifications',
		name: 'billing-product-specifications',
		meta: {
			titleLocalizationKey: 'app.tab.BILLING_PRODUCT_SPECIFICATIONS',
			helpPage: '08__Billing__billing/billing',
		},
		component: () =>
			import(
				'../../components/billing-mapping/billing-product-specification/BillingProductSpecificationListComponent'
			),
	},
	{
		path: 'billing-product-families',
		name: 'billing-product-families',
		props: {
			entityType: 'BillingProductFamily',
			disableAutoRoutingOnCreate: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.BILLING_PRODUCT_FAMILIES',
			helpPage:
				'08__Billing__billing/02__Billing_Product_Families__billing/billing-product-families',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'external-rating-event-types',
		name: 'external-rating-event-types',
		props: {
			entityType: 'ExternalRatingEventType',
			disableRouterLink: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.EXTERNAL_EVENT_TYPES',
			helpPage: '08__Billing__billing/03__External_Event_Types__billing/external-event-type',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'external-rating-plan-types',
		name: 'external-rating-plan-types',
		props: {
			entityType: 'ExternalRatingPlanType',
		},
		meta: {
			titleLocalizationKey: 'app.tab.EXTERNAL_RATING_PLAN_TYPES',
			helpPage:
				'08__Billing__billing/04__External_Rating_Plan_Types__billing/external-rating-plan-types',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'billing-supplementary',
		name: 'billing-supplementary',
		redirect: childRedirectWithAccessContext(
			'/billing/billing-supplementary',
			childrenBillingSupplementary,
			'billingSupplementaryDashboard'
		),
		meta: {
			titleLocalizationKey: 'app.tab.BILLING_CONFIGURATION',
			helpPage: '08__Billing__billing/billing',
		},
		component: () =>
			import(
				'../../components/billing-mapping/billing-supplementary/BillingSupplementaryComponent'
			),
		children: childrenBillingSupplementary,
	},
];

export default [
	{
		path: '/billing',
		name: 'billing',
		redirect: function () {
			return childRedirectWithAccessContext('/billing', children, 'billingDashboard');
		},
		meta: {
			titleLocalizationKey: 'app.tab.BILLING',
		},
		component: () => import('../../views/_dashboards/BillingDashboard'),
		children: children,
	},
	{
		path: '/billing/invoicing-company/:id/:changeRequestId',
		name: 'invoicing-company',
		props: true,
		meta: {
			title: 'Invoicing Company',
			breadcrumb: [
				{ localizationKey: 'app.tab.BILLING', to: '/billing' },
				{
					localizationKey: 'app.tab.INVOICING_COMPANIES',
					to: '/billing/billing-supplementary/invoicing-companies',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/billing-mapping/invoicing-company/InvoicingCompanyView'),
	},
	{
		path: '/billing/billing-product-specification/:id/:changeRequestId',
		name: 'billing-product-specification',
		props: true,
		meta: {
			title: 'Billing Product Specification',
			breadcrumb: [
				{
					localizationKey: 'app.tab.BILLING',
					to: '/billing',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () =>
			import(
				'../../views/billing-mapping/billing-product-specification/BillingProductSpecificationView'
			),
	},
	{
		path: '/billing/rating-event-type/:id/:changeRequestId',
		name: 'rating-event-type',
		props: true,
		meta: {
			title: 'External Event Type',
			breadcrumb: [
				{
					localizationKey: 'app.tab.BILLING',
					to: '/billing',
				},
				{
					localizationKey: 'app.tab.EXTERNAL_EVENT_TYPES',
					to: '/billing/external-rating-event-types',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/rating/ExternalEventTypeView'),
	},
	{
		path: '/billing/rating-plan-type/:id/:changeRequestId',
		name: 'rating-plan-type',
		props: true,
		meta: {
			title: 'Rating Plan Type',
			breadcrumb: [
				{
					localizationKey: 'app.tab.BILLING',
					to: '/billing',
				},
				{
					localizationKey: 'app.tab.EXTERNAL_RATING_PLAN_TYPES',
					to: '/billing/external-rating-plan-types',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/rating/RatingPlanTypeView'),
	},
	{
		path: '/billing/adjustment-type/:id/:changeRequestId',
		name: 'adjustment-type',
		props: true,
		meta: {
			title: 'Adjustment Type',
			breadcrumb: [
				{ localizationKey: 'app.tab.BILLING', to: '/billing' },
				{
					localizationKey: 'app.tab.BILLING_CONFIGURATION',
					to: '/billing/billing-supplementary',
				},
				{
					localizationKey: 'app.tab.BILLING_ADJUSTMENT_TYPES',
					to: '/billing/billing-supplementary/adjustment-types',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () =>
			import('../../views/billing-mapping/adjustment-type/AdjustmentTypeViewComponent'),
	},
];
