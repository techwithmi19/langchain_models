import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import Vue from 'vue';
import { WIZARD_API } from '@/plugins/axios';
import { PRICE_PLAN_TYPE_MAPPING_TO_API } from '@/utils/mixins/enums/price/pricePlansEnum';

class PricePlanListRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'plans/price-plans' });
	}
	getPricePlanTypeData(data, id) {
		return Vue.axios.get(`${WIZARD_API}/plans/price-plans/events/${data}/${id}`);
	}
	getPricePlanTimeline(
		partnerId,
		ratingAccountNum,
		ratingAccountTariffID,
		eventTypeId,
		isPPA = false,
		penaltyFee = 'F'
	) {
		const params =
			eventTypeId === PRICE_PLAN_TYPE_MAPPING_TO_API.SUSPEND ||
			eventTypeId === PRICE_PLAN_TYPE_MAPPING_TO_API.ACCESS ||
			isPPA
				? { ppaId: eventTypeId }
				: { eventTypeId };
		params.penaltyFee = penaltyFee;

		return Vue.axios.get(
			`${WIZARD_API}/plans/superlative-info/${partnerId}/${ratingAccountNum}/${ratingAccountTariffID}`,
			{
				params,
			}
		);
	}
	getCombinedTimeline(partnerId, ratingAccountNum, ratingAccountTariffID, type, penaltyFee = 'F') {
		const params = {
			penaltyFee: penaltyFee,
		};
		return Vue.axios.get(
			`${WIZARD_API}/plans/superlative-api-combined/${partnerId}/${ratingAccountNum}/${type}/${ratingAccountTariffID}`,
			{
				params,
			}
		);
	}

	getSuspendFeeTimeline(partnerId, ratingAccountNum) {
		const params = {
			bAcctNum: ratingAccountNum,
			ppaId: PRICE_PLAN_TYPE_MAPPING_TO_API.SUSPEND_FEE,
		};

		return Vue.axios.get(`${WIZARD_API}/plans/superlative-info/${partnerId}`, {
			params,
		});
	}
	getPlanRates(type, pricePlanId, validFrom) {
		return Vue.axios.get(`${WIZARD_API}/plans/${type}/${pricePlanId}`, {
			params: { date: validFrom },
		});
	}
	getPricePlanRates(type, pricePlanId, validFrom, penaltyFee = 'F') {
		return Vue.axios.get(`${WIZARD_API}/plans/price-plans/events/${type}/${pricePlanId}`, {
			params: { date: validFrom, penaltyFee: penaltyFee },
		});
	}

	getPlatformFeeTimeline(partnerId) {
		return Vue.axios.get(`${WIZARD_API}/partners/${partnerId}/platform-fee-timelines`);
	}

	getPlatformFeeRates(tariffId, partnerId, effDate) {
		return Vue.axios.get(
			`${WIZARD_API}/partners/${partnerId}/platform-fee-info/?tariffId=${tariffId}&effDate=${effDate}`
		);
	}

	getServiceFeeTimeline(partnerId) {
		return Vue.axios.get(`${WIZARD_API}/partners/${partnerId}/service-fee-timelines`);
	}

	getServiceFeeRates(tariffId, partnerId, effDate, otcId) {
		return Vue.axios.get(
			`${WIZARD_API}/partners/${partnerId}/service-fee-info/?otcId=${otcId}&tariffId=${tariffId}&effDate=${effDate}`
		);
	}

	getInternationalPricePlanRates(rAcctNum, rAcctTariff, eventTypeId, validFrom) {
		return Vue.axios.get(
			`${WIZARD_API}/plans/intl-rate-plan/${rAcctNum}-${rAcctTariff}/${eventTypeId}`,
			{
				params: { date: validFrom },
			}
		);
	}
	getDAVoicePlanRates(pricePlanId, validFrom) {
		return Vue.axios.get(
			`${WIZARD_API}/plans/toll-rate-plan/${pricePlanId}/Voice/Directory%20Assistance`,
			{
				params: { date: validFrom },
			}
		);
	}

	getDormancyFeeTimeline(partnerId, ratingAccountNum) {
		const params = {
			bAcctNum: ratingAccountNum,
			ppaId: '28,34',
		};

		return Vue.axios.get(`${WIZARD_API}/plans/superlative-info/${partnerId}`, {
			params,
		});
	}

	getDormancyFeeRates(partnerId, validFrom) {
		return Vue.axios.get(`${WIZARD_API}/partners/${partnerId}/dormancy-charges`, {
			params: { date: validFrom },
		});
	}

	getTloPricePlan(partnerId) {
		return Vue.axios.get(`${WIZARD_API}/partners/${partnerId}/price-plans`);
	}

	getRatingTariffIdList(partnerId, ratingTariffIds) {
		return Vue.axios.post(`${WIZARD_API}/plans/tariffCombo`, ratingTariffIds);
	}
}

export default new PricePlanListRepository();
