import Vue from 'vue';
import { PIM_API } from '@/plugins/axios';
import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { RepositoryUtils } from '@/utils/repository/catalog/common/RepositoryUtils';

class TagGroupRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({
			resource: 'tagging/tagGroup',
		});
	}

	getTags(tagGroupName) {
		let promise = Vue.axios.get(`${PIM_API}/${this.resource}/${tagGroupName}/tags`);
		return promise;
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

export default new TagGroupRepository();
