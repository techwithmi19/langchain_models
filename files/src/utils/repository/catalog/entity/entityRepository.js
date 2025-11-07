import { DynamicRootEntityRepository } from '@/utils/repository/catalog/common/dynamicRootEntityRepository';

class EntityRepository extends DynamicRootEntityRepository {
	constructor() {
		super({
			resource: 'entity',
		});
	}
}

export default new EntityRepository();
