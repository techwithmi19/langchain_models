import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class RatePlanRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'plans/rates' });
	}
}

export default new RatePlanRepository();
