import Vue from 'vue';
import { PIM_API } from '@/plugins/axios';
import store from '@/store/store';
import { RepositoryUtils } from '@/utils/repository/catalog/common/RepositoryUtils';

const makePath = function (resource, id, pathAppend) {
	let path = `${PIM_API}`;
	path += `/${resource}`;
	path += id ? `/${id}` : ``;
	path += pathAppend ? `/${pathAppend}` : ``;
	return path;
};

export default {
	getAll(resource, pathAppend) {
		let path = makePath(resource, null, pathAppend);
		return Vue.axios.get(`${path}?all=true`);
	},
	getByChangeRequestId(changeRequestId, resource, pathAppend) {
		let path = makePath(resource, null, pathAppend);
		return Vue.axios.get(`${path}?changeRequest=${changeRequestId}`);
	},
	getByBranchId(branchId, resource, pathAppend) {
		let path = makePath(resource, null, pathAppend);
		return Vue.axios.get(`${path}?branchId=${branchId}`);
	},
	getMergedByBranchId(branchId, resource, pathAppend) {
		let path = makePath(resource, null, pathAppend);
		return Vue.axios.get(`${path}?mergedBranch=${branchId}`);
	},
	getMergedByCRId(changeRequestId, resource, pathAppend) {
		let path = makePath(resource, null, pathAppend);
		return Vue.axios.get(`${path}?mergedChangeRequest=${changeRequestId}`);
	},
	getMaster(resource, pathAppend) {
		let path = makePath(resource, null, pathAppend);
		return Vue.axios.get(`${path}`);
	},
	getReferenceList(changeRequestId, branchId, resource, pathAppend) {
		let path = makePath(resource, null, pathAppend);
		if (changeRequestId) {
			return Vue.axios.get(`${path}?mergedChangeRequest=${changeRequestId}&short=true`);
		} else if (store.getters['versioning/getSelectedChangeRequest']) {
			// let fetchForBranchId = store.getters['versioning/getSelectedChangeRequest']['branchId'];
			let fetchForCRId = store.getters['versioning/getSelectedChangeRequest']['id'];
			return Vue.axios.get(`${path}?mergedChangeRequest=${fetchForCRId}&short=true`);
		} else {
			return Vue.axios.get(`${path}?short=true`);
		}
	},
	getEntireReferenceList(resource, pathAppend, filter = 'deletedTimestamp==null') {
		let path = makePath(resource, null, pathAppend);
		let fl = RepositoryUtils.makeFilter(filter);
		return Vue.axios.get(`${path}?all=true&short=true${fl}`);
	},
	get(id, changeRequestId, resource, merged = true, pathAppend) {
		let path = makePath(resource, id, pathAppend);
		if (changeRequestId != null) {
			if (merged) {
				return Vue.axios.get(`${path}?mergedChangeRequest=${changeRequestId}`);
			} else {
				return Vue.axios.get(`${path}?changeRequest=${changeRequestId}`);
			}
		} else {
			return Vue.axios.get(`${path}?all=true`);
		}
	},
	create(payload, resource) {
		if (payload['id'] != null) delete payload['id'];
		return Vue.axios.post(`${PIM_API}/${resource}`, payload);
	},
	update(id, payload, resource) {
		let localPayload = Object.assign({}, payload);
		if (localPayload['createdTimestamp'] != null) delete localPayload['createdTimestamp'];
		if (localPayload['changeRequestId'] && !localPayload['version'])
			delete localPayload['changeRequestId'];
		if (localPayload['version']) delete localPayload['version'];
		if (localPayload['uniqueId']) delete localPayload['uniqueId'];
		return Vue.axios.patch(`${PIM_API}/${resource}/${id}`, localPayload);
	},
	delete(id, resource) {
		return Vue.axios.delete(`${PIM_API}/${resource}/${id}`);
	},
};
