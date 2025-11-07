const appStartTime = Date.now();

import Vue from 'vue';
import App from './App.vue';
import frag from 'vue-frag';
import router from './router/router';
import store from './store/store';
import vuetify, { i18n } from './plugins/vuetify';
import PrimeVue from 'primevue/config';
import VueClipboard from 'vue-clipboard2';
import VueMoment from 'vue-moment';
import VueObserveVisibility from 'vue-observe-visibility';
import moment from 'moment-timezone';
import VueMeta from 'vue-meta';
import { EventBus } from './plugins/event-bus';
import './plugins/vee-validate';
import { createProvider } from './plugins/vue-apollo';
import { Ability } from '@casl/ability';
import { abilitiesPlugin, Can } from '@casl/vue';
import VueKeycloakJs from '@dsb-norge/vue-keycloak-js';
import axios from 'axios';
import split from 'lodash-es/split';
import { SUB_MODULES } from '@/utils/mixins/enums/sub-modules/subModulesEnum';
import draggable from 'vuedraggable/src/vuedraggable';
import iconsMixin from '@/utils/mixins/icons/icons-configuration';
import enumsMixin from '@/utils/mixins/enums/enums-configuration';
import marketingCatalogRoutes from './router/routers/marketing-catalog';
import billingCatalogRoutes from './router/routers/billing-mapping';
import logger from '@/utils/logger';
import InputFacade from 'vue-input-facade';

Vue.prototype.$log = logger;
window.$log = logger;
window.__uiDebugMode = false;

//Todo: Consider moving to vue-logger-plugin (compatible to Vue 3)

Vue.config.productionTip = false;
Vue.config.performance = true;

const isProduction = process.env.NODE_ENV === 'production';

Vue.directive('frag', frag);
Vue.use(VueClipboard);
Vue.use(VueMoment, {
	moment,
});
Vue.use(VueMeta);
Vue.use(VueObserveVisibility);
Vue.use(PrimeVue);
Vue.use(InputFacade);

const ability = new Ability([]);
Vue.use(abilitiesPlugin, ability);
Vue.component('Can', Can);
Vue.component('Draggable', draggable);

Vue.mixin(iconsMixin);
Vue.mixin(enumsMixin);

if (process.env.NODE_ENV === 'production') {
	//TODO remove this line once server env variable set in window via server
	window.route = {
		publicGateWay: process.env.VUE_APP_PUBLIC_GATEWAY,
		identityProvider: process.env.VUE_APP_PUBLIC_GATEWAY,
		pimCoreService: process.env.VUE_APP_API_BASE,
	};
	window.optionalSubModules = process.env.VUE_APP_OPTIONAL_SUB_MODULES;
	window.__artifactVersion = process.env.VUE_APP_ARTIFACT_VERSION;

	if (window['authRequired']) {
		Vue.use(VueKeycloakJs, {
			init: {
				onLoad: 'login-required',
				checkLoginIframe: false,
			},
			config: {
				url: `${window.route['identityProvider']}/api/v1/identity-provider/auth`,
				clientId: 'frontend',
				realm: window?.__defaultTenantName ? window.__defaultTenantName : 'cpq',
			},
			onReady: (keycloak) => {
				if (keycloak && keycloak['authenticated']) {
					initApplication(true, keycloak['tokenParsed']);
					if (keycloak['tokenParsed']['sub']) {
						updateUserData(keycloak);
					}
				}
			},
			onInitError: (error) => {
				console.error('Keycloak error: ', error);
			},
		});
	} else {
		initApplication(false, null);
	}
} else {
	if (process.env.VUE_APP_TEST_AUTH_ENABLED === 'true') {
		// TEST AUTH
		window.testAuth = process.env.VUE_APP_TEST_AUTH_ON_BACKEND === 'true';
		Vue.use(VueKeycloakJs, {
			init: {
				onLoad: 'login-required',
				checkLoginIframe: false,
			},
			config: {
				url: `${process.env.VUE_APP_TEST_AUTH_URL}`,
				clientId: `${process.env.VUE_APP_TEST_AUTH_CLIENT}`,
				realm: `${process.env.VUE_APP_TEST_AUTH_REALM}`,
			},
			onReady: (keycloak) => {
				if (keycloak && keycloak['authenticated']) {
					initApplication(true, keycloak['tokenParsed']);
				}
			},
			onInitError: (error) => {
				console.error('Keycloak error: ', error);
			},
		});
	} else {
		initApplication(false, null);
	}
}

