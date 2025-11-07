export default [
	{
		path: '/irg/:irg/:id/:ratingAcctNum/:eventTypeId',
		name: 'irg',
		props: true,
		meta: {
			title: 'Irg Pricing',
			breadcrumb: [
				{
					localizationKey: 'app.tab.tmo.IRG_PRICING',
					to: '/irg',
				},
			],
			openInNewTab: true,
			keepAlive: false,
			confirmExit: true,
		},
		component: () =>
			import(
				'../../../components/tmo/prices/price-plans/price-configuration/price/IRGViewComponent'
			),
	},
];
