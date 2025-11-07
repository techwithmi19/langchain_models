import { EventBus } from '@/plugins/event-bus';
import cloneDeep from 'lodash-es/cloneDeep';

const state = {
	promiseCache: {},
};

const getters = {
	getPromiseCache: (state) => {
		return state.promiseCache;
	},
	getPromiseCacheItem: (state) => (key) => {
		return state.promiseCache[key];
	},
	getPromiseCacheKeyPresence: (state) => (key) => {
		return Object.keys(state.promiseCache).includes(key);
	},
};

const actions = {
	putToPromiseCache({ commit }, payload) {
		commit('putToPromiseCache', payload);
	},
	purgePromiseCache({ commit }) {
		commit('purgePromiseCache');
	},
	purgeItemFromPromiseCache({ commit }, payload) {
		commit('purgeItemFromPromiseCache', payload);
	},
};

const mutations = {
	putToPromiseCache(state, payload) {
		if (Object.keys(state.promiseCache).length === 100) {
			delete state.promiseCache[Object.keys(state.promiseCache)[0]];
		}

		state.promiseCache[payload.key] = payload.value;
	},
	purgePromiseCache(state) {
		state.promiseCache = cloneDeep({});
		EventBus.$emit('purge-promise-cache', 'Promise cache is purged');
	},
	purgeItemFromPromiseCache(state, payload) {
		if (payload) {
			let itemsToPurge = [];
			for (let item of Object.keys(state.promiseCache)) {
				if (item.includes(payload)) {
					itemsToPurge.push(item);
				}
			}

			for (let itemToRemove of itemsToPurge) {
				delete state[itemToRemove];
			}
		}
	},
};

export default {
	namespaced: true,
	state,
	getters,
	actions,
	mutations,
};
