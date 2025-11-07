export default [
	{
		path: '/promotions/promotions-list/:promotionId/:partnerId',
		name: 'promotion-details',
		props: true,
		meta: {
			title: 'Promotions',
			breadcrumb: [
				{
					localizationKey: 'app.tab.tmo.PROMOTIONS',
					to: '/promotions',
				},
			],
			openInNewTab: true,
		},
		component: () =>
			import('../../../components/tmo/partner/promos-and-discounts/PromotionDetailedViewComponent'),
	},
];
