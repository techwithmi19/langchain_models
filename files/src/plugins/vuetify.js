import Vue from 'vue';
import Vuetify from 'vuetify/lib/framework';
import '@mdi/font/css/materialdesignicons.css';
import light from './nc-styleguide-light';
import { loadTranslationFiles } from '@/i18n/i18n';
import VueI18n from 'vue-i18n';
import startCase from 'lodash-es/startCase';

Vue.use(Vuetify);
Vue.use(VueI18n);

let messages = loadTranslationFiles();

export const i18n = new VueI18n({
	locale: 'en',
	fallbackLocale: 'en',
	formatFallbackMessages: false,
	messages,
	missing: (locale, path) => {
		let pathArray = path.split('.');
		let lastItem = pathArray[pathArray.length - 1];
		if (path.includes('app.dynamic.types')) {
			return startCase(lastItem);
		}
		return lastItem;
	},
	silentTranslationWarn: true,
	silentFallbackWarn: true,
});

export default new Vuetify({
	icons: {
		iconfont: 'mdi',
	},
	theme: {
		dark: false,
		themes: {
			light,
		},
	},
	lang: {
		t: (key, ...params) => i18n.t(key, params),
	},
});
