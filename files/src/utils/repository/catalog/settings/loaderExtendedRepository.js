import { DynamicRootLoaderRepository } from '@/utils/repository/catalog/common/dynamicRootLoaderRepository';

const resource = 'loader/extendedLoader';

class LoaderExtendedRepo extends DynamicRootLoaderRepository {
	constructor() {
		super({
			resource: resource,
		});
	}
}

export const LoaderExtendedRepository = new LoaderExtendedRepo();
