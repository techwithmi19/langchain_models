import { DynamicRootEntityRepository } from '@/utils/repository/catalog/common/dynamicRootEntityRepository';
import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class ProductOfferingHierarchicalCategoryOfferingRelationRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'template/productOfferingHierarchicalCategory',
			subResource: 'productOfferingRelation',
			createEditResource: 'template/productOfferingRelation',
		});
	}

	create(payload, parentId) {
		if (!payload['productOfferingRelationType']) {
			if (
				payload['parentTemplateId'] &&
				payload['hierarchicalCategoryId'] &&
				payload['childTemplateId']
			) {
				throw 'Cannot recognize relation type on creation. Select either child Product Offering Template or Product Offering Hierarchical Category.';
			} else if (payload['parentTemplateId'] && payload['hierarchicalCategoryId']) {
				payload['productOfferingRelationType'] = 'O2C';
			} else if (payload['parentTemplateId'] && payload['childTemplateId']) {
				payload['productOfferingRelationType'] = 'O2O';
			} else if (payload['childTemplateId'] && payload['hierarchicalCategoryId']) {
				payload['productOfferingRelationType'] = 'C2O';
			} else {
				throw 'Cannot recognize relation type on creation. Select either child Product Offering Template or Product Offering Hierarchical Category.';
			}
		}

		return super.create(payload, parentId);
	}
}

export const ProductOfferingHierarchicalCategoryOfferingRelationRepo =
	new ProductOfferingHierarchicalCategoryOfferingRelationRepository();

class ProductOfferingHierarchicalCategoryOfferingRelationRootRepository extends DynamicRootEntityRepository {
	constructor() {
		super({
			resource: 'template/productOfferingRelation',
		});
	}
}

export const ProductOfferingHierarchicalCategoryOfferingRelationRootRepo =
	new ProductOfferingHierarchicalCategoryOfferingRelationRootRepository();
