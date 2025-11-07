import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import Vue from 'vue';
import { WIZARD_API } from '@/plugins/axios';

class BrpsListRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'brps/global-list' });
	}

	getBrpsHeader(partnerId) {
		return Vue.axios.get(`${WIZARD_API}/brps/${partnerId}`);
	}

	getBrpsTimeline(partnerId) {
		return Vue.axios.get(`${WIZARD_API}/brps/superlative-api/${partnerId}/PARTNER_INFO`);
	}

	getBrpsRevenueData(partnerId, effectiveDate) {
		return Vue.axios.get(`${WIZARD_API}/brps/${partnerId}/QR?effectiveDate=${effectiveDate}`);
	}

	getBrpsData(partnerId, effectiveDate) {
		return Vue.axios.get(
			`${WIZARD_API}/brps/${partnerId}/PARTNER_INFO?effectiveDate=${effectiveDate}`
		);
	}

	getExistingBrps(partnerId) {
		return Vue.axios.get(`${WIZARD_API}/partners/${partnerId}/brps-list`);
	}
}

export default new BrpsListRepository();
