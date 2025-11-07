import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class ProductOfferingToTangibleProductRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'offering/tangibleProduct',
			subResource: 'productOffering',
			createEditResource: 'offering/productOffering',
		});
	}
}

export default new ProductOfferingToTangibleProductRepository();
