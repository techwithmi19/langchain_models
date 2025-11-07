import { DynamicRootLoaderRepository } from '@/utils/repository/catalog/common/dynamicRootLoaderRepository';

const resource = 'loader/priceAlteration';

class LoaderPromotionPriceAlterationRepo extends DynamicRootLoaderRepository {
	constructor() {
		super({
			resource: resource,
		});
	}
}

export const LoaderPromotionPriceAlterationRepository = new LoaderPromotionPriceAlterationRepo();
