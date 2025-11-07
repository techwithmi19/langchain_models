import { DynamicNestedLoaderRepository } from '@/utils/repository/catalog/common/dynamicNestedLoaderRepository';

const resource = 'loader/productOfferingTemplate';
const subResource = 'productOffering';

class LoaderPORepo extends DynamicNestedLoaderRepository {
	constructor() {
		super({
			resource: resource,
			subResource: subResource,
		});
	}
}

export const LoaderPORepository = new LoaderPORepo();
