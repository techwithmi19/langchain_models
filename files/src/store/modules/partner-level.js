import { cloneDeep } from 'lodash-es';
import { PRICE_PLAN_STATUSES } from '@/utils/mixins/enums/price/pricePlansEnum';

// TODO delete from pricing all, except suspendFee, we don`t need this data here
const state = {
	pricing: {
		suspendFee: {
			items: {},
			selectedId: null,
		},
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
		dormancyFee: {
			items: {},
			selectedId: null,
		},
		suspendDormancyFee: {
			items: {},
			selectedId: null,
		},
	},
	pricePlanId: null,
	isModifyPricePlan: false,
	ratingAccountNum: null,
	rbmBillingAccountNum: null,
	suspendFeeId: null,
	tariff: {
		tariffId: null,
		tariffName: null,
		tariffDesc: null,
	},
};

const getters = {
	getPricing: (state) => {
		return state.pricing;
	},
	getPricePlan: (state) => (type) => {
		return state.pricing[type];
	},
	getPricePlanItems: (state) => (type) => {
		return state.pricing[type].items;
	},
	getPricePlanSelectedItemId: (state) => (type) => {
		return state.pricing[type].selectedId;
	},
	getPricePlanSelectedItem: (state) => (type) => {
		const selectedId = state.pricing[type].selectedId;
		return state.pricing[type].items[selectedId];
	},
	getPricePlanItemById: (state) => (id, type) => {
		return state.pricing[type].items?.[id];
	},
	getPricePlanActiveItemId: (state) => (type) => {
		const items = Object.values(state.pricing[type].items);
		return items?.filter((item) => item.status === PRICE_PLAN_STATUSES.ACTIVE)?.[0]?.fakeId;
	},
	getDataSelectedItemId: (state) => (type) => {
		return state.pricing[type].selectedId;
	},
	getDataItemById: (state) => (type, id) => {
		return state.pricing[type].items?.[id];
	},
	getDataItems: (state) => (type) => {
		return state.pricing[type].items;
	},
	getPricePlanId: (state) => {
		return state.pricePlanId;
	},
	isModifyPricePlan: (state) => {
		return state.isModifyPricePlan;
	},
	getRatingAccountNum: (state) => {
		return state.ratingAccountNum;
	},
	getRbmBillingAccountNum: (state) => {
		return state.rbmBillingAccountNum;
	},
	getSuspendFeeId: (state) => {
		return state.suspendFeeId;
	},
	getRatingAccountTariffID: (state) => {
		return state.tariff.tariffId;
	},
	getTariff: (state) => {
		return state.tariff;
	},
};

const actions = {
	addPricePlanItemData({ commit }, payload) {
		commit('addPricePlanItemData', payload);
	},
	removePricePlanItemsData({ commit }, type) {
		commit('removePricePlanItemsData', type);
	},
	updatePricePlanItemData({ commit }, payload) {
		commit('updatePricePlanItemData', payload);
	},
	updatePricePlanItemsData({ commit }, payload) {
		commit('updatePricePlanItemsData', payload);
	},
	updatePricePlanItemStatus({ commit }, payload) {
		commit('updatePricePlanItemStatus', payload);
	},
	removePricePlanItemData({ commit }, id) {
		commit('removePricePlanItemData', id);
	},
	addPricePlanSelectedItemId({ commit, dispatch, store }, payload) {
		commit('addPricePlanSelectedItemId', payload);
	},
	addDataSelectedItemId({ commit }, payload) {
		commit('addDataSelectedItemId', payload);
	},
	removeDataItemData({ commit }, payload) {
		commit('removeDataItemData', payload);
	},
	addDataItemData({ commit }, payload) {
		commit('addDataItemData', payload);
	},
	setPricePlanId({ commit }, id) {
		commit('setPricePlanId', id);
	},
	setModifyPricePlan({ commit }, isModify) {
		commit('setModifyPricePlan', isModify);
	},
	setPricePlanApiData({ commit }, payload) {
		commit('setPricePlanApiData', payload);
	},
	setRatingAccountNum({ commit }, payload) {
		commit('setRatingAccountNum', payload);
	},
	setRbmBillingAccountNum({ commit }, payload) {
		commit('setRbmBillingAccountNum', payload);
	},
	setSuspendFeeId({ commit }, payload) {
		commit('setSuspendFeeId', payload);
	},
};

const mutations = {
	addPricePlanItemData(state, { type, payload }) {
		const items = cloneDeep(state.pricing[type].items);
		state.pricing[type].items = { ...items, [payload.fakeId]: { ...payload } };
	},
	updatePricePlanItemData(state, { type, payload }) {
		const items = cloneDeep(state.pricing[type].items);
		state.pricing[type].items = {
			...items,
			[payload.fakeId]: { ...items[payload.fakeId], ...payload },
		};
	},
	updatePricePlanItemsData(state, { type, payload }) {
		const items = cloneDeep(state.pricing[type].items);
		state.pricing[type].items = { ...items, ...payload };
	},
	updatePricePlanItemStatus(state, { type, payload }) {
		const items = cloneDeep(state.pricing[type].items);
		state.pricing[type].items = {
			...items,
			[payload.id]: { ...items[payload.id], status: payload.status },
		};
	},
	removePricePlanItemData(state, { id, type }) {
		const items = cloneDeep(state.pricing[type].items);
		delete items[id];

		state.pricing[type].items = { ...items };
	},
	removePricePlanItemsData(state, type) {
		state.pricing[type].items = {};
	},
	addPricePlanSelectedItemId(state, { type, id }) {
		state.pricing[type].selectedId = id;
	},
	addDataItemData(state, { type, payload }) {
		state.pricing[type].items = {
			...state.pricing[type].items,
			[payload.chipId]: payload,
		};
	},
	addDataSelectedItemId(state, { type, chipId }) {
		state.pricing[type].selectedId = chipId;
	},
	removeDataItemData(state, { type, id }) {
		delete state.pricing[type].items[id];
	},
	setPricePlanId(state, id) {
		state.pricePlanId = id;
	},
	setModifyPricePlan(state, isModify) {
		state.isModifyPricePlan = isModify;
	},
	setPricePlanApiData(state, payload) {
		state.ratingAccountNum = payload.ratingAccoutNum;
		state.tariff = {
			tariffId: payload.ratingAccountTariffID,
			tariffName: payload.tariffName,
			tariffDesc: payload.tariffDesc,
		};
	},
	setRatingAccountNum(state, payload) {
		state.ratingAccountNum = payload.ratingAccoutNum;
	},
	setRbmBillingAccountNum(state, payload) {
		state.rbmBillingAccountNum = payload.rbmBillingAccountNum;
	},
	setSuspendFeeId(state, payload) {
		state.suspendFeeId = payload.suspendFeeId;
	},
	removePricePlanData(state) {
		state.pricePlanId = null;
		state.isModifyPricePlan = false;
		state.pricing.data = {
			items: {},
			selectedId: null,
		};
		state.pricing.voice = {
			items: {},
			selectedId: null,
		};
		state.pricing.sms = {
			items: {},
			selectedId: null,
		};
		state.pricing.mms = {
			items: {},
			selectedId: null,
		};
		state.tariff = {
			tariffId: null,
			tariffName: null,
			tariffDesc: null,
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
