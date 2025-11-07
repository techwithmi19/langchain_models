import { DynamicRootLoaderRepository } from '@/utils/repository/catalog/common/dynamicRootLoaderRepository';

const resource = 'loader/toms/discount';

class LoaderTOMSPromotionRepo extends DynamicRootLoaderRepository {
	constructor() {
		super({
			resource: resource,
		});
	}
}

export const LoaderTOMSPromotionRepository = new LoaderTOMSPromotionRepo();
