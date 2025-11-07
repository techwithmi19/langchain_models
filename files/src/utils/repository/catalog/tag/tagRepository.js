import Vue from 'vue';
import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { RepositoryUtils } from '@/utils/repository/catalog/common/RepositoryUtils';

class TagRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({
			resource: 'tagging/tag',
		});
	}

	deleteWithOpts({ id }) {
		const encodedURL = this.baseAPI + '/' + this.resource + '?name=' + encodeURIComponent(id);
		return Vue.axios.delete(encodedURL);
	}

	updateWithOpts({ id, payload }) {
		RepositoryUtils.cleanPayload(payload);
		const encodedURL = this.baseAPI + '/' + this.resource + '?name=' + encodeURIComponent(id);
		let promise = Vue.axios.patch(encodedURL, payload);
		return promise;
	}
}

export default new TagRepository();
