const state = {
	lastVisited: [],
};

const getters = {
	getLastVisited: (state) => {
		return state.lastVisited;
	},
};

const actions = {
	loadLastVisited({ commit }) {
		let lastVisited = localStorage.getItem('lastVisited')
			? JSON.parse(localStorage.getItem('lastVisited'))
			: [];
		commit('loadLastVisited', lastVisited);
	},
	recordLastVisited({ commit }, payload) {
		if (payload.subTitle === 'guide') {
			return;
		} //skip guide logging
		let lastVisited = localStorage.getItem('lastVisited')
			? JSON.parse(localStorage.getItem('lastVisited'))
			: [];

		let result = [];
		let newLastVisited = true;
		let newLastVisitedIdx = 0;

		for (const [idx, lv] of lastVisited.entries()) {
			if (lv.path && payload.path && lv.path === payload.path) {
				newLastVisited = false;
				newLastVisitedIdx = idx;
			}
		}

		if (!newLastVisited) {
			let temp = Object.assign({}, lastVisited[newLastVisitedIdx]);
			lastVisited.splice(newLastVisitedIdx, 1);
			result.push(temp);
		} else {
			result.push(payload);
		}

		result.push(...lastVisited);
		result = result.slice(0, 19);

		localStorage.setItem('lastVisited', JSON.stringify(result));
		commit('updateLastVisited', result);
	},
	enrichLastVisited({ commit }, payload) {
		let lastVisited = localStorage.getItem('lastVisited')
			? JSON.parse(localStorage.getItem('lastVisited'))
			: [];

		if (lastVisited.length > 0) {
			for (const lv of lastVisited) {
				if (lv.id && payload.id && lv.id === payload.id) {
					lv.title = payload.value && payload.value.name ? payload.value.name : lv.title;
				}
			}
		}

		localStorage.setItem('lastVisited', JSON.stringify(lastVisited));
		commit('updateLastVisited', lastVisited);
	},
	cleanupLastVisited({ commit }) {
		commit('cleanupLastVisited');
	},
};

const mutations = {
	loadLastVisited(state, payload) {
		state.lastVisited = payload;
	},
	updateLastVisited(state, payload) {
		state.lastVisited = payload;
	},
	cleanupLastVisited(state) {
		state.lastVisited = [];
		localStorage.removeItem('lastVisited');
	},
};

export default {
	namespaced: true,
	state,
	getters,
	actions,
	mutations,
};
