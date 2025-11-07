import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class EligibilityConditionPromotionsRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'eligibility/eligibilityCondition',
			subResource: 'eligibilityConditionPromotions',
		});
	}
}

export default new EligibilityConditionPromotionsRepository();
