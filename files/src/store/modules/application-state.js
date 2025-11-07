import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { permissionTypesMap } from './security-map.js';
import { EventBus } from '@/plugins/event-bus';

const state = {
	initializationError: null,
	user: {
		role: null,
	},
	permissions: [],
	permissionTypes: [],
	guideOriginalRoute: null,
	globalTabs: {},
	globalSubTabs: [],
	textMaxLength: 20,
	notifications: [],
	tableConfigs: {},
	contentHubToken: null,
	subModules: [],
	subModulesRoutes: [],
	features: [],
	// Global form configuration
	formGlobalInputsStyleConfig: {
		outlined: false,
		filled: true,
		rounded: true,
		dense: true,
		backgroundColor: null,
		dialogHeaderColor: null,
	},
	draftsEnabled: true,
	longAPICallTimeout: 120,
	defaultAPICallTimeout: 8,
};

const getters = {
	getLongAPICallTimeout: (_) => {
		return process.env.NODE_ENV === 'production'
			? window.__longAPICallTimeout
			: process.env.VUE_APP_LONG_API_CALL_TIMEOUT;
	},

	getDefaultAPICallTimeout: (_) => {
		return process.env.NODE_ENV === 'production'
			? window.__defaultAPICallTimeout
			: process.env.VUE_APP_DEFAULT_API_CALL_TIMEOUT;
	},

	getDraftsEnabled: (state) => {
		return state.draftsEnabled;
	},
	getFormGlobalInputsStyleConfig: (state) => {
		return state.formGlobalInputsStyleConfig;
	},
	getContentHubToken: (state) => {
		return state.contentHubToken;
	},
	getFeatures: (state) => {
		return state.features;
	},
	getFeatureState: (state) => (name) => {
		let featureState = state.features.find((el) => el.name === name);
		return featureState ? featureState.isEnabled : false;
	},
	getSubModule: (state) => (name) => {
		//	if (name === 'billing') return false;
		return !!state.subModules.find((el) => el === name);
	},
	getSubModules: (state) => {
		return state.subModules;
	},
	getSubModulesRoutes: (state) => {
		return state.subModulesRoutes;
	},
	getTableConfigs: (state) => {
		return state.tableConfigs;
	},
	getTableConfig: (state) => (tableConfigName, fieldName) => {
		return state.tableConfigs?.[tableConfigName].find((el) => el.value === fieldName);
	},
	getNotifications: (state) => {
		return state.notifications;
	},
	getTextMaxLength: (state) => {
		return state.textMaxLength;
	},
	getInitializationError: (state) => {
		return state.initializationError;
	},
	getPermissionType: (state) => (type) => {
		let permissionType = state.permissionTypes.find((pt) => pt.subject === type);
		if (permissionType && permissionType.subjectGroup) {
			return permissionType.subjectGroup;
		}
		return type;
	},
	getUser: (state) => {
		return state.user;
	},
	getPermissions: (state) => {
		return state.permissions;
	},
	getPermissionsForRole: (state) => (role) => {
		let perm = state.permissions.filter((el) => el.role === role);
		// rollout permission types to granular permissions
		let x = perm.map((val) => {
			let subj = state.permissionTypes.filter((el) => {
				return el.subjectGroup === val.subject;
			});
			if (subj.length === 0) return;
			let res = [];
			subj.forEach((el) => {
				res.push({
					type: val.type,
					action: val.action,
					subject: el.subject,
					role: val.role,
					inverted: val.inverted,
				});
			});
			return res;
		});
		let y = x.flat().filter((el) => {
			return !!el;
		});
		return perm.concat(y);
	},
	getGuideOriginalRoute: (state) => {
		return state.guideOriginalRoute;
	},
	getGlobalTabs: (state) => {
		return state.globalTabs;
	},
	getGlobalSubTabs: (state) => {
		return state.globalSubTabs;
	},
};

