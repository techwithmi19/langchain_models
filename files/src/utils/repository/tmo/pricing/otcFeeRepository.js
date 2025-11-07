import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import Vue from 'vue';
import { WIZARD_API } from '@/plugins/axios';

class otcFeeRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom' });
	}
	listDefaultTaxCode() {
		return Vue.axios.get(`${WIZARD_API}/dictionaries/custom/default-tax-codes`);
	}
}

export default new otcFeeRepository();
