import Vue from 'vue';
import { WIZARD_API } from '@/plugins/axios';
import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class MpgListRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'mpg/global-list' });
	}

	getMpgTimeline(partnerId) {
		return Vue.axios.get(`${WIZARD_API}/mpg/superlative-api/${partnerId}/PARTNER_INFO`);
	}

	getCommitmentTimeline(partnerId) {
		return Vue.axios.get(`${WIZARD_API}/mpg/superlative-api/${partnerId}/COMMITMENTS`);
	}

	getMpgData(partnerId, effectiveDate) {
		return Vue.axios.get(
			`${WIZARD_API}/mpg/${partnerId}/PARTNER_INFO?effectiveDate=${effectiveDate}`
		);
	}

	getMpgHeader(partnerId) {
		return Vue.axios.get(`${WIZARD_API}/mpg/${partnerId}`);
	}

	getCommitmentChargePeriod(commitmentId, effectiveDate) {
		return Vue.axios.get(
			`${WIZARD_API}/mpg/${commitmentId}/COMMITMENTS?effectiveDate=${effectiveDate}`
		);
	}

	getMpgQrTimeline(mpgId) {
		return Vue.axios.get(`${WIZARD_API}/mpg/superlative-api/${mpgId}/QR`);
	}

	getMpgQrListByDate(mpgId, date) {
		return Vue.axios.get(`${WIZARD_API}/mpg/${mpgId}/QR`, {
			params: { effectiveDate: date },
		});
	}

	getExistingMpg(partnerId) {
		return Vue.axios.get(`${WIZARD_API}/partners/${partnerId}/mpg-list`);
	}
}

export default new MpgListRepository();
