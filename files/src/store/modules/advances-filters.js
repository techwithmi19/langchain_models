const state = {
	filters: {},
};

const getters = {
	getFilters: (state) => {
		return state.filters;
	},
	getFilter: (state) => (id) => {
		return state.filters?.[id];
	},
};

const actions = {
	addFilter({ commit }, payload) {
		commit('addFilter', payload);
	},
	removeFilter({ commit }, payload) {
		commit('removeFilter', payload);
	},
};

const mutations = {
	addFilter(state, payload) {
		state.filters[payload.id] = payload.filters;
	},
	removeFilter(state, payload) {
		delete state.filters[payload];
	},
};

export default {
	namespaced: true,
	state,
	getters,
	actions,
	mutations,
};
