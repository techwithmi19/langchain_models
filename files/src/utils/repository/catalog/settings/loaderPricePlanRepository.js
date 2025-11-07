import { DynamicRootLoaderRepository } from '@/utils/repository/catalog/common/dynamicRootLoaderRepository';

const resource = 'loader/prices';
const subResource = 'pricePlan';

class LoaderPricePlanRepo extends DynamicRootLoaderRepository {
	constructor() {
		super({
			resource: resource + '/' + subResource,
		});
	}
}

export const LoaderPricePlanRepository = new LoaderPricePlanRepo();
