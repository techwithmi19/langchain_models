import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class ProductOfferingTemplateProductOfferingRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'template/productOfferingTemplate',
			subResource: 'productOffering',
			createEditResource: 'offering/productOffering',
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
	getWithOpts({
		id,
		changeRequestId,
		parentId,
		merged = true,
		pathAppend,
		master = false,
		useCreateEditPath,
	}) {
		return super.getWithOpts({
			id,
			changeRequestId,
			parentId,
			merged,
			pathAppend,
			master,
			useCreateEditPath: true,
		});
	}
}

export default new ProductOfferingTemplateProductOfferingRepository();
