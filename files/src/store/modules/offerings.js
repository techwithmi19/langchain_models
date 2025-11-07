import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { CAMEL_SLO } from '@/utils/mixins/enums/tmo/common-constants';
import { cloneDeep } from 'lodash-es';

const state = {
	offerings: [],
	partnerSlo: [],
	partnerCamelSlo: {},
	loading: {
		partnerCamelSlo: false,
	},
	isExistingSlo: false,
};

const getters = {
	getOfferings: (state) => {
		return state.offerings;
	},
	getPartnerSlo: (state) => {
		return state.partnerSlo;
	},
	getOfferingById: (state) => (offeringId) => {
		return state.offerings.find((offering) => offering.id === offeringId);
	},
	getPartnerCamelSlo: (state) => {
		return state.partnerCamelSlo[CAMEL_SLO];
	},
	getIsExistingSlo: (state) => {
		return state.isExistingSlo;
	},
	getPartnerCamelSloLoading: (state) => state.loading.partnerCamelSlo,
};

const actions = {
	setOfferings({ commit }, payload) {
		commit('setOfferings', payload);
	},
	setPartnerSlo({ commit }, payload) {
		commit('setPartnerSlo', payload);
	},
	setIsExistingSlo({ commit }, isExistingSlo) {
		commit('setIsExistingSlo', isExistingSlo);
	},
	setPartnerCamelSlo({ commit }, payload) {
		commit('setPartnerCamelSlo', payload);
	},
	fetchOfferings({ dispatch }, parentId) {
		return RepositoryFactory.get('repoPartnerOffering')
			.list({ parentId })
			.then(({ data: tloList }) => {
				dispatch('setOfferings', tloList);
				let sloList = [];
				tloList?.forEach((tlo) => {
					RepositoryFactory.get('repoSLOConfiguration')
						.list({
							parentId: tlo.id,
						})
						.then(({ data: data }) => {
							data?.map((x) => {
								if (!sloList?.flatMap((slo) => slo.id)?.includes(x.id)) sloList.push(x);
							});
						})
						.finally(() => {
							const sloDataList = cloneDeep(sloList);
							dispatch('setPartnerSlo', sloDataList);
						});
				});
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	},
	fetchPartnerCamelSlo({ dispatch, commit }, parentId) {
		commit('setPartnerCamelSloLoading', true);

		return RepositoryFactory.get('repoPartnerCamelSlo')
			.list({ parentId })
			.then(({ data: camelSlo }) => {
				dispatch('setPartnerCamelSlo', camelSlo);
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			})
			.finally(() => {
				commit('setPartnerCamelSloLoading', false);
			});
	},
	clearOfferings({ commit }) {
		commit('clearOfferings');
	},
	clearPartnerCamelSlo({ commit }) {
		commit('clearPartnerCamelSlo');
	},
};

const mutations = {
	setOfferings(state, offerings) {
		state.offerings = offerings;
	},
	setIsExistingSlo(state, isExistingSlo) {
		state.isExistingSlo = isExistingSlo;
	},
	setPartnerSlo(state, slo) {
		state.partnerSlo = slo;
	},
	clearOfferings(state) {
		state.offerings = [];
	},
	setPartnerCamelSlo(state, partnerCamelSlo) {
		state.partnerCamelSlo = partnerCamelSlo;
	},
	clearPartnerCamelSlo(state) {
		state.partnerCamelSlo = {};
	},
	setPartnerCamelSloLoading(state, loading) {
		state.loading.partnerCamelSlo = loading;
	},
};

export default {
	namespaced: true,
	state,
	getters,
	actions,
	mutations,
};
