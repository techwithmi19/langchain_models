import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import Vue from 'vue';

class SLOPricingTypesRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/slo-type' });
	}
	listTypes(limit, offset) {
		return Vue.axios.get(`${this.baseAPI}/${this.resource}?limit=${limit}&offset=${offset}`);
	}
}

export default new SLOPricingTypesRepository();
