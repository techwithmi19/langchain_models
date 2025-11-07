import { RepositoryUtils } from '../common/RepositoryUtils';
import { PIM_INTEGRATION_API } from '@/plugins/axios';
import Vue from 'vue';

const resource = 'distributionStatus';

class BranchDistributionStatusRepository {
	constructor() {
		this.resource = resource;
	}

	get({ id, filter }) {
		let path = RepositoryUtils.makeRootAPIPath(PIM_INTEGRATION_API, this.resource, id);
		if (id === null || id === undefined) {
			let localFilter = RepositoryUtils.makeFilter(filter);
			return Vue.axios.get(`${path}?${localFilter}`);
		} else {
			return Vue.axios.get(`${path}`);
		}
	}
	getByEnv({ envName }) {
		let path = RepositoryUtils.makeRootAPIPath(
			PIM_INTEGRATION_API,
			this.resource + '/env',
			envName
		);
		return Vue.axios.get(`${path}`);
	}
	getByBranch({ branchId }) {
		let path = RepositoryUtils.makeRootAPIPath(
			PIM_INTEGRATION_API,
			this.resource + '/branch',
			branchId
		);
		return Vue.axios.get(`${path}`);
	}
	getByMaster({ masterId }) {
		let path = RepositoryUtils.makeRootAPIPath(
			PIM_INTEGRATION_API,
			this.resource + '/master',
			masterId
		);
		return Vue.axios.get(`${path}`);
	}
}

export default new BranchDistributionStatusRepository();
