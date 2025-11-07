import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class PromotionPromotionToGroupRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'promotion/promotion',
			subResource: 'promotionToPromotionGroup',
			createEditResource: 'promotion/promotionToPromotionGroup',
		});
	}
}

export const PromotionPromotionToGroupRepo = new PromotionPromotionToGroupRepository();
