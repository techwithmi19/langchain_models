import store from '../../store/store';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import { i18n } from '@/plugins/vuetify';

export default {
	methods: {
		checkAccess(subject, action) {
			if (window.__ability__ !== null && window.__ability__ !== undefined) {
				let can = window.__ability__.can(action, subject);
				if (can !== null && can !== undefined) {
					return can;
				} else {
					return false;
				}
			} else {
				return true;
			}
		},

		basicFilteredViewTabs(tabs) {
			let isAdvancedMode = store.getters['config/getAdvancedMode'];
			let isDebugMode = store.getters['config/getDebugMode'];
			let isBetaMode = store.getters['config/getBetaFunctionality'];
			return tabs.filter((el) => {
				let subj = el.value ? this.$router.currentRoute.name + '-' + el.value : el.routeName;
				if (!this.checkAccess(subj, 'show')) {
					return false;
				}

				if (el['advanced'] && !(isAdvancedMode || isDebugMode)) {
					return false;
				}

				if (el['beta'] && !isBetaMode) {
					return false;
				}

				if (el['subModule']) {
					if (!store.getters['applicationState/getSubModule'](el['subModule'])) {
						return false;
					}
				}

				return true;
			});
		},

		getTabsConfiguration(configurationName) {
			let config = ConfigurationFactory.get(configurationName, 'ui');
			if (config) {
				return this.basicFilteredViewTabs(config).map((el) => {
					let text = el.localizationKey ? i18n.t(`${el.localizationKey}`) : el.text;
					return {
						...el,
						text: text,
					};
				});
			} else {
				console.error('No tabs config with name: ', configurationName);
				return null;
			}
		},
	},
};
