import { DynamicNestedLoaderRepository } from '@/utils/repository/catalog/common/dynamicNestedLoaderRepository';

const resource = 'loader/marketingEnrichmentSpec';
const subResource = 'marketingEnrichment';

class LoaderMarketingSpecRepo extends DynamicNestedLoaderRepository {
	constructor() {
		super({
			resource: resource,
			subResource: subResource,
		});
	}
}

export const LoaderMarketingSpecRepository = new LoaderMarketingSpecRepo();
