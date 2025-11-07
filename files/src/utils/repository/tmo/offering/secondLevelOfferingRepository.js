import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { RepositoryUtils } from '@/utils/repository/catalog/common/RepositoryUtils';
import Vue from 'vue';

class SecondLevelOfferingRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'offerings/slos' });
	}

	listCategories({ filter, limit, offset, search, templateId }) {
		let fl = RepositoryUtils.makeFilter(filter);
		let pg = RepositoryUtils.makePagination(limit, offset);
		let srch = search ? `&search=${search}` : '';
		return Vue.axios.get(
			`${this.baseAPI}/${this.resource}?${fl}${pg}${srch}&configOnly=true&sort=customOrder&tloTemplateId=${templateId}`
		);
	}
}

export default new SecondLevelOfferingRepository();
