import { DynamicRootLoaderRepository } from '@/utils/repository/catalog/common/dynamicRootLoaderRepository';

const resource = 'loader/prices';
const subResource = 'priceKey';

class LoaderPOPriceRepo extends DynamicRootLoaderRepository {
	constructor() {
		super({
			resource: resource + '/' + subResource,
		});
	}
}

export const LoaderPOPriceRepository = new LoaderPOPriceRepo();
