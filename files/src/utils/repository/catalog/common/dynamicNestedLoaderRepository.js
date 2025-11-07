import Vue from 'vue';
import { PIM_API, PIM_API_BULK } from '@/plugins/axios';
import store from '@/store/store';
import { RepositoryUtils } from '@/utils/repository/catalog/common/RepositoryUtils';

/* eslint-disable */

const makePath = function (parentId, resource, subResource, id, pathAppend, baseAPI) {
	return RepositoryUtils.makeNestedAPIPath(
		baseAPI,
		parentId,
		resource,
		subResource,
		id,
		pathAppend
	);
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

export class DynamicNestedLoaderRepository {
	constructor({ resource, subResource } = {}) {
		this.resource = resource;
		this.subResource = subResource;
		this.baseAPI = PIM_API_BULK;

		if (this.resource === null || this.resource === undefined) {
			throw `Cannot resolve resource for the request of type ${type}`;
		}
	}

	list({
		parentId,
		fetchMode,
		branchId,
		changeRequestId,
		pathAppend,
		configName,
		exportType,
		exportIds,
	}) {
		const timezone = store.getters['config/getUTCOffset'];
		let path = makePath(parentId, this.resource, this.subResource, null, pathAppend, this.baseAPI);
		let fm = RepositoryUtils.makeFetchMode(fetchMode, branchId, changeRequestId);

		let tz = `&timezoneOffset=${timezone}`;
		let cn = configName ? `&configName=${configName}` : '';
		let expT = exportType ? '&exportType=' + exportType : '';
		let expIds = exportIds ? '&exportIds=' + exportIds : '';

		return Vue.axios.get(`${path}?${fm}${tz}${cn}${expT}${expIds}`, {});
	}

	upload({ parentId, payload, configName, changeRequestId }) {
		const timezone = store.getters['config/getUTCOffset'];
		let tz = `&timezoneOffset=${timezone}`;
		let cn = configName ? `&configName=${configName}` : '';
		let cr = `changeRequest=${changeRequestId}`;
		return Vue.axios.post(
			`${PIM_API_BULK}/${this.resource}/${parentId}/${this.subResource}?${cr}${tz}${cn}`,
			payload,
			{
				responseType: 'blob',
				headers: { 'Content-Type': 'multipart/form-data' },
				transformRequest: [],
			}
		);
	}
}

export default function (type) {
	return new DynamicNestedLoaderRepository(type);
}
