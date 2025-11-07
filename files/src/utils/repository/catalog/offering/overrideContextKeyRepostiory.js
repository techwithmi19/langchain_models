import { DynamicRootEntityRepository } from '@/utils/repository/catalog/common/dynamicRootEntityRepository';

class OverrideContextKeyRepository extends DynamicRootEntityRepository {
	constructor() {
		super({
			resource: 'offering/prodOfferingOverrideContextKey',
		});
	}
}

export default new OverrideContextKeyRepository();
