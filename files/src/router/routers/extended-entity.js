import { childRedirectWithAccessContext } from '@/plugins/casl/route-access-resolver';

const children = [
	{
		path: 'extended-entities',
		name: 'extended-entities',
		props: {
			entityType: 'ExtendedEntity',
		},
		meta: {
			titleLocalizationKey: 'app.tab.EXTENDED_ENTITIES',
			helpPage: '11__Extensions/extensions',
		},
		component: () => import('../../components/extended-entity/entity/ExtendedEntityList'),
	},
	{
		path: 'extended-entity-specs',
		name: 'extended-entity-specs',
		props: {
			entityType: 'ExtendedEntitySpec',
		},
		meta: {
			titleLocalizationKey: 'app.tab.EXTENDED_ENTITY_SPECS',
			helpPage: '11__Extensions/extensions',
		},
		component: () =>
			import('../../components/extended-entity/specification/ExtendedEntitySpecList'),
	},
];

export default [
	{
		path: '/extensions',
		name: 'extensions',
		redirect: function () {
			return childRedirectWithAccessContext('/extended-entities', children, 'extensionsDashboard');
		},
		meta: {
			titleLocalizationKey: 'app.tab.EXTENSIONS',
		},
		component: () => import('@/views/_dashboards/ExtensionsDashboard'),
		children: children,
	},
	{
		path: '/extensions/extended-entity-spec/:id',
		name: 'extended-entity-spec',
		props: true,
		meta: {
			title: 'Extended Entity Spec',
			breadcrumb: [
				{
					localizationKey: 'app.tab.EXTENSIONS',
					to: '/extensions',
					name: 'extensions',
				},
				{
					localizationKey: 'app.tab.EXTENDED_ENTITY_SPECS',
					to: '/extensions/extended-entity-specs',
					name: 'extended-entity-specs',
				},
			],
			keepAlive: true,
			openInNewTab: true,
		},
		component: () => import('@/views/extended-entity/ExtendedEntitySpecView'),
	},
	{
		path: '/extensions/extended-entity/:id/:changeRequestId',
		name: 'extended-entity',
		props: true,
		meta: {
			title: 'Extended Entity',
			breadcrumb: [
				{
					localizationKey: 'app.tab.EXTENSIONS',
					to: '/extensions',
					name: 'extensions',
				},
				{
					localizationKey: 'app.tab.EXTENDED_ENTITIES',
					to: '/extensions/extended-entities',
					name: 'extended-entities',
				},
			],
			keepAlive: true,
			openInNewTab: true,
		},
		component: () => import('@/views/extended-entity/ExtendedEntityView'),
	},
];
