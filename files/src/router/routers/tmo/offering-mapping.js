import { childRedirectWithAccessContext } from '@/plugins/casl/route-access-resolver';

const children = [
	{
		path: '/offerings-tab/top-level-offerings',
		name: 'top-level-offerings',
		meta: {
			titleLocalizationKey: 'app.tab.tmo.TOP_LEVEL_OFFERINGS',
		},
		component: () =>
			import('../../../views/tmo/offering/top-level-offerings/TopLevelOfferingListView'),
	},
	{
		path: '/offerings-tab/second-level-offerings',
		name: 'second-level-offerings',
		meta: {
			titleLocalizationKey: 'app.tab.tmo.SECOND_LEVEL_OFFERINGS',
		},
		component: () =>
			import('../../../views/tmo/offering/second-level-offerings/SecondLevelOfferingListView'),
	},
];

export default [
	{
		path: '/offerings-tab',
		name: 'offerings-tab',
		redirect: function () {
			return childRedirectWithAccessContext('/offerings-tab', children, 'offeringDashboard');
		},
		meta: {
			titleLocalizationKey: 'app.tab.tmo.OFFERINGS',
		},
		component: () => import('../../../views/_dashboards/tmo/OfferingDashboard'),
		children: children,
	},
	{
		path: '/offerings-tab/top-level-offering/:id',
		name: 'top-level-offering',
		props: true,
		meta: {
			title: 'Top Level Offering',
			breadcrumb: [
				{
					localizationKey: 'app.tab.tmo.OFFERINGS',
					to: '/offerings-tab/top-level-offerings',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () =>
			import(
				'../../../components/tmo/offerings/top-level-offerings/TopLevelOfferingDetailsViewComponent'
			),
	},
	{
		path: '/offerings-tab/second-level-offering/:id',
		name: 'second-level-offering',
		props: true,
		meta: {
			title: 'Top Level Offering',
			breadcrumb: [
				{
					localizationKey: 'app.tab.tmo.OFFERINGS',
					to: '/offerings-tab/top-level-offerings',
				},
				{
					localizationKey: 'app.tab.tmo.SECOND_LEVEL_OFFERINGS',
					to: '/offerings-tab/second-level-offerings',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () =>
			import(
				'../../../components/tmo/offerings/second-level-offerings/SecondLevelOfferingDetailsViewComponent'
			),
	},
];
