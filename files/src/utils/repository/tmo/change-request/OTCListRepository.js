import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { WIZARD_API } from '@/plugins/axios';
import Vue from 'vue';

class OTCListRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'partners' });
	}

	// Landing
	getOTCInfo(partnerId) {
		return Vue.axios.get(`${WIZARD_API}/partners/${partnerId}/otc-info/`);
	}

	// First Screen
	getOTCFeeConfigurationDateChips(partnerId, ratingAccountNum, otcFeeId, penaltyFee = 'F') {
		return Vue.axios.get(
			`${WIZARD_API}/plans/superlative-api-combined/${partnerId}/${ratingAccountNum}/TMO_OTC_PARTNER_CONFIG/${otcFeeId}`,
			{
				params: { penaltyFee: penaltyFee },
			}
		);
	}

	getOTCFeeConfigurationAndExceptionsByDate(partnerId, otcFeeId, effDate) {
		return Vue.axios.get(`${WIZARD_API}/partners/${partnerId}/otc-info/${otcFeeId}`, {
			params: { effDate: effDate },
		});
	}

	// Second Screen
	getOTCFeeTiersDateChips(partnerId, ratingAccountNum, otcId, penaltyFee = 'F') {
		return Vue.axios.get(`${WIZARD_API}/plans/superlative-info/${partnerId}/${ratingAccountNum}`, {
			params: { penaltyFee: penaltyFee, otcId },
		});
	}

	getOTCTiersByDate(ratingAccountNum, otcFeeId, date) {
		return Vue.axios.get(`${WIZARD_API}/plans/price-plans/OTC/${ratingAccountNum}/${otcFeeId}`, {
			params: { date: date },
		});
	}

	// Third Screen
	getOTCExceptionsDateChips(
		partnerId,
		ratingAccountNum,
		otcFeeId,
		eventTypeId = '46',
		billingAccountNum
	) {
		return Vue.axios.get(
			`${WIZARD_API}/plans/superlative-api-combined/${partnerId}/${ratingAccountNum}/TMO_OTC_PARTNER_EXCEPTIONS/${otcFeeId}`,
			{
				params: { eventTypeId: eventTypeId, billingAccountNum: billingAccountNum },
			}
		);
	}
}

export default new OTCListRepository();
