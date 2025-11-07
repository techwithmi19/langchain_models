const state = {
	contentHubFolders: null,
};

const getters = {
	getContentHubFolders: (state) => {
		return state.contentHubFolders;
	},
};

const actions = {
	setContentHubFolders({ commit }, payload) {
		commit('setContentHubFolders', payload);
	},
};

const mutations = {
	setContentHubFolders(state, payload) {
		state.contentHubFolders = payload;
	},
};

export default {
	namespaced: true,
	state,
	getters,
	actions,
	mutations,
};
