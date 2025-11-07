export default [
	{
		path: '/pricing',
		name: 'pricing',
		meta: {
			titleLocalizationKey: 'app.tab.tmo.PRICING',
		},
		component: () => import('../../../views/tmo/prices/price-plans/PricePlanListView'),
	},
	{
		path: '/pricing/:id/:partnerId',
		name: 'tmo-price-plan',
		props: true,
		meta: {
			title: 'Price Plan',
			breadcrumb: [
				{
					localizationKey: 'app.tab.tmo.PRICE_PLANS',
					to: '/pricing',
				},
			],
			openInNewTab: true,
		},
		component: () =>
			import('../../../components/tmo/prices/price-plans/PricePlanDetailsViewComponent'),
	},
	{
		path: '/partners/:partnerId/otc-info',
		name: 'one-time-charge-info',
		props: true,
		meta: {
			title: 'Activation Fee',
			breadcrumb: [
				{
					localizationKey: 'app.tab.tmo.ONE_TIME_CHARGES',
					to: '/partners',
				},
			],
			openInNewTab: true,
		},
		component: () =>
			import(
				'../../../components/tmo/prices/price-plans/price-configuration/price/OneTimeChargeDetailsViewComponent'
			),
	},
];
