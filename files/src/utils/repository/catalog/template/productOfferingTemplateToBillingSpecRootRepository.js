import { DynamicRootEntityRepository } from '@/utils/repository/catalog/common/dynamicRootEntityRepository';

class ProductOfferingTemplateToBillingSpecRootRepository extends DynamicRootEntityRepository {
	constructor() {
		super({
			resource: 'template/productOfferingTemplateToBillingSpecification',
		});
	}
}

export default new ProductOfferingTemplateToBillingSpecRootRepository();
