import { cloneDeep } from 'lodash-es';

const initialState = {
	pricing: {
		suspend: {
			items: {},
			selectedId: null,
		},
		access: {
			items: {},
			selectedId: null,
		},
		mrc: {
			items: {},
			selectedId: null,
		},
		data: {
			items: {},
			selectedId: null,
		},
		voice: {
			items: {},
			selectedId: null,
		},
		sms: {
			items: {},
			selectedId: null,
		},
		mms: {
			items: {},
			selectedId: null,
		},
		combinedUnits: {
			items: {},
			selectedId: null,
		},
		daVoice: {
			items: {},
			selectedId: null,
		},
		ildVoice: {
			items: {},
			selectedId: null,
		},
		irpVoice: {
			items: {},
			selectedId: null,
		},
		irpData: {
			items: {},
			selectedId: null,
		},
		irpSms: {
			items: {},
			selectedId: null,
		},
		dormancyFee: {
			items: {},
			selectedId: null,
		},
		oneTimeCharges: {
			items: {},
			selectedId: null,
		},
		oneTimeChargesTiers: {
			items: {},
			selectedId: null,
		},
		oneTimeChargesExceptions: {
			items: {},
			selectedId: null,
		},
		mpgTerms: {
			items: {},
			selectedId: null,
		},
		mpgCommitments: {
			items: {},
			selectedId: null,
		},
		mpgQr: {
			items: {},
			selectedId: null,
		},
		brpsTerms: {
			items: {},
			selectedId: null,
		},
		brpsQr: {
			items: {},
			selectedId: null,
		},
		irg: {
			items: {},
			selectedId: null,
		},
		brpsRevenue: {
			items: {},
			selectedId: null,
		},
		platformFee: {
			items: {},
			selectedId: null,
		},
		serviceFee: {
			items: {},
			selectedId: null,
		},
	},
	pricePlanId: null,
	ratingAccount: {
		num: null,
		tariffId: null,
	},
	transactionId: null,
	viewPartnerId: null,
	penaltyFee: null,
	isConfigureDataOnly: false,
};

const state = {
	pricePlans: cloneDeep(initialState),
};

const getters = {
	getPricePlans: (state) => {
		return state.pricePlans;
	},
	getPricePlanId: (state) => {
		return state.pricePlans.pricePlanId;
	},
	getRatingAccount: (state) => {
		return state.pricePlans.ratingAccount;
	},
	getPricePlanSelectedItem: (state) => (type) => {
		const selectedId = state.pricePlans.pricing[type].selectedId;
		return state.pricePlans.pricing[type].items[selectedId];
	},
	getPricePlanItems: (state) => (type) => {
		return state.pricePlans.pricing[type].items;
	},
	getTransactionId: (state) => {
		return state.pricePlans.transactionId;
	},
	getPenaltyFee: (state) => {
		return state.pricePlans.penaltyFee;
	},
	getIsConfigureDataOnly: (state) => {
		return state.pricePlans.isConfigureDataOnly;
	},
	getViewPartnerId: (state) => {
		return state.pricePlans.viewPartnerId;
	},
	getDataItemById: (state) => (type, id) => {
		return state.pricePlans.pricing[type].items?.[id];
	},
	getSelectedItemId: (state) => (type) => {
		return state.pricePlans.pricing[type].selectedId;
	},
};

