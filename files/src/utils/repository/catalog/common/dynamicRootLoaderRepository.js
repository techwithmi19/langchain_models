import Vue from 'vue';
import { PIM_API_BULK } from '@/plugins/axios';
import store from '@/store/store';
import { RepositoryUtils } from '@/utils/repository/catalog/common/RepositoryUtils';

/* eslint-disable */

const makePath = function (resource, id, pathAppend) {
	return RepositoryUtils.makeRootAPIPath(PIM_API_BULK, resource, id, pathAppend);
};

const cleanPayload = function (payload) {
	RepositoryUtils.cleanPayload(payload);
};

const makeFilter = function (filter) {
	return RepositoryUtils.makeFilter(filter);
};

const makeShort = function (short) {
	return RepositoryUtils.makeShort(short);
};

export class DynamicRootLoaderRepository {
	constructor({ resource } = {}) {
		this.resource = resource;

		if (this.resource === null || this.resource === undefined) {
			throw `Cannot resolve resource for the request of type ${type}`;
		}
	}

	list({
		fetchMode,
		branchId,
		changeRequestId,
		pathAppend,
		configName,
		short,
		exportType,
		exportIds,
	}) {
		const timezone = store.getters['config/getUTCOffset'];
		let path = makePath(this.resource, null, pathAppend, short);
		let fm = RepositoryUtils.makeFetchMode(fetchMode, branchId, changeRequestId);

		let tz = `&timezoneOffset=${timezone}`;
		let cn = configName ? `&configName=${configName}` : '';
		let expT = exportType ? '&exportType=' + exportType : '';
		let expIds = exportIds ? '&exportIds=' + exportIds : '';

		return Vue.axios.get(`${path}?${fm}${tz}${cn}${expT}${expIds}`, {});
	}

	upload({ payload, configName, changeRequestId }) {
		const timezone = store.getters['config/getUTCOffset'];
		let tz = `&timezoneOffset=${timezone}`;
		let cn = configName ? `&configName=${configName}` : '';
		let cr = `changeRequest=${changeRequestId}`;
		return Vue.axios.post(`${PIM_API_BULK}/${this.resource}?${cr}${tz}${cn}`, payload, {
			//		responseType: 'blob',
			headers: { 'Content-Type': 'multipart/form-data' },
			transformRequest: [],
		});
	}
}

export default function (type) {
	return new DynamicRootLoaderRepository(type);
}
