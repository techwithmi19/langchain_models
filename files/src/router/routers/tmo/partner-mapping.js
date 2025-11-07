export default [
	{
		path: '/partners/partner/:id',
		name: 'partner',
		props: true,
		meta: {
			title: 'Partner Account',
			breadcrumb: [
				{
					localizationKey: 'app.home.tmo.PARTNERS',
					to: '/partners',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../../components/tmo/partner/PartnerDetailsViewComponent'),
	},
	{
		path: '/partners/partner/:partnerId',
		name: 'partnerId',
		props: true,
		meta: {
			title: 'Partner Account',
			breadcrumb: [
				{
					localizationKey: 'app.home.tmo.PARTNERS',
					to: '/partners',
				},
			],
			openInNewTab: true,
			keepAlive: true,
		},
		component: () => import('../../../components/tmo/partner/PartnerDetailsViewComponent'),
	},
	{
		path: '/partners/slo-pricing/:id/:ppaID',
		name: 'slo-pricing',
		props: true,
		meta: {
			title: 'Partner Account',
			breadcrumb: [
				{
					localizationKey: 'app.home.tmo.PARTNERS',
					to: '/partners',
				},
			],
		},
		component: () => import('../../../components/tmo/partner/SloPricingViewComponent'),
	},
];
