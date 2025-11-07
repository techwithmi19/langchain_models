import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class IldVoiceCostingRulesRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/ild-costing-rules' });
	}
}

export default new IldVoiceCostingRulesRepository();
