import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class EntityTypeListRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({
			resource: 'entity/entityType',
		});
	}
}

export default new EntityTypeListRepository();
