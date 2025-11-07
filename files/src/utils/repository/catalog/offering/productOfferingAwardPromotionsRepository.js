import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class ProductOfferingAwardPromotionsRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'offering/productOffering',
			subResource: 'awardPromotions',
		});
	}
}

export default new ProductOfferingAwardPromotionsRepository();
