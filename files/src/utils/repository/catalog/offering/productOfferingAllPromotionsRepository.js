import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class ProductOfferingAllPromotionsRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'offering/productOffering',
			subResource: 'allPromotions',
		});
	}
}

export default new ProductOfferingAllPromotionsRepository();
