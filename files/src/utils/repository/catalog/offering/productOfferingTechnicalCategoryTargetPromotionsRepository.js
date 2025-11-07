import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class ProductOfferingTechnicalCategoryTargetPromotionsRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'offering/productOfferingTechnicalCategory',
			subResource: 'targetedPromotions',
		});
	}
}

export default new ProductOfferingTechnicalCategoryTargetPromotionsRepository();
