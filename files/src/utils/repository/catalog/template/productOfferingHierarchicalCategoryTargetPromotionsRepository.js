import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class ProductOfferingHierarchicalCategoryTargetPromotionsRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'template/productOfferingHierarchicalCategory',
			subResource: 'targetedPromotions',
		});
	}
}

export default new ProductOfferingHierarchicalCategoryTargetPromotionsRepository();
