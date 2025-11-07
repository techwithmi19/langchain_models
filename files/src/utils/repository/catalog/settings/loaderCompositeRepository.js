import { DynamicRootLoaderRepository } from '@/utils/repository/catalog/common/dynamicRootLoaderRepository';

const resource = '/loader/composite';

class LoaderCompositeRepository extends DynamicRootLoaderRepository {
	constructor() {
		super({
			resource: resource,
		});
	}
}

export const LoaderCompositeRepo = new LoaderCompositeRepository();
