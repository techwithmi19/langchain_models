import { DynamicRootEntityRepository } from '@/utils/repository/catalog/common/dynamicRootEntityRepository';

class PromotionPatternNonParentRepository extends DynamicRootEntityRepository {
	constructor() {
		super({
			resource: 'promotion/promotionPattern',
		});
	}
}

export default new PromotionPatternNonParentRepository();
