import Vue from 'vue';
import { PIM_API, PIM_API_BUSINESS } from '@/plugins/axios';
import store from '@/store/store';
import { RepositoryUtils } from '@/utils/repository/catalog/common/RepositoryUtils';

/* eslint-disable */

const makePath = function (resource, id, pathAppend) {
	return RepositoryUtils.makeRootAPIPath(PIM_API, resource, id, pathAppend);
};

const cleanPayload = function (payload) {
	RepositoryUtils.cleanPayload(payload);
};

const makeFilter = function (filter, permanentFilter) {
	return RepositoryUtils.makeFilter(filter, permanentFilter);
};

const makeShort = function (short) {
	return RepositoryUtils.makeShort(short);
};

export class DynamicRootEntityRepository {
	constructor({ resource, copyResource, permanentFilter } = {}) {
		this.resource = resource;
		this.copyResource = copyResource;
		this.permanentFilter = permanentFilter;

		if (this.resource === null || this.resource === undefined) {
			throw `Cannot resolve resource for the request of type ${type}`;
		}
	}

	list({
		fetchMode,
		branchId,
		changeRequestId,
		pathAppend,
		filter,
		short,
		limit,
		offset,
		search,
		sortOptions,
		id, // Todo: clarify what for is that here?
	}) {
		let path = makePath(this.resource, id, pathAppend, short);
		let fm = RepositoryUtils.makeFetchMode(fetchMode, branchId, changeRequestId);
		let fl = makeFilter(filter, this.permanentFilter);
		let st = makeShort(short);
		let pg = RepositoryUtils.makePagination(limit, offset);
		let sort = sortOptions ? `&sort=${encodeURIComponent(sortOptions)}` : '';
		let se = search && search !== '' ? `&search=${search}` : '';
		// TODO : 9 request come on initialzation : comment for now
		//return Vue.axios.get(`${path}?${fm}${fl}${st}${pg}${se}${sort}`);
		return [];
	}
	getAll({ pathAppend, filter, limit, offset, search, sortOptions } = {}) {
		return this.list({
			fetchMode: 'all',
			pathAppend: pathAppend,
			filter: filter,
			limit: limit,
			offset: offset,
			search: search,
			sortOptions: sortOptions,
		});
	}
	getByChangeRequestId({
		changeRequestId,
		pathAppend,
		filter,
		limit,
		offset,
		search,
		sortOptions,
	} = {}) {
		return this.list({
			fetchMode: 'cr',
			pathAppend: pathAppend,
			filter: filter,
			changeRequestId: changeRequestId,
			limit: limit,
			offset: offset,
			search: search,
			sortOptions: sortOptions,
		});
	}
	getByBranchId({ branchId, pathAppend, filter, limit, offset, search, sortOptions } = {}) {
		return this.list({
			fetchMode: 'branch',
			pathAppend: pathAppend,
			filter: filter,
			branchId: branchId,
			limit: limit,
			offset: offset,
			search: search,
			sortOptions: sortOptions,
		});
	}
	getMergedByBranchId({ branchId, pathAppend, filter, limit, offset, search, sortOptions } = {}) {
		return this.list({
			fetchMode: 'mergedBranch',
			pathAppend: pathAppend,
			filter: filter,
			branchId: branchId,
			limit: limit,
			offset: offset,
			search: search,
			sortOptions: sortOptions,
		});
	}
	getMergedByCRId({
		changeRequestId,
		pathAppend,
		filter,
		limit,
		offset,
		search,
		sortOptions,
	} = {}) {
		return this.list({
			fetchMode: 'mergedChangeRequest',
			pathAppend: pathAppend,
			filter: filter,
			changeRequestId: changeRequestId,
			limit: limit,
			offset: offset,
			search: search,
			sortOptions: sortOptions,
		});
	}
	getMaster({ pathAppend, filter, limit, offset, search, sortOptions } = {}) {
		return this.list({
			fetchMode: 'master',
			pathAppend: pathAppend,
			filter: filter,
			limit: limit,
			offset: offset,
			search: search,
			sortOptions: sortOptions,
		});
	}
	getReferenceList({ changeRequestId, branchId, pathAppend, filter } = {}) {
		let path = makePath(this.resource, null, pathAppend);
		let fl = makeFilter(filter, this.permanentFilter);
		if (changeRequestId) {
			return Vue.axios.get(`${path}?mergedChangeRequest=${changeRequestId}&short=true${fl}`);
		} else if (store.getters['versioning/getSelectedChangeRequest']) {
			// let fetchForBranchId = store.getters['versioning/getSelectedChangeRequest']['branchId'];
			let fetchForCRId = store.getters['versioning/getSelectedChangeRequest']['id'];
			return Vue.axios.get(`${path}?mergedChangeRequest=${fetchForCRId}&short=true${fl}`);
		} else {
			return Vue.axios.get(`${path}?short=true${fl}`);
		}
	}
	getEntireReferenceList({ pathAppend, filter } = { filter: 'deletedTimestamp==null' }) {
		let path = makePath(this.resource, null, pathAppend);
		let fl = makeFilter(filter, this.permanentFilter);
		return Vue.axios.get(`${path}?all=true&short=true${fl}`);
	}
	get(id, changeRequestId, merged = true, pathAppend) {
		return this.getWithOpts({
			id: id,
			changeRequestId: changeRequestId,
			merged: merged,
			pathAppend: pathAppend,
			master: false,
		});
	}
	getWithOpts({ id, changeRequestId, branchId, merged = true, pathAppend, master = false }) {
		if (id !== null && id !== undefined) {
			let path = makePath(this.resource, id, pathAppend);
			if (changeRequestId !== null && changeRequestId !== undefined) {
				if (merged) {
					return Vue.axios.get(`${path}?mergedChangeRequest=${changeRequestId}`);
				} else {
					return Vue.axios.get(`${path}?changeRequest=${changeRequestId}`);
				}
			} else if (branchId !== null && branchId !== undefined) {
				if (merged) {
					return Vue.axios.get(`${path}?mergedBranch=${branchId}`);
				} else {
					return Vue.axios.get(`${path}?branch=${branchId}`);
				}
			} else {
				if (master) {
					return Vue.axios.get(`${path}`);
				} else {
					return Vue.axios.get(`${path}?all=true`);
				}
			}
		} else {
			throw new Error(
				`Cannot execute GET request due to missing id [${id}] of the requested resource`
			);
		}
	}
	_getWithDedicatedResource(id, changeRequestId, merged = true, pathAppend, dedicatedResource) {
		let path = makePath(dedicatedResource, id, pathAppend);
		if (changeRequestId != null) {
			if (merged) {
				return Vue.axios.get(`${path}?mergedChangeRequest=${changeRequestId}`);
			} else {
				return Vue.axios.get(`${path}?changeRequest=${changeRequestId}`);
			}
		} else {
			return Vue.axios.get(`${path}?all=true`);
		}
	}
	create(payload) {
		return this.createWithOpts({ payload: payload });
	}
	createWithOpts({ payload }) {
		if (payload['id'] != null) delete payload['id'];
		return Vue.axios.post(`${PIM_API}/${this.resource}`, payload);
	}
	update(id, payload) {
		return this.updateWithOpts({
			id: id,
			payload: payload,
			isRebase: false,
			overrideChangeRequestId: null,
		});
	}
	updateWithOpts({ id, payload, isRebase, overrideChangeRequestId }) {
		let localPayload = Object.assign({}, payload);
		cleanPayload(localPayload);
		return Vue.axios.patch(
			`${PIM_API}/${this.resource}/${id}?${isRebase ? 'rebase=true' : ''}${
				overrideChangeRequestId ? '&changeRequest=' + overrideChangeRequestId : ''
			}`,
			localPayload
		);
	}
	delete(id) {
		return this.deleteWithOpts({
			id: id,
			isRebase: false,
			overrideChangeRequestId: null,
		});
	}
	deleteWithOpts({ id, isRebase, overrideChangeRequestId }) {
		return Vue.axios.delete(
			`${PIM_API}/${this.resource}/${id}?${isRebase ? 'rebase=true' : ''}${
				overrideChangeRequestId ? '&changeRequest=' + overrideChangeRequestId : ''
			}`
		);
	}
	copy(id, payload) {
		const apiTimeout = store.getters['applicationState/getLongAPICallTimeout'];
		let localPayload = Object.assign({}, payload);
		RepositoryUtils.cleanPayload(localPayload);
		return Vue.axios.post(`${PIM_API_BUSINESS}/${this.copyResource}/${id}/copy`, localPayload, {
			timeout: apiTimeout * 1000,
		});
	}
}

export default function (type) {
	return new DynamicRootEntityRepository(type);
}
