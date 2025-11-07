export default [
	{
		path: '/mpg',
		name: 'mpg',
		meta: {
			titleLocalizationKey: 'app.tab.tmo.MPG_LIST',
		},
		component: () => import('../../../views/tmo/mpg/MpgListView'),
	},
	{
		path: '/mpg/:id',
		name: 'mpg-wizard-view',
		props: true,
		meta: {
			title: 'MPG',
			breadcrumb: [
				{
					localizationKey: 'app.tab.tmo.MPG_VIEW',
					to: '/mpg',
				},
			],
			openInNewTab: true,
			keepAlive: false,
			confirmExit: true,
		},
		component: () => import('../../../views/tmo/mpg/MpgWizardView'),
	},
];
