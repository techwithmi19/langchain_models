import Vue from 'vue';

import { RepositoryUtils } from '@/utils/repository/catalog/common/RepositoryUtils';
import { PIM_INTEGRATION_API } from '@/plugins/axios';

const makePath = function (resource) {
	return RepositoryUtils.makeRootAPIPath(PIM_INTEGRATION_API, resource);
};

const makeSyncModeAndVersioningInfo = function (syncMode = false, versioningInfo = false) {
	return `syncMode=${syncMode}&versioningInfo=${versioningInfo}`;
};

const makeFetchMode = function (fetchMode, branchId, changeRequestId) {
	let fm = RepositoryUtils.makeFetchMode(fetchMode, branchId, changeRequestId);
	return fm ? '&' + fm : fm;
};

const resource = 'integration/entities';

class RTCatalogIntegrationEntitiesRepository {
	constructor() {
		this.resource = resource;
	}
	integrate(payload, { syncMode, versioningInfo, fetchMode, fetchModeId } = {}) {
		let path = makePath(this.resource);
		let syncModeAndVersioningInfo = makeSyncModeAndVersioningInfo(syncMode, versioningInfo);
		let fm = makeFetchMode(fetchMode, fetchModeId, fetchModeId);
		return Vue.axios.post(`${path}?${syncModeAndVersioningInfo}${fm}`, payload);
	}
}

export default new RTCatalogIntegrationEntitiesRepository();
