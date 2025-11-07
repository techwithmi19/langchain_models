import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class ProductOfferingRelationOverrideRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'offering/productOffering',
			subResource: 'relationOverride',
			createEditResource: 'offering/productOfferingRelationOverride',
		});
	}

	create(payload, parentId) {
		if (!payload['productOfferingRelationType']) {
			if (
				payload['parentProductOfferingId'] &&
				payload['childProductOfferingHierarchicalCategoryId'] &&
				payload['childProductOfferingId']
			) {
				throw 'Cannot recognize relation type on creation. Select either child Product Offering or Product Offering Hierarchical Category.';
			} else if (
				payload['parentProductOfferingId'] &&
				payload['childProductOfferingHierarchicalCategoryId']
			) {
				payload['productOfferingRelationType'] = 'O2C';
			} else if (payload['parentProductOfferingId'] && payload['childProductOfferingId']) {
				payload['productOfferingRelationType'] = 'O2O';
			} else if (
				payload['childProductOfferingId'] &&
				payload['childProductOfferingHierarchicalCategoryId']
			) {
				throw 'C2O override is prohibited.';
			} else {
				throw 'Cannot recognize relation type on creation. Select either child Product Offering Template or Product Offering Hierarchical Category.';
			}
		}

		return super.create(payload, parentId);
	}
}

export default new ProductOfferingRelationOverrideRepository();
