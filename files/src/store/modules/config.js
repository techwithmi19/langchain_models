import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import xStore from '@/store/store';
import store from '@/store/store';
import { isEmpty } from 'lodash';
import moment from 'moment-timezone';
import logger from '@/utils/logger';
import { dynamicImport } from '@/remoteModules';
import router from '@/router/router';
import Vue from 'vue';
import { WIZARD_API } from '@/plugins/axios';

const state = {
	localization: {
		language1: {
			name: 'EN',
		},
		language2: {
			name: 'DE',
			enabled: true,
		},
		language3: {
			name: 'FR',
			enabled: true,
		},
	},
	gitLabConfigurationKeys: [
		{
			value: 'gitLabHost',
			text: 'Host',
			configurationType: 'GitLab Publish',
			type: 'text',
			isNullable: false,
		},
		{
			value: 'gitLabProjectId',
			text: 'Project Id',
			configurationType: 'GitLab Publish',
			type: 'text',
			isNullable: false,
		},
		{
			value: 'gitLabCatalogPath',
			text: 'Runtime Catalog Path',
			configurationType: 'GitLab Publish',
			type: 'text',
			isNullable: true,
		},
		{
			value: 'gitLabBillingPath',
			text: 'Billing Catalog Path',
			configurationType: 'GitLab Publish',
			type: 'text',
			isNullable: true,
		},
		{
			value: 'gitLabProductionTestPath',
			text: 'Production Test Path',
			configurationType: 'GitLab Publish',
			type: 'text',
			isNullable: true,
		},
	],
	defaultConfiguration: [
		{
			name: 'hideChangeRequestsFromSelection',
			value: [],
		},
		{
			name: 'hideEmbeddedHelp',
			value: 'Enabled',
		},
	],
	localeConfiguration: {},
	localStorageConfiguration: {},
	configuration: [],
	environment: [],
	systemInfo: {},
};

