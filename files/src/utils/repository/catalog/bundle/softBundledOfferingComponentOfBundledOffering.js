import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class SoftBundledOfferingComponentOfBundledOfferingRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'bundle/softBundledOffering',
			subResource: 'softBundledOfferingComponent',
		});
	}
}

export default new SoftBundledOfferingComponentOfBundledOfferingRepository();
