import Vue from 'vue';
import Vuex from 'vuex';
import versioning from './modules/versioning';
import catalog from './modules/catalog';
import config from './modules/config';
import dictionary from './modules/dictionary';
import history from './modules/history';
import marketing from './modules/marketing';
import applicationState from './modules/application-state';
import cache from './modules/cache';
import advancedFilters from './modules/advances-filters';
import quoteTesting from './modules/quote-testing';
import changeRequest from './modules/change-request';
import permission from '@/store/modules/permission';
import promotion from '@/store/modules/promotion';
import loadingState from './modules/loading-state';
import pricing from './modules/pricing';
import mpg from './modules/mpg';
import brps from './modules/brps';
import pricePlans from './modules/price-plans';
import partnerLevel from './modules/partner-level';
import wizardState from '@/store/modules/wizard-state';
import offerings from './modules/offerings';

Vue.use(Vuex);

const debug = process.env.NODE_ENV !== 'production';

const store = new Vuex.Store({
	modules: {
		versioning,
		catalog,
		config,
		dictionary,
		history,
		applicationState,
		marketing,
		cache,
		advancedFilters,
		quoteTesting,
		changeRequest,
		permission,
		promotion,
		loadingState,
		pricing,
		pricePlans,
		partnerLevel,
		mpg,
		brps,
		wizardState,
		offerings,
	},
	strict: debug,
	// plugins: debug ? [createLogger()] : [],
});

export default store;
