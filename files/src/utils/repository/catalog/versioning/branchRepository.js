import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import Vue from 'vue';
import { PIM_API } from '@/plugins/axios';

class BranchRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'versioning/branch' });
	}

	listOpen() {
		let promise = Vue.axios.get(`${PIM_API}/${this.resource}/opened`);
		return promise;
	}

	listOpenChangeRequests() {
		let promise = Vue.axios.get(`${PIM_API}/${this.resource}/opened/changeRequest`);
		return promise;
	}
}

export default new BranchRepository();
