import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';
import { PIM_API_BUSINESS } from '@/plugins/axios';

class ProductOfferingByCharValueRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'productOffering/characteristic',
			subResource: 'defaultCharacteristicValue',
			baseAPI: PIM_API_BUSINESS,
		});
	}
}

export default new ProductOfferingByCharValueRepository();
