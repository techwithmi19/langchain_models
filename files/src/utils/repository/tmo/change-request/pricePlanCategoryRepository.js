import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class PricePlanCategoryRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/price-plan-category' });
	}
}

export default new PricePlanCategoryRepository();
