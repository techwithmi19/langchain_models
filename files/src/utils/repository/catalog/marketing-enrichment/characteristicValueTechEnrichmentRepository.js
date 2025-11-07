import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';
import { RepositoryUtils } from '@/utils/repository/catalog/common/RepositoryUtils';
import { PIM_API } from '@/plugins/axios';
import Vue from 'vue';

class characteristicValueTechEnrichmentReferenceRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'marketingEnrichment/marketingEnrichmentCharacteristicValueTechEnrichment',
			subResource: 'reference',
			createEditResource:
				'marketingEnrichment/marketingEnrichmentCharacteristicValueTechEnrichment',
		});
	}
	list({ parentId, fetchMode, branchId, changeRequestId, pathAppend, filter, short }) {
		let path = RepositoryUtils.makeRootAPIPath(
			PIM_API,
			`${this.resource}/${this.subResource}`,
			parentId,
			pathAppend
		);
		let fm = RepositoryUtils.makeFetchMode(fetchMode, branchId, changeRequestId);
		let fl = RepositoryUtils.makeFilter(filter);
		let st = RepositoryUtils.makeShort(short);
		return Vue.axios.get(`${path}?${fm}${fl}${st}`);
	}
}

export const CharacteristicValueTechEnrichmentReferenceRepo =
	new characteristicValueTechEnrichmentReferenceRepository();
