import { childRedirectWithAccessContext } from '@/plugins/casl/route-access-resolver';

const children = [
	{
		path: 'marketing-enrichment-containers',
		name: 'marketing-enrichment-containers',
		meta: {
			titleLocalizationKey: 'app.tab.ENRICHMENTS',
			helpPage:
				'05__Marketing_Catalog__marketing/1__Marketing_Enrichments__marketing/marketing-enrichments',
		},
		component: () =>
			import(
				'../../views/marketing-catalog/marketing-enrichment/containers/MarketingEnrichmentContainerListView'
			),
	},
	{
		path: 'marketing-enrichment-specs',
		name: 'marketing-enrichment-specs',
		props: {
			entityType: 'MarketingEnrichmentSpec',
			temporalEntityAllowDeleteOnlyFirstVersion: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.ENRICHMENT_SPECS',
			helpPage:
				'05__Marketing_Catalog__marketing/2__Marketing_Enrichment_Specifications__marketing/marketing-enrichment-specs',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'marketing-enrichment-components',
		name: 'marketing-enrichment-components',
		props: {
			entityType: 'MarketingEnrichmentComponentSpec',
			temporalEntityAllowDeleteOnlyFirstVersion: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.ENRICHMENT_COMPONENT_SPECS',
			helpPage:
				'05__Marketing_Catalog__marketing/3__Marketing_Enrichment_Component_Specifications__marketing/marketing-enrichment-component-specs',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'associations',
		name: 'associations',
		props: {
			entityType: 'Association',
			enableAdvancedFilters: false,
		},
		meta: {
			titleLocalizationKey: 'app.tab.ASSOCIATIONS',
			helpPage: '05__Marketing_Catalog__marketing/4__Marketing_Assosiations/marketing_associations',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'association-types',
		name: 'association-types',
		props: {
			entityType: 'AssociationType',
		},
		meta: {
			titleLocalizationKey: 'app.tab.ASSOCIATION_TYPES',
			helpPage:
				'05__Marketing_Catalog__marketing/5__Marketing_Association_Types/marketing_association_types',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'characteristic-value-technical-enrichments',
		name: 'characteristic-value-technical-enrichments',
		props: {
			entityType: 'MarketingEnrichmentCharacteristicValueTechEnrichment',
			temporalEntityAllowDeleteOnlyFirstVersion: false,
		},
		meta: {
			titleLocalizationKey: 'app.tab.CHARACTERISTIC_VALUE_TECHNICAL_ENRICHMENTS',
			helpPage:
				'05__Marketing_Catalog__marketing/6__Marketing_Characteristic_Enrichments/marketing_characteristic_enrichments',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
];

export default [
	{
		path: '/content',
		name: 'content',
		redirect: '/content/content-hub',
		meta: {
			titleLocalizationKey: 'app.label.CONTENT',
			breadcrumb: [
				{ localizationKey: 'app.tab.HOME', to: '/home' },
				{ localizationKey: 'app.label.CONTENT' },
			],
		},
		component: () => import('../../views/marketing-catalog/content/ContentView'),
		children: [
			{
				path: 'content-hub',
				name: 'content-hub',
				meta: {
					titleLocalizationKey: 'app.label.CONTENT_HUB',
					breadcrumb: [{ localizationKey: 'app.label.CONTENT_HUB' }],
				},
				component: () => import('../../views/marketing-catalog/content/ContentHubBrowserView'),
			},
		],
	},
	{
		path: '/marketing-enrichments',
		name: 'marketing-enrichments',
		redirect: function () {
			return childRedirectWithAccessContext(
				'/marketing-enrichments',
				children,
				'marketingDashboard'
			);
		},
		meta: {
			titleLocalizationKey: 'app.tab.ENRICHMENTS',
		},
		component: () => import('../../views/_dashboards/MarketingEnrichmentDashboard'),
		children: children,
	},
	{
		path: '/marketing-enrichments/marketing-enrichment-container/:id/:changeRequestId',
		name: 'marketing-enrichment-container',
		props: true,
		meta: {
			titleLocalizationKey: 'app.tab.ENRICHMENT_CONTAINER',
			breadcrumb: [
				{
					localizationKey: 'app.tab.ENRICHMENTS',
					to: '/marketing-enrichments',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () =>
			import(
				'../../views/marketing-catalog/marketing-enrichment/containers/MarketingEnrichmentContainerView'
			),
	},
	{
		path: '/marketing-enrichments/marketing-enrichment-spec/:id/:changeRequestId',
		name: 'marketing-enrichment-spec',
		props: true,
		meta: {
			titleLocalizationKey: 'app.tab.ENRICHMENT_SPEC',
			breadcrumb: [
				{
					localizationKey: 'app.tab.ENRICHMENTS',
					to: '/marketing-enrichments',
				},
				{
					localizationKey: 'app.tab.ENRICHMENT_SPECS',
					to: '/marketing-enrichments/marketing-enrichment-specs',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () =>
			import('../../views/marketing-catalog/marketing-enrichment/spec/MarketingEnrichmentSpecView'),
	},
	{
		path: '/marketing-enrichments/marketing-enrichment-component-spec/:id/:changeRequestId',
		name: 'marketing-enrichment-component-spec',
		props: true,
		meta: {
			titleLocalizationKey: 'app.tab.ENRICHMENT_COMPONENT_SPEC',
			breadcrumb: [
				{
					localizationKey: 'app.tab.ENRICHMENTS',
					to: '/marketing-enrichments',
				},
				{
					localizationKey: 'app.tab.ENRICHMENT_COMPONENT_SPECS',
					to: '/marketing-enrichments/marketing-enrichment-components',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () =>
			import(
				'../../views/marketing-catalog/marketing-enrichment/component/MarketingEnrichmentComponentSpecView'
			),
	},
	{
		path: '/marketing-enrichments/association-type/:id/:changeRequestId',
		name: 'association-type',
		props: true,
		meta: {
			titleLocalizationKey: 'app.tab.ASSOCIATION_TYPE',
			breadcrumb: [
				{
					localizationKey: 'app.tab.ENRICHMENTS',
					to: '/marketing-enrichments',
				},
				{
					localizationKey: 'app.tab.ASSOCIATION_TYPES',
					to: '/marketing-enrichments/association-types',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../views/marketing-catalog/association/AssociationTypeView'),
	},
];
