import { childRedirectWithAccessContext } from '@/plugins/casl/route-access-resolver';

const children = [
	{
		path: 'default-configuration',
		name: 'default-configuration',
		meta: {
			titleLocalizationKey: 'app.tab.DEFAULT_CONFIGURATION',
			helpPage: '13__Settings/settings',
		},
		component: () => import('@/components/settings/DefaultConfiguration'),
	},
	{
		path: 'user-interface-configuration',
		name: 'user-interface-configuration',
		meta: {
			titleLocalizationKey: 'app.tab.UI_CONFIGURATION',
			helpPage: '13__Settings/3__UI_Configuration/ui-configuration',
		},
		component: () => import('@/components/settings/UserInterfaceConfiguration'),
	},
	{
		path: 'dictionary-configuration',
		name: 'dictionary-configuration',
		meta: {
			titleLocalizationKey: 'app.tab.DICTIONARY',
			helpPage: '13__Settings/2__Dictionary/dictionary',
		},
		component: () => import('@/components/dictionary/dictionary/DictionaryListComponent'),
	},
	{
		path: 'environment-configuration',
		name: 'environment-configuration',
		meta: {
			titleLocalizationKey: 'app.tab.ENVIRONMENTS',
			helpPage: '13__Settings/5__Environments/environments',
		},
		component: () => import('@/components/settings/EnvironmentConfiguration'),
	},
	{
		path: 'system-localization-configuration',
		name: 'system-localization-configuration',
		meta: {
			titleLocalizationKey: 'app.tab.LOCALIZATION',
			helpPage: '13__Settings/4__Localization/localization',
		},
		component: () => import('@/components/settings/SystemLocalizationConfiguration'),
	},
	{
		path: 'permissions-configuration',
		name: 'permissions-configuration',
		meta: {
			titleLocalizationKey: 'app.tab.PERMISSIONS',
			helpPage: '13__Settings/6__Permissions/permissions',
		},
		component: () => import('@/components/settings/permissions/PermissionsConfiguration'),
	},
	{
		path: 'branch-lifecycle',
		name: 'branch-lifecycle',
		meta: {
			titleLocalizationKey: 'app.tab.BRANCH_LIFECYCLE',
			helpPage: '13__Settings/7__Branch_Lifecycle/branch_lifecycle',
		},
		component: () => import('@/components/settings/BranchLifecycleComponent'),
	},
	{
		path: 'catalog-validations',
		name: 'catalog-validations',
		props: {
			entityType: 'CatalogValidationDictionary',
			itemNoCreate: true,
			itemNoDelete: true,
			hideCreationButton: true,
		},
		meta: {
			titleLocalizationKey: 'app.tab.CATALOG_VALIDATIONS',
			helpPage: '13__Settings/8__Catalog_Validations/catalog_validations',
		},
		component: () => import('../../components/commons/utils/UnifiedBasicEntityListView'),
	},
	{
		path: 'system-info',
		name: 'system-info',
		meta: {
			titleLocalizationKey: 'app.tab.SYSTEM_INFO',
		},
		component: () => import('@/components/settings/system-info/SystemInfo'),
	},
];

export default [
	{
		path: '/settings',
		name: 'settings',
		redirect: function () {
			return childRedirectWithAccessContext('/settings', children, 'settingsDashboard');
		},
		meta: {
			titleLocalizationKey: 'app.tab.SETTINGS',
		},
		component: () => import('@/views/_dashboards/SettingsDashboard'),
		children: children,
	},
	{
		path: '/settings/branch-status/:name',
		name: 'branch-status',
		props: true,
		meta: {
			titleLocalizationKey: 'app.label.BRANCH_STATUS',
			breadcrumb: [
				{
					localizationKey: 'app.tab.SETTINGS',
					to: '/settings',
					name: 'settings',
				},
				{
					localizationKey: 'app.tab.BRANCH_LIFECYCLE',
					to: '/settings/branch-lifecycle',
					name: 'branch-lifecycle',
				},
			],
			keepAlive: true,
			openInNewTab: true,
		},
		component: () => import('@/views/settings/BranchStatusView'),
	},
	{
		path: '/settings/environment/:name',
		name: 'environment',
		props: true,
		meta: {
			titleLocalizationKey: 'app.label.ENVIRONMENT',
			breadcrumb: [
				{
					localizationKey: 'app.tab.SETTINGS',
					to: '/settings',
					name: 'settings',
				},
				{
					localizationKey: 'app.tab.ENVIRONMENTS',
					to: '/settings/environment-configuration',
					name: 'environment-configuration',
				},
			],
			keepAlive: true,
			openInNewTab: true,
		},
		component: () => import('@/views/settings/EnvironmentView'),
	},
];
