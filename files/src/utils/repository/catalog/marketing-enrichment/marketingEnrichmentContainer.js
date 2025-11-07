import Vue from 'vue';
import { PIM_API } from '@/plugins/axios';
import makeFetchString from '@/utils/repository/catalog/common/fetchModeUtils';
import { DynamicRootEntityRepository } from '@/utils/repository/catalog/common/dynamicRootEntityRepository';

class MarketingEnrichmentContainerRepository extends DynamicRootEntityRepository {
	constructor() {
		super({
			resource: 'marketingEnrichment/marketingEnrichmentContainer',
		});
	}

	getByReferenceId(id, fetchMode, fetchId) {
		return Vue.axios.get(
			`${PIM_API}/${this.resource}/reference/${id}?` +
				makeFetchString.makeFetchString(fetchMode, fetchId),
			{
				timeout: 120000,
			}
		);
	}
}

export default new MarketingEnrichmentContainerRepository();
