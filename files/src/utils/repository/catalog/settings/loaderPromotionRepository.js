import { DynamicRootLoaderRepository } from '@/utils/repository/catalog/common/dynamicRootLoaderRepository';

const resource = 'loader/promotion';

class LoaderPromotionRepo extends DynamicRootLoaderRepository {
	constructor() {
		super({
			resource: resource,
		});
	}
}

export const LoaderPromotionRepository = new LoaderPromotionRepo();
