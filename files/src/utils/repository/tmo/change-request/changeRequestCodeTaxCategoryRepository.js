import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class ChangeRequestCodeTaxCategoryRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/code-tax-category' });
	}
}

export default new ChangeRequestCodeTaxCategoryRepository();
