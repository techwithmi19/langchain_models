import { DynamicRootLoaderRepository } from '@/utils/repository/catalog/common/dynamicRootLoaderRepository';

const resource = 'loader/prices';
const subResource = 'oneTimeChargePricePlan';

class LoaderOTCPricePlanRepo extends DynamicRootLoaderRepository {
	constructor() {
		super({
			resource: resource + '/' + subResource,
		});
	}
}

export const LoaderOTCPricePlanRepository = new LoaderOTCPricePlanRepo();
