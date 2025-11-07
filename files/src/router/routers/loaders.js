import { childRedirectWithAccessContext } from '@/plugins/casl/route-access-resolver';

const children = [
	{
		path: 'loader-configuration',
		name: 'loader-configuration',
		meta: {
			titleLocalizationKey: 'app.tab.LOADER',
			helpPage: '12__Bulk_Loaders/1__Loader/loader',
		},
		component: () => import('@/components/loaders/LoaderConfiguration'),
	},
	{
		path: 'localization-configuration',
		name: 'localization-configuration',
		meta: {
			titleLocalizationKey: 'app.tab.LOCALIZATION',
			helpPage: '12__Bulk_Loaders/2__Localization/localization',
		},
		component: () => import('@/components/loaders/LocalizationConfiguration'),
	},
];

export default [
	{
		path: '/loaders',
		name: 'loaders',
		redirect: function () {
			return childRedirectWithAccessContext('/loaders', children, 'loadersDashboard');
		},
		meta: {
			titleLocalizationKey: 'app.tab.LOADERS',
		},
		component: () => import('@/views/_dashboards/LoadersDashboard'),
		children: children,
	},
];