const getters = {
	getHelpEnabled: (state) => {
		let result = state.defaultConfiguration.find((el) => el.name === 'hideEmbeddedHelp');
		if (result && result.value === 'Enabled') {
			return false;
		} else {
			return true;
		}
	},

	getIsprod: (state) => {
		if (isEmpty(state.systemInfo)) {
			return false;
		}
		return state.systemInfo?.prodIndicatorEnabled !== 'false';
	},

	getUTCOffset: (state) => {
		let defaultTz = state.defaultConfiguration.find((el) => el.name === 'defaultTimezone');
		if (defaultTz) {
			return -moment.tz(defaultTz.value).utcOffset();
		} else {
			const timezone = new Date().getTimezoneOffset();
			return timezone;
		}
	},

	getDefaultConfiguration: (state) => {
		return state.defaultConfiguration;
	},
	getLocalStorageConfigurationByName: (state) => (name) => {
		return state.localStorageConfiguration[name];
	},
	getDefaultConfigurationByName: (state) => (name) => {
		let result = state.defaultConfiguration.find((el) => el.name === name);
		return result ? result : null;
	},
	getDefaultConfigurationValueByName: (state) => (name) => {
		let result = state.defaultConfiguration.find((el) => el.name === name);
		if (result !== undefined && result !== null) {
			return result.value;
		} else {
			return null;
		}
	},
	getSlowNetworkUI: (state) => {
		let result = state.defaultConfiguration.find((el) => el.name === 'slowNetworkUI');
		if (result && result.value === 'Enabled') {
			return true;
		} else {
			return false;
		}
	},
	getDebugMode: (state) => {
		let result = state.defaultConfiguration.find((el) => el.name === 'debugMode');
		if (result && result.value === 'Enabled') {
			return true;
		} else {
			return false;
		}
	},
	getUiDebugMode: (state) => {
		let result = state.localStorageConfiguration['uiDebugMode'];
		if (result && result === 'Enabled') {
			return true;
		} else {
			return false;
		}
	},
	getAdvancedMode: (state) => {
		let result = state.localStorageConfiguration['advancedMode'];
		if (result && result === 'Enabled') {
			return true;
		} else {
			return false;
		}
	},
	getBetaFunctionality: (state) => {
		let result = state.defaultConfiguration.find((el) => el.name === 'betaFunctionality');
		if (result && result.value === 'Enabled') {
			return true;
		} else {
			return false;
		}
	},
	getDefaultPricing: (state) => {
		let result = state.defaultConfiguration.find((el) => el.name === 'defaultPricing');
		if (result && result.value) {
			return result.value;
		} else {
			return 'pricePlans';
		}
	},
	getLocalizationState: (state) => {
		return state.localeConfiguration.isoCode1 || state.localeConfiguration.isoCode2;
	},
	getConfiguration: (state) => (name) => {
		return state.configuration.find((el) => el.name === name)
			? state.configuration.find((el) => el.name === name)['value']
			: null;
	},
	getConfigurationValueByName: (state) => (name) => {
		let result = state.configuration.find((el) => el.name === name);
		if (result !== undefined && result !== null) {
			return result.value;
		} else {
			return null;
		}
	},
	getEnvironmentConfiguration: (state) => {
		return state.environment;
	},
	getLoaderConfiguration: (state) => {
		return state.configuration.filter((el) => el.type === 'loader-configuration');
	},
	getConfigurationByType: (state) => (type) => {
		return state.configuration.filter((el) => el.type === type);
	},

	getEntireConfiguration: (state) => {
		return state.configuration;
	},
	getLocaleConfiguration: (state) => {
		return state.localeConfiguration;
	},
	getLocaleConfigurationArray: (state) => {
		let temp = [];
		if (state.localeConfiguration.isoCode) {
			temp.push(state.localeConfiguration.isoCode);
		}
		if (state.localeConfiguration.isoCode1) {
			temp.push(state.localeConfiguration.isoCode1);
		}
		if (state.localeConfiguration.isoCode2) {
			temp.push(state.localeConfiguration.isoCode2);
		}
		return temp;
	},
	getPrimaryLocale: (state) => {
		if (state.localeConfiguration.isoCode) {
			return state.localeConfiguration.isoCode;
		} else {
			console.error('Primary locale is not set');
			return null;
		}
	},
	getDefaultLangStandard: (state) => {
		let result = state.defaultConfiguration.find((el) => el.name === 'defaultLanguageStandard');
		if (result?.value) {
			return result.value;
		} else {
			console.error('Default language standard is not set');
			return 'ISO_639-3';
		}
	},
	getDefaultLangCode: (state) => {
		let result = state.defaultConfiguration.find((el) => el.name === 'defaultLanguageStandard');
		switch (result?.value) {
			case 'ISO_639-1':
				return '1';
			case 'ISO_639-3':
				return '3';
			default:
				return '3';
		}
	},
	getSystemInfo: (state) => {
		return state.systemInfo;
	},
};

