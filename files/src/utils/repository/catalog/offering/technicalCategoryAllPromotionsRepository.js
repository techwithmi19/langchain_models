import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class TechnicalCategoryAllPromotionsRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'offering/productOfferingTechnicalCategory',
			subResource: 'allPromotions',
		});
	}
}

export default new TechnicalCategoryAllPromotionsRepository();
