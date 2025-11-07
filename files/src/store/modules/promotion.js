import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

const state = {
	costBand: [],
	eventClass: [],
	overage: [],
	product: [],
	eligibilityAttributes: [],
	matchTypes: [],
	isAmountTypeDeduction: false,
	allPromotionNames: [],
	isAttributeByPlan: false,
	currentStep: 0,
};

const getters = {
	getCostBand: (state) => {
		return state.costBand;
	},
	getEventClass: (state) => {
		return state.eventClass;
	},
	getOverage: (state) => {
		return state.overage;
	},
	getProduct: (state) => {
		return state.product;
	},
	getEligibilityAttributes: (state) => {
		return state.eligibilityAttributes;
	},
	getMatchTypes: (state) => {
		return state.matchTypes;
	},
	getDeductionTypeAmount: (state) => {
		return state.isAmountTypeDeduction;
	},
	getAllPromotionNames: (state) => {
		return state.allPromotionNames;
	},
	getAtributByPlan: (state) => {
		return state.isAttributeByPlan;
	},
	getCurrentStep: (state) => {
		return state.currentStep;
	},
};

const actions = {
	fetchPromotion({ commit, getters }) {
		if (
			getters.getCostBand.length ||
			getters.getEventClass.length ||
			getters.getOverage.length ||
			getters.getProduct.length ||
			getters.getEligibilityAttributes.length ||
			getters.getMatchTypes.length
		) {
			return;
		}

		RepositoryFactory.get('repoPromotion')
			.getCostBand()
			.then(({ data }) => {
				commit('refreshCostBand', data);
			});

		RepositoryFactory.get('repoPromotion')
			.getEventClass()
			.then(({ data }) => {
				commit('refreshEventClass', data);
			});

		RepositoryFactory.get('repoPromotion')
			.getOverage()
			.then(({ data }) => {
				commit('refreshOverage', data);
			});

		RepositoryFactory.get('repoPromotion')
			.getEligibilityAttributes()
			.then(({ data }) => {
				commit('refreshEligibilityAttributes', data);
			});

		RepositoryFactory.get('repoPromotion')
			.getMatchTypes()
			.then(({ data }) => {
				commit('refreshMatchTypes', data);
			});
	},
	refreshProduct({ commit }, payload) {
		commit('refreshProduct', payload);
	},
	deductionTypeAmount({ commit }, payload) {
		commit('deductionTypeAmount', payload);
	},
	setAllPromotionNames({ commit }, payload) {
		commit('setAllPromotionNames', payload);
	},
	setAttributeByPlan({ commit }, payload) {
		commit('setAttributeByPlan', payload);
	},
	setCurrentStep({ commit }, step) {
		commit('setCurrentStep', step);
	},
};

const mutations = {
	refreshCostBand(state, payload) {
		state.costBand = payload;
	},
	refreshEventClass(state, payload) {
		state.eventClass = payload;
	},
	refreshOverage(state, payload) {
		state.overage = payload;
	},
	refreshProduct(state, payload) {
		state.product = payload;
	},
	refreshEligibilityAttributes(state, payload) {
		state.eligibilityAttributes = payload;
	},
	refreshMatchTypes(state, payload) {
		state.matchTypes = payload;
	},
	deductionTypeAmount(state, payload) {
		state.isAmountTypeDeduction = payload;
	},
	setAllPromotionNames(state, payload) {
		state.allPromotionNames = payload;
	},
	setAttributeByPlan(state, payload) {
		state.isAttributeByPlan = payload;
	},
	setCurrentStep(state, step) {
		state.currentStep = step;
	},
};

export default {
	namespaced: true,
	state,
	getters,
	actions,
	mutations,
};
