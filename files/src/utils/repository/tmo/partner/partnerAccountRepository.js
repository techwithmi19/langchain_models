import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class PartnerAccountRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'partners' });
	}
}

export default new PartnerAccountRepository();
