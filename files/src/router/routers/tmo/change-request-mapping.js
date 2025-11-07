export default [
	{
		path: '/change-requests/change-request/:id(\\d+)',
		name: 'change-request',
		props: true,
		meta: {
			title: 'Change Request',
			breadcrumb: [
				{
					localizationKey: 'app.tab.tmo.CHANGE_REQUESTS',
					to: '/change-requests',
				},
			],
			openInNewTab: false,
			keepAlive: false,
			confirmExit: true,
		},
		component: () => import('@/components/tmo/change-requests/ChangeRequestActionViewComponent'),
	},
	{
		path: '/change-requests/change-request/new',
		name: 'change-request-new',
		meta: {
			title: 'Change Request New',
			breadcrumb: [
				{
					localizationKey: 'app.tab.tmo.CHANGE_REQUESTS',
					to: '/change-requests',
				},
			],
			openInNewTab: false,
			keepAlive: false,
			confirmExit: true,
		},
		component: () => import('@/components/tmo/change-requests/ChangeRequestActionViewComponent'),
	},
	{
		path: '/change-requests/set-target-uat',
		name: 'set-target-uat',
		meta: {
			title: 'Change Requests - Set Target UAT Enviroments ',
			breadcrumb: [
				{
					localizationKey: 'app.tab.tmo.CHANGE_REQUESTS',
					to: '/change-requests',
				},
			],
			openInNewTab: false,
			keepAlive: false,
			confirmExit: true,
		},
		component: () => import('@/components/tmo/change-requests/ChangeRequestSetTargetUatEnviroment'),
	},
	{
		path: '/change-requests/change-request/:id(\\d+)/modify',
		name: 'change-request-modify',
		props: (route) => ({ id: route.params.id, modify: true }),
		meta: {
			title: 'Change Request',
			breadcrumb: [
				{
					localizationKey: 'app.tab.tmo.CHANGE_REQUESTS',
					to: '/change-requests',
				},
			],
			openInNewTab: false,
			keepAlive: false,
			confirmExit: true,
		},
		component: () => import('@/components/tmo/change-requests/ChangeRequestActionViewComponent'),
	},
	{
		path: '/change-requests/change-request/:id/view',
		name: 'change-request-view',
		props: true,
		meta: {
			title: 'Change Request View',
			breadcrumb: [
				{
					localizationKey: 'app.tab.tmo.CHANGE_REQUESTS',
					to: '/change-requests',
				},
			],
			openInNewTab: true,
			keepAlive: true,
			confirmExit: false,
		},
		component: () => import('@/components/tmo/change-requests/ChangeRequestDetailsViewComponent'),
	},
	{
		path: '/change-requests/change-request/:id/:overrideType/override',
		name: 'change-request-override',
		props: true,
		meta: {
			title: 'Change Request Override',
			breadcrumb: [
				{
					localizationKey: 'app.tab.tmo.CHANGE_REQUESTS',
					to: '/change-requests',
				},
			],
			openInNewTab: true,
			keepAlive: true,
			confirmExit: false,
		},
		component: () => import('@/components/tmo/change-requests/ChangeRequestDetailsViewComponent'),
	},
	{
		path: '/change-requests/change-request/:id/debug',
		name: 'change-request-debug',
		props: true,
		meta: {
			title: 'Change Request Debug',
			breadcrumb: [
				{
					localizationKey: 'app.tab.tmo.CHANGE_REQUESTS',
					to: '/change-requests',
				},
			],
			openInNewTab: true,
			keepAlive: true,
			confirmExit: false,
		},
		component: () => import('@/components/tmo/change-requests/ChangeRequestDebug'),
	},
];
