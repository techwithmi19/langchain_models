import { DynamicRootEntityRepository } from '@/utils/repository/catalog/common/dynamicRootEntityRepository';

class ProductOfferingTLORepository extends DynamicRootEntityRepository {
	constructor() {
		super({
			resource: 'offering/productOfferingTLO',
		});
	}
}

export default new ProductOfferingTLORepository();
