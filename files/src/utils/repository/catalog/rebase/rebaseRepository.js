import { DynamicRootEntityRepository } from '@/utils/repository/catalog/common/dynamicRootEntityRepository';
import { PIM_API } from '@/plugins/axios';
import Vue from 'vue';
import store from '@/store/store';

class RebaseRepository extends DynamicRootEntityRepository {
	constructor() {
		super({ resource: 'versioning/rebase' });
	}

	checkConflicts({ branchId }) {
		const apiTimeout = store.getters['applicationState/getLongAPICallTimeout'];
		return Vue.axios.get(`${PIM_API}/${this.resource}/${branchId}/checkConflicts`, {
			timeout: apiTimeout * 1000,
		});
	}

	checkDuplicates({ branchId }) {
		const apiTimeout = store.getters['applicationState/getLongAPICallTimeout'];
		return Vue.axios.get(`${PIM_API}/versioning/branch/${branchId}/checkDuplicates`, {
			timeout: apiTimeout * 1000,
		});
	}

	listConflicts({ branchId }) {
		const apiTimeout = store.getters['applicationState/getLongAPICallTimeout'];
		return Vue.axios.get(`${PIM_API}/${this.resource}/${branchId}/conflicts`, {
			timeout: apiTimeout * 1000,
		});
	}

	listDuplicates({ branchId }) {
		const apiTimeout = store.getters['applicationState/getLongAPICallTimeout'];
		return Vue.axios.get(`${PIM_API}/versioning/branch/${branchId}/listDuplicates`, {
			timeout: apiTimeout * 1000,
		});
	}

	listDuplicatesWithChangeRequest({ branchId, changeRequestId }) {
		const apiTimeout = store.getters['applicationState/getLongAPICallTimeout'];
		return Vue.axios.get(
			`${PIM_API}/versioning/branch/${branchId}/listChangeRequestDuplicates/${changeRequestId}`,
			{ timeout: apiTimeout * 1000 }
		);
	}

	rebase({ branchId }) {
		const apiTimeout = store.getters['applicationState/getLongAPICallTimeout'];
		return Vue.axios.post(`${PIM_API}/${this.resource}/${branchId}`, {
			timeout: apiTimeout * 1000,
		});
	}

	create(payload) {
		throw new Error('Request backend function is not registered in repository');
	}

	update(id, payload) {
		throw new Error('Request backend function is not registered in repository');
	}

	delete(id) {
		throw new Error('Request backend function is not registered in repository');
	}

	deleteDuplicate({ id, changeRequestId }) {
		return Vue.axios.delete(
			`${PIM_API}/${this.resource}/entity/${id}?changeRequest=${changeRequestId}`
		);
	}
}

export const RebaseRepo = new RebaseRepository();