const actions = {
	updateLocalStorageConfiguration({ commit }, payload) {
		commit('updateLocalStorageConfiguration', payload);
	},
	loadLocalStorageConfiguration({ commit }) {
		const currUser = xStore.getters['applicationState/getUser'];
		let res = localStorage.getItem(`${currUser?.id}_config/localStorageConfiguration`);
		if (res) {
			commit('loadLocalStorageConfiguration', JSON.parse(res));
		}
	},
	async loadDefaultConfiguration({ commit }) {
		await RepositoryFactory.get('repoDefaultConfiguration')
			.getAll()
			.then((response) => {
				commit('setDefaultConfiguration', response.data);
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	},
	async setSystemInfo({ commit }, payload) {
		commit('setSystemInfo', payload);
		commit('setDefaultTimezone', payload?.timeZone);
	},
	async loadLocaleConfiguration({ commit }) {
		await RepositoryFactory.get('repoLocaleConfiguration')
			.getAll()
			.then((response) => {
				commit('setLocaleConfiguration', response.data[0]);
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	},
	async loadConfiguration({ commit }) {
		await RepositoryFactory.get('repoConfiguration')
			.getAll()
			.then((response) => {
				commit('setConfiguration', response.data);
				if (!window.__remotes__) {
					window.__remotes__ = {};
				}

				let configurationRemotes = response.data?.filter((el) => el.type === 'remote');

				for (let remoteConf of configurationRemotes) {
					window.__remotes__[remoteConf.name] = remoteConf.value?.['remote'];
				}

				if (Object?.keys(window?.__remotes__).length > 0) {
					for (let remoteConf of configurationRemotes) {
						dynamicImport(`${remoteConf.name}/register`).then((remote) => {
							remote?.register({
								store: store,
								router: router,
								remoteUrl: remoteConf?.['value']?.['host'] ? remoteConf['value']['host'] : null,
							});
						});
					}
				}
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	},
	uploadConfiguration({ commit, state, dispatch }, payload) {
		return new Promise((resolve, reject) => {
			if (state.configuration.find((el) => el.name === payload.name)) {
				RepositoryFactory.get('repoConfiguration')
					.update(payload.name, payload)
					.then((_) => {
						dispatch('loadConfiguration').then((_) => {
							resolve();
						});
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
						reject(error);
					});
			} else {
				RepositoryFactory.get('repoConfiguration')
					.create(payload)
					.then((_) => {
						dispatch('loadConfiguration').then((_) => {
							resolve();
						});
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
						reject(error);
					});
			}
		});
	},
	createConfiguration({ commit, state, dispatch }, payload) {
		return new Promise((resolve, reject) => {
			RepositoryFactory.get('repoConfiguration')
				.create(payload)
				.then((_) => {
					dispatch('loadConfiguration').then((_) => {
						resolve();
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
					reject(error);
				});
		});
	},
	removeConfiguration({ commit, state, dispatch }, payload) {
		RepositoryFactory.get('repoConfiguration')
			.update(payload.name, payload)
			.then((_) => {
				dispatch('loadConfiguration');
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	},
	async loadEnvironmentConfiguration({ commit }) {
		await RepositoryFactory.get('repoConfigurationEnvironment')
			.getAll()
			.then((response) => {
				commit('setEnvironmentConfiguration', response.data);
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	},
	uploadEnvironmentConfiguration({ commit, state, dispatch }, payload) {
		if (state.environment.some((config) => config.name === payload.name)) {
			return new Promise((resolve, reject) => {
				RepositoryFactory.get('repoConfigurationEnvironment')
					.update(payload.name, payload)
					.then((_) => {
						dispatch('loadEnvironmentConfiguration').then((_) => {
							resolve();
						});
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
						reject(error);
					});
			});
		} else {
			return new Promise((resolve, reject) => {
				RepositoryFactory.get('repoConfigurationEnvironment')
					.create(payload)
					.then((_) => {
						dispatch('loadEnvironmentConfiguration').then((_) => {
							resolve();
						});
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
						reject(error);
					});
			});
		}
	},
	createEnvironmentConfiguration({ commit, state, dispatch }, payload) {
		return new Promise((resolve, reject) => {
			RepositoryFactory.get('repoConfigurationEnvironment')
				.create(payload)
				.then((_) => {
					dispatch('loadEnvironmentConfiguration').then((_) => {
						resolve();
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
					reject(error);
				});
		});
	},
};

const mutations = {
	setDefaultConfiguration(state, payload) {
		state.defaultConfiguration = payload;
		EventBus.$emit('update-default-configuration', payload);
	},
	setDefaultTimezone(state, payload) {
		const timezoneConfig = { name: 'defaultTimezone', value: payload };
		state.defaultConfiguration.push(timezoneConfig);

		EventBus.$emit('update-default-configuration', state.defaultConfiguration);
	},
	setLocaleConfiguration(state, payload) {
		state.localeConfiguration = payload;
	},
	setConfiguration(state, payload) {
		state.configuration = payload;
	},
	setEnvironmentConfiguration(state, payload) {
		state.environment = payload;
	},
	updateLocalStorageConfiguration: (state, payload) => {
		const currUser = xStore.getters['applicationState/getUser'];
		state.localStorageConfiguration[payload.name] = payload.value;
		localStorage.setItem(
			`${currUser?.id}_config/localStorageConfiguration`,
			JSON.stringify(state.localStorageConfiguration)
		);

		window.__uiDebugMode = !!(state.localStorageConfiguration?.['uiDebugMode'] === 'Enabled');
	},
	loadLocalStorageConfiguration: (state, payload) => {
		state.localStorageConfiguration = payload;

		window.__uiDebugMode = !!(state.localStorageConfiguration?.['uiDebugMode'] === 'Enabled');
	},
	setSystemInfo(state, payload) {
		state.systemInfo = payload;
	},
};

export default {
	namespaced: true,
	state,
	getters,
	actions,
	mutations,
};
