import { cloneDeep } from 'lodash-es';
import { PRICE_PLAN_STATUSES } from '@/utils/mixins/enums/price/pricePlansEnum';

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
		oneTimeCharges: {
			items: {},
			selectedId: null,
		},
		oneTimeChargesExceptions: {
			items: {},
			selectedId: null,
		},
		oneTimeChargesTiers: {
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
		irg: {
			items: {},
			selectedId: null,
		},
		dormancyFee: {
			items: {},
			selectedId: null,
		},
		sloPricingConfiguration: {
			items: {},
			selectedId: null,
		},
		suspendDormancyFee: {
			items: {},
			selectedId: null,
		},
		serviceFee: {
			items: {},
			selectedId: null,
		},
		platformFee: {
			items: {},
			selectedId: null,
		},
	},
	pricePlanId: null,
	isPoolGroupRestricted: false,
	itaType: null,
	filePrefix: null,
	ildTariffId: null,
	isModifyPricePlan: false,
	isModifyOTCPricePlan: false,
	isModifyServiceFee: false,
	ratingAccountNum: null,
	rbmBillingAccountNum: null,
	suspendFeeId: null,
	tariff: {
		tariffId: null,
		tariffName: null,
		tariffDesc: null,
	},
	isItaType: false,
	currentStep: 0,
};

const getters = {
	getPricing: (state) => {
		return state.pricing;
	},
	getPricePlan: (state) => (type) => {
		return state.pricing[type];
	},
	getPricePlanItems: (state) => (type) => {
		return state.pricing[type]?.items;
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
	getPoolGroupRestricted: (state) => {
		return state.isPoolGroupRestricted;
	},
	isModifyPricePlan: (state) => {
		return state.isModifyPricePlan;
	},
	isModifyOTCPricePlan: (state) => {
		return state.isModifyOTCPricePlan;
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
	getITAType: (state) => {
		return state.itaType;
	},
	getFilePrefix: (state) => {
		return state.filePrefix;
	},
	getILDTarrifId: (state) => {
		return state.ildTariffId;
	},
	isItaType: (state) => {
		return state.isItaType;
	},
	getCurrentStep: (state) => {
		return state.currentStep;
	},
	getPricePlanSelectedItemById: (state) => (type, selectedId) => {
		return state.pricing[type].items[selectedId];
	},
};

const actions = {
	addPricePlanItemData({ commit }, payload) {
		commit('addPricePlanItemData', payload);
	},
	removePricePlanItemsData({ commit }, type) {
		commit('removePricePlanItemsData', type);
	},
	removeSloRateItemsData({ commit }, type, ppaId) {
		commit('removeSloRateItemsData', type, ppaId);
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
	setPoolGroupRestricted({ commit }, value) {
		commit('setPoolGroupRestricted', value);
	},
	setModifyPricePlan({ commit }, isModify) {
		commit('setModifyPricePlan', isModify);
	},
	setModifyOTCPricePlan({ commit }, isModify) {
		commit('setModifyOTCPricePlan', isModify);
	},
	setModifyServiceFeePricePlan({ commit }, isModify) {
		commit('setModifyServiceFeePricePlan', isModify);
	},
	setModifyPlatformFeePricePlan({ commit }, isModify) {
		commit('setModifyPlatformFeePricePlan', isModify);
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
	setITAType({ commit }, itaType) {
		commit('setITAType', itaType);
	},
	setFilePrefix({ commit }, itaType) {
		commit('setFilePrefix', itaType);
	},
	setILDTarrifId({ commit }, ratingAccountTariffId) {
		commit('setILDTarrifId', ratingAccountTariffId);
	},
	setIsITA({ commit }, isIta) {
		commit('setIsITA', isIta);
	},
	removeITAconfig({ commit }) {
		commit('removeITAconfig');
	},
	setCurrentStep({ commit }, step) {
		commit('setCurrentStep', step);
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
	removeSloRateItemsData(state, { type, id, ppaId }) {
		state.pricing[type].items = {
			...Object.entries(state.pricing[type].items).filter((item) => {
				return item[1].sloId !== id && item[1].ppaId !== ppaId;
			}),
		};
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
	setPoolGroupRestricted(state, value) {
		state.isPoolGroupRestricted = value;
	},
	setModifyPricePlan(state, isModify) {
		state.isModifyPricePlan = isModify;
	},
	setModifyOTCPricePlan(state, isModify) {
		state.isModifyOTCPricePlan = isModify;
	},
	setModifyServiceFeePricePlan(state, isModify) {
		state.isModifyServiceFee = isModify;
	},
	setModifyPlatformFeePricePlan(state, isModify) {
		state.isModifyServiceFee = isModify;
	},
	setIsITA(state, isIta) {
		state.isItaType = isIta;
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
		state.isModifyOTCPricePlan = false;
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
		state.pricing.sloPricingConfiguration = {
			items: {},
			selectedId: null,
		};
		state.tariff = {
			tariffId: null,
			tariffName: null,
			tariffDesc: null,
		};
		state.pricing.suspendFee = {
			items: {},
			selectedId: null,
		};
		state.pricing.suspend = {
			items: {},
			selectedId: null,
		};
		state.pricing.access = {
			items: {},
			selectedId: null,
		};
		state.pricing.mrc = {
			items: {},
			selectedId: null,
		};
		state.pricing.combinedUnits = {
			items: {},
			selectedId: null,
		};
		state.pricing.daVoice = {
			items: {},
			selectedId: null,
		};
		state.pricing.ildVoice = {
			items: {},
			selectedId: null,
		};
		state.pricing.oneTimeCharges = {
			items: {},
			selectedId: null,
		};
		state.pricing.irpVoice = {
			items: {},
			selectedId: null,
		};
		state.pricing.irpData = {
			items: {},
			selectedId: null,
		};
		state.pricing.irpSms = {
			items: {},
			selectedId: null,
		};
		state.pricing.dormancyFee = {
			items: {},
			selectedId: null,
		};
		state.itaType = null;
		state.filePrefix = null;
		state.ildTariffId = null;
		state.ratingAccountNum = null;
		state.rbmBillingAccountNum = null;
		state.suspendFeeId = null;
		state.currentStep = 0;
	},
	removeITAconfig(state) {
		state.isItaType = false;
		state.itaType = null;
	},
	setITAType(state, itaType) {
		if (itaType) {
			state.itaType = itaType;
		}
	},
	setFilePrefix(state, filePrefix) {
		state.filePrefix = filePrefix;
	},
	setILDTarrifId(state, ratingAccountTariffId) {
		state.ildTariffId = ratingAccountTariffId;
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
