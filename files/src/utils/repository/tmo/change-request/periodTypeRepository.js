import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class PeriodTypeRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/promotion-period-type' });
	}
}

export default new PeriodTypeRepository();
