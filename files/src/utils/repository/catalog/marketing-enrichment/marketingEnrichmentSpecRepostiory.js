import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class MarketingEnrichmentSpecEnrichmentContainerRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'marketingEnrichment/marketingEnrichmentSpec',
			subResource: 'marketingEnrichmentContainer',
			createEditResource: 'marketingEnrichment/marketingEnrichmentContainer',
		});
	}
	get(id, changeRequestId, parentId, merged = true, pathAppend) {
		return super._getWithDedicatedResource(
			id,
			changeRequestId,
			merged,
			pathAppend,
			this.createEditResource
		);
	}
	getWithOpts({ id, changeRequestId, parentId, merged = true, pathAppend }) {
		return super._getWithDedicatedResource(
			id,
			changeRequestId,
			merged,
			pathAppend,
			this.createEditResource
		);
	}
}

export const MarketingEnrichmentSpecEnrichmentContainerRepo =
	new MarketingEnrichmentSpecEnrichmentContainerRepository();
