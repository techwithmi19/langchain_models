import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class DormancyPricingTypeRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/dormancy_pricing_type' });
	}
}

export default new DormancyPricingTypeRepository();
