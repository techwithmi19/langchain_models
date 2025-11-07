import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { WIZARD_API } from '@/plugins/axios';
import Vue from 'vue';

class PromotionListRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'promotions/promotions-list' });
	}

	getDetailedInfo(partnerId, promotionId) {
		return Vue.axios.get(`${WIZARD_API}/partners/${partnerId}/promotion/${promotionId}`);
	}
}

export default new PromotionListRepository();
