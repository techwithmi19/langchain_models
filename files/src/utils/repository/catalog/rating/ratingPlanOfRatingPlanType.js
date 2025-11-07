import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class RatingPlanOfRatingPlanTypeRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'external/ratingPlanType',
			subResource: 'ratingPlan',
		});
	}
}

export default new RatingPlanOfRatingPlanTypeRepository();
