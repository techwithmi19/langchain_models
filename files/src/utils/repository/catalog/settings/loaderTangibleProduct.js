import { DynamicRootLoaderRepository } from '@/utils/repository/catalog/common/dynamicRootLoaderRepository';

const resource = '/loader/tangibleProduct';

class LoaderTangibleProductRepo extends DynamicRootLoaderRepository {
	constructor() {
		super({
			resource: resource,
		});
	}
}

export const LoaderTangibleProductRepository = new LoaderTangibleProductRepo();