const actions = {
	setPricePlanId({ commit, dispatch }, id) {
		commit('setPricePlanId', id);

		const [ratingAccountNum, ratingAccountTariffId] = id.split('-');
		dispatch('setRatingAccount', {
			num: ratingAccountNum,
			tariffId: ratingAccountTariffId,
		});
	},
	setRatingAccount({ commit }, payload) {
		commit('setRatingAccount', payload);
	},
	clearPricePlans({ commit }) {
		commit('clearPricePlans');
	},
	addPricePlanSelectedItemId({ commit, dispatch, store }, payload) {
		commit('addPricePlanSelectedItemId', payload);
	},
	addPricePlanSelectedItemDate({ commit }, payload) {
		commit('addPricePlanSelectedItemDate', payload);
	},
	removePricePlanItemData({ commit }, id) {
		commit('removePricePlanItemData', id);
	},
	updatePricePlanItemStatus({ commit }, payload) {
		commit('updatePricePlanItemStatus', payload);
	},
	updatePricePlanItemsData({ commit }, payload) {
		commit('updatePricePlanItemsData', payload);
	},
	removePricePlanItemsData({ commit }, type) {
		commit('removePricePlanItemsData', type);
	},
	updatePricePlanItemData({ commit }, payload) {
		commit('updatePricePlanItemData', payload);
	},
	setTransactionId({ commit }, payload) {
		commit('setTransactionId', payload);
	},
	setIsConfigureDataOnly({ commit }, payload) {
		commit('setIsConfigureDataOnly', payload);
	},
	setPenaltyFee({ commit }, payload) {
		commit('setPenaltyFee', payload);
	},
	setViewPartnerId({ commit }, payload) {
		commit('setViewPartnerId', payload);
	},
	addDataItemData({ commit }, payload) {
		commit('addDataItemData', payload);
	},
};

const mutations = {
	setPricePlanId(state, id) {
		state.pricePlans.pricePlanId = id;
	},
	setRatingAccount(state, payload) {
		state.pricePlans.ratingAccount = {
			num: payload.num,
			tariffId: payload.tariffId,
		};
	},
	clearPricePlans(state) {
		state.pricePlans = cloneDeep(initialState);
	},
	addPricePlanSelectedItemId(state, { type, id }) {
		state.pricePlans.pricing[type].selectedId = id;
	},
	addPricePlanSelectedItemDate(state, { type, date }) {
		const selectedId = Object.values(state?.pricePlans?.pricing[type]?.items)?.find(
			(el) => el.validFrom === date
		);
		if (selectedId) {
			state.pricePlans.pricing[type].selectedId = selectedId.id || selectedId.fakeId;
		}
	},
	updatePricePlanItemStatus(state, { type, payload }) {
		const items = cloneDeep(state.pricePlans.pricing[type].items);
		state.pricePlans.pricing[type].items = {
			...items,
			[payload.id]: { ...items[payload.id], status: payload.status },
		};
	},
	updatePricePlanItemsData(state, { type, payload }) {
		const items = cloneDeep(state.pricePlans.pricing[type].items);
		state.pricePlans.pricing[type].items = { ...items, ...payload };
	},
	removePricePlanItemsData(state, type) {
		state.pricePlans.pricing[type].items = {};
	},
	removePricePlanItemData(state, { id, type }) {
		const items = cloneDeep(state.pricePlans.pricing[type].items);
		delete items[id];
		state.pricePlans.pricing[type].items = { ...items };
	},
	updatePricePlanItemData(state, { type, payload }) {
		const items = cloneDeep(state.pricePlans.pricing[type].items);
		state.pricePlans.pricing[type].items = {
			...items,
			[payload.fakeId]: { ...items[payload.fakeId], ...payload },
		};
	},
	setTransactionId(state, id) {
		state.pricePlans.transactionId = id;
	},
	setIsConfigureDataOnly(state, value) {
		state.pricePlans.isConfigureDataOnly = value;
	},
	setPenaltyFee(state, value) {
		state.pricePlans.penaltyFee = value;
	},
	setViewPartnerId(state, id) {
		state.pricePlans.viewPartnerId = id;
	},
	addDataItemData(state, { type, payload }) {
		state.pricePlans.pricing[type].items = {
			...state.pricePlans.pricing[type].items,
			[payload.fakeId]: payload,
		};
	},
};

export default {
	namespaced: true,
	state,
	getters,
	actions,
	mutations,
};
