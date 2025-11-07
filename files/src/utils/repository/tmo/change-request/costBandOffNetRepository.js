import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { WIZARD_API } from '@/plugins/axios';
import Vue from 'vue';
class CostBandOffNetRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/off-net-cost-band' });
	}
	getList(type) {
		return Vue.axios.get(`${WIZARD_API}/${this.resource}?subtype=${type}`);
	}
}

export default new CostBandOffNetRepository();
