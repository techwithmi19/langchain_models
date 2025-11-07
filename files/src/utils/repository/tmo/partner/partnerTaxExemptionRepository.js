import { DynamicTMOEntityRepository } from '@/utils/repository/catalog/common/dynamicTMOEntityRepository';
import { WIZARD_API } from '@/plugins/axios';
import Vue from 'vue';

class PartnerTaxExemptionRepository extends DynamicTMOEntityRepository {
	constructor() {
		super({ resource: 'partners', subResource: 'tax-exemption' });
	}
	getTableInformation(partnerId) {
		const encodedURL = `${WIZARD_API}/partners/${partnerId}/tax-exemption`;
		return Vue.axios.get(encodedURL);
	}
}

export default new PartnerTaxExemptionRepository();
