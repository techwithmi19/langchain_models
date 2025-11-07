import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { WIZARD_API } from '@/plugins/axios';
import Vue from 'vue';

class PromotionAttributeRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/promotion-discount-structure-attribute' });
	}

	fetchAttributes() {
		return Vue.axios.get(
			`${WIZARD_API}/dictionaries/custom/promotion-discount-structure-attribute`
		);
	}
}

export default new PromotionAttributeRepository();
