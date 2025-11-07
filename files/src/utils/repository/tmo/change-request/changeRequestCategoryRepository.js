import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class ChangeRequestCategoryRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/Category' });
	}
}

export default new ChangeRequestCategoryRepository();
