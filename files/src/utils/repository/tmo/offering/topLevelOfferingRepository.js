import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class TopLevelOfferingRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'offerings/tlos' });
	}
}

export default new TopLevelOfferingRepository();
