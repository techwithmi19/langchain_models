const state = {};
const getters = {
	getQuote: (state) => (id) => {
		return state[id];
	},
};
const actions = {
	createQuote({ commit }, payload) {
		commit('createQuote', payload);
	},
	updateQuote({ commit }, payload) {
		commit('updateQuote', payload);
	},
};
const mutations = {
	createQuote(state, payload) {
		state[payload.id] = payload;
	},
	updateQuote(state, payload) {
		state[payload.id] = payload;
	},
};

export default {
	namespaced: true,
	state,
	getters,
	actions,
	mutations,
};