const actions = {
	setContentHubToken({ commit }, payload) {
		commit('updateContentHubToken', payload);
	},
	removeContentHubToken({ commit }) {
		commit('removeContentHubToken');
	},
	setOptionalSubModules({ commit }, payload) {
		if (payload) {
			commit('setSubModules', payload);
		}
	},
	refreshFeatures({ commit }) {
		RepositoryFactory.get('repoFeatureConfiguration')
			.getAll()
			.then((response) => {
				commit('setFeatures', response.data);
			});
	},
	addOptionalSubModulesRoutes({ commit }, payload) {
		commit('addSubModulesRoutes', payload);
	},
	initTableConfigs({ commit }) {
		commit('initTableConfigs');
	},
	updateTableConfigs({ commit }, payload) {
		commit('updateTableConfigs', payload);
	},
	cleanupTableConfigs({ commit }) {
		commit('cleanupTableConfigs');
	},
	addNotification({ commit }, value) {
		commit('addNotification', value);
	},
	cleanupNotifications({ commit }) {
		commit('cleanupNotifications');
	},
	removeNotification({ commit }, value) {
		commit('removeNotification', value);
	},
	addGlobalTab({ commit }, value) {
		commit('addGlobalTab', value);
	},
	removeGlobalTab({ commit }, value) {
		commit('removeGlobalTab', value);
	},
	addGlobalSubTab({ commit, state }, value) {
		return new Promise((resolve, reject) => {
			if (state.globalSubTabs.length < 5) {
				commit('addGlobalSubTab', value);
				resolve();
			} else {
				reject('Max 5 drafts can be open at the same time');
			}
		});
	},
	removeGlobalSubTab({ commit }, value) {
		commit('removeGlobalSubTab', value);
	},
	setInitializationError({ commit }, value) {
		commit('setInitializationError', value);
	},
	resetInitializationError({ commit }) {
		commit('setInitializationError', null);
	},
	setUser({ commit }, value) {
		commit('setUser', value);
	},
	updateUser({ commit }, value) {
		commit('updateUser', value);
	},
	async refreshPermissions({ commit }) {
		let promise = RepositoryFactory.get('repoConfigurationPermissions').getAll();

		await promise.then((response) => {
			// Demo Mode
			let adminDemo = response.data.find(
				(el) =>
					el.role === 'admin' && el.action === 'manage' && el.subject === 'all' && !el.inverted
			);
			let result = response.data.filter((el) => !el.deletedTimestamp);
			if (!adminDemo) {
				result.push({
					id: '0',
					role: 'admin',
					action: 'manage',
					subject: 'all',
					inverted: false,
				});
			}
			commit('setPermissions', result);
		});
	},
	async refreshPermissionTypes({ commit }) {
		let response = await RepositoryFactory.get('repoConfigurationPermissionTypes').getAll();
		let result = response.data;
		if (result && result.length) {
			result = result.filter((el) => !el.deletedTimestamp);
		} else {
			result = Object.entries(permissionTypesMap).map(([subject, subjectGroup]) => ({
				type: 'ConfigurationPermissionTypes',
				subject: subject,
				subjectGroup: subjectGroup,
			}));
		}

		commit('setPermissionTypes', result);
	},
	setGuideOriginalRoute({ commit }, value) {
		commit('setGuideOriginalRoute', value);
	},
	setTextMaxLength({ commit }, value) {
		commit('setTextMaxLength', value);
	},
};

const mutations = {
	updateContentHubToken(state, payload) {
		state.contentHubToken = payload;
	},
	removeContentHubToken(state) {
		state.contentHubToken = null;
	},
	setSubModules(state, payload) {
		state.subModules = payload;
	},
	setFeatures(state, payload) {
		state.features = payload;
	},
	addSubModulesRoutes(state, payload) {
		state.subModulesRoutes.push(...payload);
	},
	initTableConfigs(state) {
		let tableConfigs = JSON.parse(localStorage.getItem('tableConfigs'));
		if (tableConfigs) {
			state.tableConfigs = tableConfigs;
			localStorage.setItem('tableConfigs', JSON.stringify(tableConfigs));
		}
	},
	updateTableConfigs(state, payload) {
		if (payload.tableConfigName && payload.headers) {
			let tableConfigs = JSON.parse(localStorage.getItem('tableConfigs'));
			if (tableConfigs) {
				tableConfigs[payload.tableConfigName] = payload.headers;
			} else {
				tableConfigs = {};
				tableConfigs[payload.tableConfigName] = payload.headers;
			}
			state.tableConfigs = tableConfigs;
			localStorage.setItem('tableConfigs', JSON.stringify(tableConfigs));
		}
	},
	cleanupTableConfigs(state) {
		state.tableConfigs = {};
		localStorage.removeItem('tableConfigs');
	},
	addNotification(state, payload) {
		if (state.notifications.length >= 5) {
			state.notifications.shift();
		}

		state.notifications.push(payload);
	},
	cleanupNotifications(state) {
		state.notifications = [];
	},
	removeNotification(state, index) {
		state.notifications.splice(index, 1);
	},
	addGlobalTab(state, payload) {
		let key = `${payload['entity']['id']}:${payload['entity']['changeRequestId']}`;
		state.globalTabs[key] = payload;
	},
	removeGlobalTab(state, payload) {
		let key = `${payload['entity']['id']}:${payload['entity']['changeRequestId']}`;
		delete state.globalTabs[key];
	},
	addGlobalSubTab(state, payload) {
		state.globalSubTabs.push(payload);
	},
	removeGlobalSubTab(state, payload) {
		let idx = state.globalSubTabs.findIndex((el) => el.componentKey === payload);
		state.globalSubTabs.splice(idx, 1);
	},
	setInitializationError(state, payload) {
		state.initializationError = payload;
	},
	setUser(state, payload) {
		state.user = payload;
		EventBus.$emit('set-user', payload);
	},
	updateUser(state, payload) {
		state.user = {
			...state.user,
			...payload,
		};
		EventBus.$emit('update-user', payload);
	},
	setPermissions(state, payload) {
		state.permissions = payload;
	},
	setPermissionTypes(state, payload) {
		state.permissionTypes = payload;
	},
	setGuideOriginalRoute(state, payload) {
		state.guideOriginalRoute = payload;
	},
	setTextMaxLength(state, payload) {
		state.textMaxLength = payload;
	},
};

export default {
	namespaced: true,
	state,
	getters,
	actions,
	mutations,
};
