const state = {
	loading: false,
	loadingPrice: false,
};

const getters = {
	hasLoading: (state) => state.loading,
	hasLoadingPrice: (state) => state.loadingPrice,
};

const actions = {
	addLoading({ commit }) {
		commit('addLoading');
	},
	deleteLoading({ commit }) {
		commit('deleteLoading');
	},
	addLoadingPrice({ commit }) {
		commit('addLoadingPrice');
	},
	deleteLoadingPrice({ commit }) {
		commit('deleteLoadingPrice');
	},
};

const mutations = {
	addLoading(state) {
		state.loading = true;
	},
	deleteLoading(state) {
		state.loading = false;
	},
	addLoadingPrice(state) {
		state.loadingPrice = true;
	},
	deleteLoadingPrice(state) {
		state.loadingPrice = false;
	},
};

export default {
	namespaced: true,
	state,
	getters,
	actions,
	mutations,
};
