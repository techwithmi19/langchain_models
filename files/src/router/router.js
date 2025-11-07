import Vue from 'vue';
import VueRouter from 'vue-router';
import rules from './routers/rules';
import { resolveRouteAccess } from '@/plugins/casl/route-access-resolver';
import store from '../store/store';
// Router components
import productOfferingTemplateRoutes from './routers/product-offering-template';
import productOfferingRoutes from './routers/product-offering';
import eligibilityRoutes from './routers/eligibility';
import productOfferingPriceRoutes from './routers/product-offering-price';
import versioning from './routers/versioning';
import settings from './routers/settings';
import loaders from '@/router/routers/loaders';
import extendedEntities from './routers/extended-entity';
import tmoPricing from './routers/tmo/pricing-mapping';
import irgPricing from './routers/tmo/irg-mapping';
import tmoOffering from './routers/tmo/offering-mapping';
import partner from './routers/tmo/partner-mapping';
import changeRequest from './routers/tmo/change-request-mapping';
import tmoPromotion from './routers/tmo/promotion-mapping';
import tmoMpg from './routers/tmo/mpg-mapping';
import tmoBrps from './routers/tmo/brps-mapping';

Vue.use(VueRouter);

const routes = [
	//...productOfferingTemplateRoutes,
	//...productOfferingRoutes,
	//...eligibilityRoutes,
	//...productOfferingPriceRoutes,
	//...billingMapping,  --moved to main.ts
	//...rules,
	//...versioning,
	//...settings,
	//...loaders,
	//...extendedEntities,

	//TMO related routes start
	...tmoPricing,
	...tmoOffering,
	...tmoPromotion,
	...partner,
	...changeRequest,
	...tmoMpg,
	...tmoBrps,
	...irgPricing,
	{
		path: '/',
		redirect: '/partners',
	},
	{
		path: '/partners',
		name: 'partners',
		meta: {
			titleLocalizationKey: 'app.tab.tmo.PARTNER_LIST',
		},
		component: () => import('../views/tmo/partner/partner-list/PartnerListView'),
	},
	{
		path: '/promotions',
		name: 'promotions-list',
		meta: {
			titleLocalizationKey: 'app.tab.tmo.PROMOTIONS',
		},
		component: () => import('../views/tmo/prices/wholesale-prices/WholesalePriceListView'),
	},
	{
		path: '/auto-configuration-rules',
		name: 'auto-configuration-rules',
		meta: {
			titleLocalizationKey: 'app.tab.tmo.ACR',
		},
		component: () => import('../views/tmo/rules/AutoConfigurationRuleListView'),
	},
	{
		path: '/change-requests',
		name: 'change-requests',
		meta: {
			titleLocalizationKey: 'app.tab.tmo.CHANGE_REQUESTS',
		},
		component: () => import('../views/tmo/change-request/ChangeRequestListView'),
	},

	//TMO related routes ends
	{
		path: '/guide',
		name: 'guide',
		props: true,
		component: () => import('../components/commons/EntityDocumentationMarkdown'),
	},
	{
		path: '/home',
		name: 'home',
		meta: {
			titleLocalizationKey: 'app.tab.HOME',
		},
		component: () => import('../views/Home'),
	},
	{
		path: '/about',
		name: 'about',
		meta: {
			titleLocalizationKey: 'app.tab.HOME',
		},
		component: () => import('../views/About.vue'),
	},
	{
		path: '/404',
		name: '404',
		props: true,
		meta: {
			title: 'Entity is not found',
		},
		component: () => import('../components/commons/utils/EntityIsNotFound'),
	},
	{
		path: '/tags',
		name: 'tags',
		meta: {
			titleLocalizationKey: 'app.tab.TAGS',
		},
		component: () => import('../views/_dashboards/TagDashboard'),
	},
	{
		path: '/graph',
		name: 'graph',
		meta: {
			titleLocalizationKey: 'app.tab.GRAPH',
		},
		component: () => import('../views/_dashboards/StructureGraphDashboard'),
	},
	{
		path: '/new-entity/:id',
		name: 'new-entity',
		props: true,
		meta: {
			titleLocalizationKey: 'app.label.WIZARD',
			breadcrumb: [
				{
					localizationKey: 'app.label.WIZARD',
				},
			],
		},
		component: () => import('../components/commons/utils/EntityManagementTab'),
	},
	{
		path: '/view-entity/:type/:id/:changeRequestId',
		name: 'view-entity',
		props: true,
		meta: {
			titleLocalizationKey: 'app.label.ENTITY',
			breadcrumb: [{ localizationKey: 'app.label.ENTITY' }],
			keepAlive: true,
			openInNewTab: true,
		},
		component: () => import('../components/commons/utils/EntityGenericView'),
	},
	{
		path: '/global-search/:search?',
		name: 'global-search',
		props: true,
		meta: {
			titleLocalizationKey: 'app.label.GLOBAL_SEARCH',
			breadcrumb: [{ localizationKey: 'app.label.GLOBAL_SEARCH' }],
			openInNewTab: true,
			keepAlive: true,
			noContext: true,
		},
		component: () => import('../views/GlobalSearch'),
	},
];

const router = new VueRouter({
	scrollBehavior: (to, from, savedPosition) => {
		if (to.hash) {
			return document.querySelector(to.hash).scrollIntoView();
		}

		return { x: 0, y: 0 };
	},
	routes,
});

router.beforeEach((to, from, next) => {
	let currentUser = store.getters['applicationState/getUser'];

	let accessAllowed = resolveRouteAccess(to, currentUser);

	if (!currentUser) {
	}

	// if (!accessAllowed) {
	// 	EventBus.$emit('global-error', `You are not authorized to access requested page`);
	// 	return next({ path: from.path });
	// }

	if (to.name === 'new-entity') {
		if (!from.matched.length || from.matched.length === 0) {
			next({ name: 'home' });
		}
	}

	next();
});

export default router;
