import Vue from 'vue';
import { PIM_API } from '@/plugins/axios';
import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class ChangeRequestRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'versioning/changeRequest' });
	}

	getItems(id) {
		let promise = Vue.axios.get(`${PIM_API}/${this.resource}/${id}/items`);
		return promise;
	}

	listOpen() {
		let promise = Vue.axios.get(`${PIM_API}/versioning/branch/opened/changeRequest`);
		return promise;
	}
}

export default new ChangeRequestRepository();
