import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';
import { PIM_API_BUSINESS } from '@/plugins/axios';

class ProductOfferingEffectiveUpDownGradesRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'productOffering',
			subResource: 'effectiveUpDownGrades',
			baseAPI: PIM_API_BUSINESS,
		});
	}
}

export default new ProductOfferingEffectiveUpDownGradesRepository();
