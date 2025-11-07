import { en } from 'vuetify/es5/locale';
import validationMessagesEn from 'vee-validate/dist/locale/en';
import merge from 'lodash-es/merge';

let vuetifyMessages = {
	en: {
		$vuetify: {
			...en,
			noDataText: 'No data available. Use filters for advanced search',
		},
		validations: {
			messages: validationMessagesEn.messages,
		},
	},
};

export function loadTranslationFiles() {
	// const locales = require.context('./locales', true, /[A-Za-z0-9-_,\s]+\.json$/i);
	const locales = require.context('./locales', true, /en\.json$/i);
	const loadedMessages = {};

	for (const key of locales.keys()) {
		const matched = key.match(/([A-Za-z0-9-_]+)\./i);
		if (matched && matched.length > 1) {
			const locale = matched[1];
			loadedMessages[locale] = locales(key);
		}
	}

	return merge(vuetifyMessages, loadedMessages);
}
