const state = {
	brpsId: null,
	brpsStatus: null,
	brpsTargetId: null,
	dictionaries: {
		invoiceTypes: [],
		chargeToInvoice: [],
		chargeShortfallTo: [],
		chargeShortfallSchedule: [],
	},
};

const getters = {
	getBrpsId: (state) => {
		return state.brpsId;
	},
	getBrpsStatus: (state) => {
		return state.brpsStatus;
	},
	getBrpsTargetId: (state) => {
		return state.brpsTargetId;
	},
	getDictionaries: (state) => {
		return state.dictionaries;
	},
	getDictionary: (state) => (dictionary) => {
		return state.dictionaries[dictionary];
	},
};

const actions = {
	setBrpsId({ commit }, id) {
		commit('setBrpsId', id);
	},
	setBrpsStatus({ commit }, status) {
		commit('setBrpsStatus', status);
	},
	setBrpsTargetId({ commit }, id) {
		commit('setBrpsTargetId', id);
	},
	setDictionariesValues({ commit }, data) {
		commit('setDictionariesValues', data);
	},
	removeBrpsData({ commit }) {
		commit('removeBrpsData');
	},
	removeBrpsStatus({ commit }) {
		commit('removeBrpsStatus');
	},
};

const mutations = {
	setBrpsId(state, id) {
		state.brpsId = id;
	},
	setBrpsStatus(state, status) {
		state.brpsStatus = status;
	},
	setBrpsTargetId(state, id) {
		state.brpsTargetId = id;
	},
	setDictionariesValues(state, data) {
		state.dictionaries = data;
	},
	removeBrpsStatus(state) {
		state.brpsStatus = null;
	},
	removeBrpsData(state) {
		state.brpsId = null;
	},
};

export default {
	namespaced: true,
	state,
	getters,
	actions,
	mutations,
};
