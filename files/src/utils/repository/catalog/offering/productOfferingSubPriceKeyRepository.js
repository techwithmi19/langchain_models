import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class ProductOfferingSubPriceKeyRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'offering/productOffering',
			subResource: 'prodOfferingPriceChargeKey',
		});
	}
}

export default new ProductOfferingSubPriceKeyRepository();
