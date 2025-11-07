import Vue from 'vue';
import { PIM_API } from '@/plugins/axios';
import store from '../../../../store/store';

const makePath = function (parentId, resource, subResource, id, pathAppend) {
	let path = `${PIM_API}`;
	path += `/${resource}`;
	path += parentId ? `/${parentId}/${subResource}` : '';
	path += id ? `/${id}` : ``;
	path += pathAppend ? `/${pathAppend}` : ``;
	return path;
};

export default {
	getAll(parentId, resource, subResource, pathAppend) {
		let path = makePath(parentId, resource, subResource, null, pathAppend);
		return Vue.axios.get(`${path}?all=true`);
	},
	getByChangeRequestId(changeRequestId, parentId, resource, subResource, pathAppend) {
		let path = makePath(parentId, resource, subResource, null, pathAppend);
		return Vue.axios.get(`${path}?changeRequest=${changeRequestId}`);
	},
	getByBranchId(branchId, parentId, resource, subResource, pathAppend) {
		let path = makePath(parentId, resource, subResource, null, pathAppend);
		return Vue.axios.get(`${path}?branchId=${branchId}`);
	},
	getMergedByBranchId(branchId, parentId, resource, subResource, pathAppend) {
		let path = makePath(parentId, resource, subResource, null, pathAppend);
		return Vue.axios.get(`${path}?mergedBranch=${branchId}`);
	},
	getMergedByCRId(changeRequestId, parentId, resource, subResource, pathAppend) {
		let path = makePath(parentId, resource, subResource, null, pathAppend);
		return Vue.axios.get(`${path}?mergedChangeRequest=${changeRequestId}`);
	},
	getMaster(parentId, resource, subResource, pathAppend) {
		let path = makePath(parentId, resource, subResource, null, pathAppend);
		return Vue.axios.get(`${path}`);
	},
	getReferenceList(changeRequestId, parentId, resource, subResource, pathAppend) {
		let path = makePath(parentId, resource, subResource, null, pathAppend);
		if (!parentId) {
			throw new Error('Parent entity is not specified for the requested reference');
		}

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
	get(id, changeRequestId, parentId, resource, subResource, merged = true, pathAppend) {
		let path = makePath(parentId, resource, subResource, id, pathAppend);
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
	create(payload, parentId, resource, subResource) {
		let promise = !parentId
			? Vue.axios.post(`${PIM_API}/${resource}`, payload)
			: Vue.axios.post(`${PIM_API}/${resource}/${parentId}/${subResource}`, payload);

		return promise;
	},
	update(id, payload, parentId, resource, subResource) {
		let localPayload = Object.assign({}, payload);
		if (localPayload['createdTimestamp']) delete localPayload['createdTimestamp'];
		if (localPayload['changeRequestId']) delete localPayload['changeRequestId'];
		if (localPayload['uniqueId']) delete localPayload['uniqueId'];
		if (localPayload['id']) delete localPayload['id'];
		let promise = !parentId
			? Vue.axios.patch(`${PIM_API}/${resource}/${id}`, localPayload)
			: Vue.axios.patch(`${PIM_API}/${resource}/${parentId}/${subResource}/${id}`, localPayload);

		return promise;
	},
	delete(id, parentId, resource, subResource) {
		let promise = !parentId
			? Vue.axios.delete(`${PIM_API}/${resource}/${id}`)
			: Vue.axios.delete(`${PIM_API}/${resource}/${parentId}/${subResource}/${id}`);
		return promise;
	},
};
