const state = {
	mpgId: null,
	mpgStatus: null,
	mpgBillingAcctNumber: null,
	dictionaries: {
		excessCarryOverTo: [],
		feeBasedOn: [],
		chargeToInvoice: [],
		chargeShortfallTo: [],
		chargeShortfallSchedule: [],
	},
};

const getters = {
	getMPGId: (state) => {
		return state.mpgId;
	},
	getMPGStatus: (state) => {
		return state.mpgStatus;
	},
	getDictionaries: (state) => {
		return state.dictionaries;
	},
	getDictionary: (state) => (dictionary) => {
		return state.dictionaries[dictionary];
	},
	getMPGBillingAcctNumber: (state) => {
		return state.mpgBillingAcctNumber;
	},
};

const actions = {
	setMPGId({ commit }, id) {
		commit('setMPGId', id);
	},
	setMPGStatus({ commit }, status) {
		commit('setMPGStatus', status);
	},
	setMPGBillingAcctNumber({ commit }, account) {
		commit('setMPGBillingAcctNumber', account);
	},
	setDictionariesValues({ commit }, data) {
		commit('setDictionariesValues', data);
	},
	removeMPGData({ commit }) {
		commit('removeMPGData');
	},
};

const mutations = {
	setMPGId(state, id) {
		state.mpgId = id;
	},
	setMPGStatus(state, status) {
		state.mpgStatus = status;
	},
	setMPGBillingAcctNumber(state, status) {
		state.mpgBillingAcctNumber = status;
	},
	removeMPGData(state) {
		state.mpgId = null;
	},
	setDictionariesValues(state, data) {
		state.dictionaries = data;
	},
};

export default {
	namespaced: true,
	state,
	getters,
	actions,
	mutations,
};
