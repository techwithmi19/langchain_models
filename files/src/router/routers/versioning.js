import { childRedirectWithAccessContext } from '@/plugins/casl/route-access-resolver';

const children = [
	{
		path: 'change-management',
		name: 'change-management',
		meta: {
			titleLocalizationKey: 'app.tab.VERSIONING',
			helpPage: '10__Change_Management/change-management',
		},
		component: () => import('../../views/versioning/VersioningView'),
	},
	{
		path: 'production-testing',
		name: 'production-testing',
		meta: {
			titleLocalizationKey: 'app.tab.PRODUCTION_TESTING_ADVANCED',
			helpPage: '10__Change_Management/change-management',
		},
		component: () => import('../../views/versioning/EntityTestView'),
	},
	{
		path: 'versioning-graph',
		name: 'versioning-graph',
		meta: {
			titleLocalizationKey: 'app.tab.VERSIONING_GRAPH',
			helpPage: '10__Change_Management/change-management',
		},
		component: () => import('../../views/versioning/VersioningGraphView'),
	},
	{
		path: 'ver-audit-log',
		name: 'ver-audit-log',
		meta: {
			titleLocalizationKey: 'app.tab.VERSIONING_AUDIT_LOG',
			helpPage: '10__Change_Management/change-management',
		},
		component: () => import('../../views/versioning/VerAuditLogView'),
	},
];

export default [
	{
		path: '/versioning',
		name: 'versioning',
		redirect: function () {
			return childRedirectWithAccessContext('/versioning', children, 'versioningDashboard');
		},
		meta: {
			titleLocalizationKey: 'app.tab.VERSIONING',
		},
		component: () => import('../../views/_dashboards/VersioningDashboard'),
		children: children,
	},
	{
		path: '/versioning/change-request/:id',
		name: 'change-request',
		props: true,
		meta: {
			titleLocalizationKey: 'app.entity.CHANGE_REQUEST',
			breadcrumb: [
				{
					localizationKey: 'app.tab.VERSIONING',
					to: '/versioning',
				},
			],
			keepAlive: true,
			openInNewTab: true,
		},
		component: () => import('../../views/versioning/ChangeRequestView'),
	},
	{
		path: '/versioning/branch/:id',
		name: 'branch',
		props: true,
		meta: {
			titleLocalizationKey: 'app.label.BRANCH',
			breadcrumb: [
				{
					localizationKey: 'app.tab.VERSIONING',
					to: '/versioning',
				},
			],
			keepAlive: true,
			openInNewTab: true,
		},
		component: () => import('../../views/versioning/BranchView'),
	},
];
