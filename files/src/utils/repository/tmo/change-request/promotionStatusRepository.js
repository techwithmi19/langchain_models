import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { WIZARD_API } from '@/plugins/axios';
import Vue from 'vue';
class PromotionStatusRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/promotion-status' });
	}

	getList() {
		return Vue.axios.get(`${WIZARD_API}/${this.resource}`);
	}
}

export default new PromotionStatusRepository();
