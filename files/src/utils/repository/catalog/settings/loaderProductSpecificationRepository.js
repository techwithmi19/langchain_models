import { DynamicRootLoaderRepository } from '@/utils/repository/catalog/common/dynamicRootLoaderRepository';

const resource = 'loader/product';
const subResource = 'productSpecification';

class LoaderProductSpecificationRepo extends DynamicRootLoaderRepository {
	constructor() {
		super({
			resource: resource + '/' + subResource,
		});
	}
}

export const LoaderProductSpecificationRepository = new LoaderProductSpecificationRepo();
