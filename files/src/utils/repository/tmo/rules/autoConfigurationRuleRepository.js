import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class AutoConfigurationRuleRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'acrs' });
	}
}

export default new AutoConfigurationRuleRepository();
