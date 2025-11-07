import { DynamicRootLoaderRepository } from '@/utils/repository/catalog/common/dynamicRootLoaderRepository';

const resource = 'loader/product';
const subResource = 'productSpecificationCharUse';

class LoaderProductSpecificationCharUseRepo extends DynamicRootLoaderRepository {
	constructor() {
		super({
			resource: resource + '/' + subResource,
		});
	}
}

export const LoaderProductSpecificationCharUseRepository =
	new LoaderProductSpecificationCharUseRepo();
