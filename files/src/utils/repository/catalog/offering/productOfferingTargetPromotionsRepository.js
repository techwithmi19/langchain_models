import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class ProductOfferingTargetPromotionsRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'offering/productOffering',
			subResource: 'targetedPromotions',
		});
	}
}

export default new ProductOfferingTargetPromotionsRepository();
