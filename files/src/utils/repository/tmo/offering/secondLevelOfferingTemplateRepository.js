import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class SecondLevelOfferingTemplateRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/slo-templates' });
	}
}

export default new SecondLevelOfferingTemplateRepository();
