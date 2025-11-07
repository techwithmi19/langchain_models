import { DynamicRootLoaderRepository } from '@/utils/repository/catalog/common/dynamicRootLoaderRepository';

const resource = 'loader/product';
const subResource = 'characteristic';

class LoaderProductCharacteristicSpecificationRepo extends DynamicRootLoaderRepository {
	constructor() {
		super({
			resource: resource + '/' + subResource,
		});
	}
}

export const LoaderProductCharacteristicSpecificationRepository =
	new LoaderProductCharacteristicSpecificationRepo();
