export default [
	{
		path: '/brps',
		name: 'brps',
		meta: {
			titleLocalizationKey: 'app.tab.tmo.BRPS_LIST',
		},
		component: () => import('../../../views/tmo/brps/BrpsListView'),
	},
	{
		path: '/brps/:id',
		name: 'brps-wizard-view',
		props: true,
		meta: {
			title: 'BRPS',
			breadcrumb: [
				{
					localizationKey: 'app.tab.tmo.BRPS_VIEW',
					to: '/brps',
				},
			],
			openInNewTab: true,
			keepAlive: false,
			confirmExit: true,
		},
		component: () => import('../../../views/tmo/brps/BrpsWizardView'),
	},
];
