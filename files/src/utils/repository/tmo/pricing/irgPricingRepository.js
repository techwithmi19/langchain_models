import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { WIZARD_API } from '@/plugins/axios';
import Vue from 'vue';

class IrgPricingRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'partners', subResource: 'irg-list' });
	}

	getIrgRates(partnerId) {
		const encodedURL = `${WIZARD_API}/partners/${partnerId}/irg-list`;
		return Vue.axios.get(encodedURL);
	}

	getIrgTimeline(rAcctNum, ratingTariffId, eventTypeId) {
		const encodedURL = `${WIZARD_API}/plans/superlative-info-irg?rAcctNum=${rAcctNum}&ratingTariffId=${ratingTariffId}&eventTypeId=${eventTypeId}`;
		return Vue.axios.get(encodedURL);
	}

	getFetchData(rAcctNum, ratingTariffId, eventTypeId, validFrom) {
		const encodedURL = `${WIZARD_API}/plans/irg-rate-plan/${rAcctNum}/${ratingTariffId}?eventTypeId=${eventTypeId}&effectiveDate=${validFrom}`;
		return Vue.axios.get(encodedURL);
	}
}

export default new IrgPricingRepository();
