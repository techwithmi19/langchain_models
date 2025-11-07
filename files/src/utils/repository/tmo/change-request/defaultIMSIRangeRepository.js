import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class DefaultImsiRangeRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'imsi-ranges/default' });
	}
}

export default new DefaultImsiRangeRepository();