function initApplication(defineAbilities, tokenData, userData) {
	if (tokenData !== null && tokenData !== undefined) {
		let user = {
			roles:
				tokenData['realm_access'] && tokenData['realm_access']['roles']
					? tokenData['realm_access']['roles']
					: [],
			name: userData ? userData['username'] : tokenData['name'],
			firstName: userData ? userData['firstName'] : tokenData['given_name'],
			lastName: userData ? userData['lastName'] : tokenData['family_name'],
			login: tokenData['preferred_username'],
			email: tokenData['email'],
			authDemoMode: false, // On this prop depends role selection control
			id: tokenData['sub'],
		};
		store.dispatch('applicationState/setUser', user).then((_) => {
			startApplication();
		});
	} else {
		store
			.dispatch('applicationState/setUser', {
				authDemoMode: true,
				roles: ['ROLE_PIM-ADMIN'],
			})
			.then((_) => {
				startApplication();
			});
	}
}

function updateUserData(keycloak) {
	axios
		.get(
			`${window.route['publicGateWay']}/api/v1/user-management/scim/users/${keycloak['tokenParsed']['sub']}`,
			{
				headers: {
					Authorization: `Bearer ${keycloak.token}`,
				},
			}
		)
		.then((response) => {
			let userData = response.data;
			let userDataUpdate = {
				name: userData['username'],
				firstName: userData['firstName'],
				lastName: userData['lastName'],
			};
			store.dispatch('applicationState/updateUser', userDataUpdate).then((_) => {});
		})
		.catch((error) => {
			console.error('Cannot fetch additional user data: ', error);
		});
}

function startApplication() {
	initSubModules().then((_) => {
		initStore().then((_) => {
			let startTime = Date.now();
			let app = new Vue({
				store,
				router,
				vuetify,
				i18n,
				apolloProvider: createProvider(),
				render: (h) => h(App),
			});

			window.$app = app;

			app.$mount('#app');
			EventBus.$emit('update-routes');
		});
	});
}

function initSubModules() {
	return new Promise((resolve, reject) => {
		//TODO revisit
		let optionalSubModules = process.env.VUE_APP_OPTIONAL_SUB_MODULES;

		if (optionalSubModules) {
			let subModulesParsed = split(optionalSubModules, ',');
			store.dispatch('applicationState/setOptionalSubModules', subModulesParsed).then((_) => {
				let promises = [];
				if (subModulesParsed.find((el) => el === SUB_MODULES.marketing)) {
					router.addRoutes(marketingCatalogRoutes);
					promises.push(
						store.dispatch('applicationState/addOptionalSubModulesRoutes', marketingCatalogRoutes)
					);
				}

				if (subModulesParsed.find((el) => el === SUB_MODULES.billing)) {
					router.addRoutes(billingCatalogRoutes);
					promises.push(
						store.dispatch('applicationState/addOptionalSubModulesRoutes', billingCatalogRoutes)
					);
				}

				Promise.all(promises).then((_) => {
					resolve();
				});
			});
		} else {
			resolve();
		}
	});
}

function initStore() {
	return new Promise((resolve, reject) => {
		store
			.dispatch('versioning/refreshVersioning')
			.then((_) => {
				Promise.all([store.dispatch('applicationState/refreshPermissions')]).then((_) => {
					let defaultTz = store.getters['config/getDefaultConfigurationByName']('defaultTimezone');

					if (defaultTz && defaultTz.value) {
						moment.tz.setDefault(defaultTz.value);
					}

					store.dispatch('applicationState/resetInitializationError').then((_) => {
						resolve('Vuex store initialized, run application');
					});
				});
			})
			.catch((error) => {
				store.dispatch('applicationState/setInitializationError', error).then((_) => {});
				EventBus.$emit('global-error', error);
				resolve(error);
			});
	});
}
