import { PIM_API } from '@/plugins/axios';

import Vue from 'vue';
import makeFetchString from '../common/fetchModeUtils';
import { DynamicRootEntityRepository } from '@/utils/repository/catalog/common/dynamicRootEntityRepository';

class ProductOfferingTemplateRepository extends DynamicRootEntityRepository {
	constructor() {
		super({ resource: 'template/productOfferingTemplate' });
		this.copyResource = 'productOfferingTemplate';
	}
	getGroups(templateId, fetchMode, fetchId) {
		let promise = Vue.axios.get(
			`${PIM_API}/${
				this.resource
			}/${templateId}/productOfferingTemplatesGroup?${makeFetchString.makeFetchString(
				fetchMode,
				fetchId
			)}`
		);
		return promise;
	}
	getPOPPolicyConditions(templateId, fetchMode, fetchId) {
		let promise = Vue.axios.get(
			`${PIM_API}/${this.resource}/${templateId}/productOfferingPricePolicyCondition?` +
				makeFetchString.makeFetchString(fetchMode, fetchId)
		);
		return promise;
	}
}

export default new ProductOfferingTemplateRepository();
