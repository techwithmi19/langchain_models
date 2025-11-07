import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import Vue from 'vue';
import { WIZARD_API } from '@/plugins/axios';

class SuspendFeeRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'partners' });
	}
	getSuspendFeeRate(partnerId, validFrom) {
		return Vue.axios.get(`${WIZARD_API}/partners/${partnerId}/suspend-charges`, {
			params: { date: validFrom },
		});
	}
	checkSuspendFeeConfiguration(partnerId, pricingType) {
		return Vue.axios.get(`${WIZARD_API}/partners/${partnerId}/pricing-configuration`, {
			params: { pricingType: pricingType },
		});
	}
}

export default new SuspendFeeRepository();
