import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class ProductOfferingTemplateTangibleProductRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'template/productOfferingTemplate',
			subResource: 'tangibleProduct',
			createEditResource: 'offering/tangibleProduct',
		});
	}
	get(id, changeRequestId, merged = true, pathAppend) {
		return super._getWithDedicatedResource(
			id,
			changeRequestId,
			merged,
			pathAppend,
			this.createEditResource
		);
	}
	getWithOpts({ id, changeRequestId, parentId, merged = true, pathAppend }) {
		return super._getWithDedicatedResource(
			id,
			changeRequestId,
			merged,
			pathAppend,
			this.createEditResource
		);
	}
}

export default new ProductOfferingTemplateTangibleProductRepository();
