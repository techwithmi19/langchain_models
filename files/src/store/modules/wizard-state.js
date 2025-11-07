import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { isEmpty } from 'lodash-es';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';

const state = {
	changeRequest: [],
	info: [],
	imsi: [],
	offerings: [],
	pricing: [],
	promos: [],
	reports: [],
	billing: [],
	mpg: [],
	brps: [],
};

const getters = {
	getChangeRequestErrors: (state) => () => {
		return state.changeRequest;
	},
	getInfoErrors: (state) => {
		return state.info;
	},
	getImsiErrors: (state) => {
		return state.imsi;
	},
	getMPGErrors: (state) => {
		return state.mpg;
	},
	getOfferingsErrors: (state) => {
		return state.offerings;
	},
	getPricingErrors: (state) => {
		return state.pricing;
	},
	getPromosErrors: (state) => {
		return state.promos;
	},
	getReportsErrors: (state) => {
		return state.reports;
	},
	getBillingErrors: (state) => {
		return state.billing;
	},
	getBRPSErrors: (state) => {
		return state.brps;
	},
	getAllErrors: (state) => {
		return state;
	},
};

const actions = {
	fetchChangeRequestErrors({ commit }, changeRequestId) {
		commit('clearErrors');
		return new Promise((resolve, reject) => {
			RepositoryFactory.get('repoChangeRequestValidate')
				.validateChangeRequest(changeRequestId)
				.then(({ data }) => {
					data = data.filter((x) => x.level !== 'WARNING') ?? [];
					commit('setErrors', data);
					resolve(data);
				})
				.catch((error) => {
					EventBus.$emit('global-errors', error);
					reject(error);
				});
		});
	},
};

const mutations = {
	clearErrors(state) {
		state.changeRequest = [];
		state.info = [];
		state.imsi = [];
		state.offerings = [];
		state.pricing = [];
		state.promos = [];
		state.reports = [];
		state.billing = [];
		state.mpg = [];
	},
	setErrors(state, payload) {
		if (isEmpty(payload)) {
			return;
		}
		payload.forEach((item) => {
			if (isEmpty(item.actionType)) {
				if (item.tab) {
					switch (item.tab) {
						case 'CR':
							state.changeRequest.push(item);
							break;
						case 'OFFERINGS':
							state.offerings.push(item);
							break;
						case 'PRICING':
							state.pricing.push(item);
							break;
						case 'IMSI':
							state.imsi.push(item);
							break;
						case 'INFO':
							state.info.push(item);
							break;
						case 'PROMOS':
							state.promos.push(item);
							break;
						case 'REPORTS':
							state.reports.push(item);
							break;
						case 'BILLING':
							state.billing.push(item);
							break;
						case 'MPG':
							state.mpg.push(item);
							break;
						case 'BRPS':
							state.brps.push(item);
							break;
					}
				}
				return;
			}

			switch (item.actionType) {
				case WIZARD_ACTIONS.UPSERT_PARTNER:
					state.info.push(item);
					break;
				case WIZARD_ACTIONS.UPSERT_IMSI:
					state.imsi.push(item);
					break;
				case WIZARD_ACTIONS.UPSERT_SLO:
				case WIZARD_ACTIONS.UPSERT_TLO:
				case WIZARD_ACTIONS.UPSERT_CHAR:
				case WIZARD_ACTIONS.UPSERT_EXCLUSIVE_SLO:
					state.offerings.push(item);
					break;
				case WIZARD_ACTIONS.UPSERT_BILLING_TAX:
				case WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES:
					state.billing.push(item);
					break;
				case WIZARD_ACTIONS.UPSERT_REPORT:
					state.reports.push(item);
					break;
				case WIZARD_ACTIONS.UPSERT_PRICE_PLAN:
				case WIZARD_ACTIONS.UPSERT_PRICE_PLAN_DATA_RATE:
				case WIZARD_ACTIONS.UPSERT_PRICE_PLAN_VOICE_RATE:
				case WIZARD_ACTIONS.UPSERT_PRICE_PLAN_SMS_RATE:
				case WIZARD_ACTIONS.UPSERT_PRICE_PLAN_MMS_RATE:
				case WIZARD_ACTIONS.UPSERT_PRICE_PLAN_MRC_RATE:
				case WIZARD_ACTIONS.UPSERT_PRICE_PLAN_SUSPEND_RATE:
				case WIZARD_ACTIONS.UPSERT_PRICE_PLAN_ACCESS_RATE:
				case WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN:
				case WIZARD_ACTIONS.UPSERT_PRICE_PLAN_IRP_DATA_RATE:
				case WIZARD_ACTIONS.UPSERT_PRICE_PLAN_IRP_SMS_RATE:
				case WIZARD_ACTIONS.UPSERT_PRICE_PLAN_IRP_VOICE_RATE:
				case WIZARD_ACTIONS.UPSERT_PRICE_PLAN_ILD_VOICE_RATE:
					state.pricing.push(item);
					break;
			}
		});
	},
};

export default {
	namespaced: true,
	state,
	getters,
	actions,
	mutations,
};
