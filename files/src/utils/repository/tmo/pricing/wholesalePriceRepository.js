import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class WholesalePriceRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'wsps' });
	}
}

export default new WholesalePriceRepository();
