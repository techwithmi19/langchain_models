import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { WIZARD_API } from '@/plugins/axios';
import Vue from 'vue';

class ChangeRequestBillingProductFamilyRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/billing-product-family' });
	}
	getFilteredBillingProductFamily(partnerCategory) {
		return Vue.axios.get(`${WIZARD_API}/dictionaries/custom-bpf-list/billing-product-family`, {
			params: { filter: `category==${partnerCategory}` },
		});
	}
}

export default new ChangeRequestBillingProductFamilyRepository();
