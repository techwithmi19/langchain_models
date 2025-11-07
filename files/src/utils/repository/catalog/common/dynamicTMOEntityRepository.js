import Vue from 'vue';
import { WIZARD_API } from '@/plugins/axios';
import { RepositoryUtils } from '@/utils/repository/catalog/common/RepositoryUtils';

const makeFilter = function (filter) {
	return RepositoryUtils.makeFilter(filter);
};

const makePath = function (parentId, resource, subResource, baseAPI, id, pathAppend) {
	return RepositoryUtils.makeNestedAPIPath(
		baseAPI,
		parentId,
		resource,
		subResource,
		id,
		pathAppend
	);
};

export class DynamicTMOEntityRepository {
	constructor({ resource, baseAPI, subResource }) {
		this.resource = resource;
		this.subResource = subResource;
		this.baseAPI = baseAPI ?? WIZARD_API;
	}

	list({ filter, limit, offset, sortOptions, search, parentId }) {
		let path = makePath(parentId, this.resource, this.subResource, this.baseAPI);
		let fl = makeFilter(filter);
		let pg = RepositoryUtils.makePagination(limit, offset);
		let sort = sortOptions ? `&sort=${encodeURIComponent(sortOptions)}` : '';
		let srch = search ? `&search=${search}` : '';
		return Vue.axios.get(`${path}?${fl}${pg}${sort}${srch}`);
	}
	getAll({ filter, limit, offset, search, sortOptions } = {}) {
		return this.list({
			filter: filter,
			limit: limit,
			offset: offset,
			sortOptions: sortOptions,
			search: search,
		});
	}
	getMaster({ filter, limit, offset, search, sortOptions } = {}) {
		return this.list({
			filter: filter,
			limit: limit,
			offset: offset,
			sortOptions: sortOptions,
			search: search,
		});
	}
	getByChangeRequestId({ filter, limit, offset, search, sortOptions } = {}) {
		return this.list({
			filter: filter,
			limit: limit,
			offset: offset,
			sortOptions: sortOptions,
			search: search,
		});
	}
	getByBranchId({ filter, limit, offset, search, sortOptions } = {}) {
		return this.list({
			filter: filter,
			limit: limit,
			offset: offset,
			sortOptions: sortOptions,
			search: search,
		});
	}
	getMergedByBranchId({ filter, limit, offset, search, sortOptions } = {}) {
		return this.list({
			filter: filter,
			limit: limit,
			offset: offset,
			sortOptions: sortOptions,
			search: search,
		});
	}
	getMergedByCRId({ filter, limit, offset, search, sortOptions } = {}) {
		return this.list({
			filter: filter,
			limit: limit,
			offset: offset,
			sortOptions: sortOptions,
			search: search,
		});
	}
	getReferenceList() {
		return this.list();
	}
	getEntireReferenceList() {
		return this.list();
	}
	get(id) {
		return this.getWithOpts({ id: id });
	}
	getWithOpts({ id }) {
		const encodedURL = this.baseAPI + '/' + this.resource + '/' + encodeURIComponent(id);
		let promise = Vue.axios.get(encodedURL);
		return promise;
	}
	create(payload) {
		return this.createWithOpts({
			payload: payload,
		});
	}
	createWithOpts({ payload }) {
		let promise = Vue.axios.post(`${this.baseAPI}/${this.resource}`, payload);
		return promise;
	}
	update(id, payload) {
		return this.updateWithOpts({
			id: id,
			payload: payload,
		});
	}
	updateWithOpts({ id, payload }) {
		RepositoryUtils.cleanPayload(payload);
		const encodedURL = this.baseAPI + '/' + this.resource + '/' + encodeURIComponent(id);
		let promise = Vue.axios.patch(encodedURL, payload);
		return promise;
	}
	delete(id) {
		return this.deleteWithOpts({
			id: id,
		});
	}
	deleteWithOpts({ id }) {
		const encodedURL = this.baseAPI + '/' + this.resource + '/' + encodeURIComponent(id);
		return Vue.axios.delete(encodedURL);
	}
}
