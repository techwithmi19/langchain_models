import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class PromotionGroupSubPromotionToPromotionGroupRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'promotion/promotionGroup',
			subResource: 'promotionToPromotionGroup',
			createEditResource: 'promotion/promotionToPromotionGroup',
		});
	}
}

export default new PromotionGroupSubPromotionToPromotionGroupRepository();
