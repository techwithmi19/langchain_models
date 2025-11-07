import Vue from 'vue';
import { PIM_API } from '@/plugins/axios';
import store from '../../../../store/store';
import { RepositoryUtils } from '@/utils/repository/catalog/common/RepositoryUtils';

/* eslint-disable */

const makePath = function (
	parentId,
	resource,
	subResource,
	id,
	pathAppend,
	baseAPI,
	createEditResource
) {
	return RepositoryUtils.makeNestedAPIPath(
		baseAPI,
		parentId,
		resource,
		subResource,
		id,
		pathAppend,
		createEditResource
	);
};

const cleanPayload = function (payload) {
	RepositoryUtils.cleanPayload(payload);
};

const makeAlternateRootPath = function (resource, id, pathAppend, baseAPI) {
	return RepositoryUtils.makeRootAPIPath(baseAPI, resource, id, pathAppend);
};

const makeFilter = function (filter) {
	return RepositoryUtils.makeFilter(filter);
};

const makeShort = function (short) {
	return RepositoryUtils.makeShort(short);
};

export class DynamicNestedEntityRepository {
	constructor({ resource, subResource, createEditResource, baseAPI }) {
		this.resource = resource;
		this.subResource = subResource;
		this.createEditResource = createEditResource;
		this.baseAPI = baseAPI ?? PIM_API;

		if (this.resource === null || this.resource === undefined) {
			throw `Cannot resolve resource for the request of type ${type}`;
		}

		if (this.subResource === null || this.subResource === undefined) {
			throw `Cannot resolve sub-resource for the request of type ${type}`;
		}
	}

	list({
		parentId,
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
	}) {
		let path = makePath(
			parentId,
			this.resource,
			this.subResource,
			null,
			pathAppend,
			this.baseAPI,
			this.createEditResource
		);
		let fm = RepositoryUtils.makeFetchMode(fetchMode, branchId, changeRequestId);
		let fl = makeFilter(filter);
		let st = makeShort(short);
		let pg = RepositoryUtils.makePagination(limit, offset);
		let sort = sortOptions ? `&sort=${encodeURIComponent(sortOptions)}` : '';
		let se = search && search !== '' ? `&search=${search}` : '';

		return Vue.axios.get(`${path}?${fm}${fl}${st}${pg}${se}${sort}`);
	}
	getAll({ parentId, pathAppend, filter }) {
		return this.list({
			parentId: parentId,
			fetchMode: 'all',
			pathAppend: pathAppend,
			filter: filter,
		});
	}
	getByChangeRequestId({ changeRequestId, parentId, pathAppend, filter }) {
		return this.list({
			parentId: parentId,
			fetchMode: 'cr',
			pathAppend: pathAppend,
			changeRequestId: changeRequestId,
			filter: filter,
		});
	}
	getByBranchId({ branchId, parentId, pathAppend, filter }) {
		return this.list({
			parentId: parentId,
			fetchMode: 'branch',
			pathAppend: pathAppend,
			branchId: branchId,
			filter: filter,
		});
	}
	getMergedByBranchId({ branchId, parentId, pathAppend, filter }) {
		return this.list({
			parentId: parentId,
			fetchMode: 'mergedBranch',
			pathAppend: pathAppend,
			branchId: branchId,
			filter: filter,
		});
	}
	getMergedByCRId({ changeRequestId, parentId, pathAppend, filter }) {
		return this.list({
			parentId: parentId,
			fetchMode: 'mergedChangeRequest',
			pathAppend: pathAppend,
			changeRequestId: changeRequestId,
			filter: filter,
		});
	}
	getMaster({ parentId, pathAppend, filter }) {
		return this.list({
			parentId: parentId,
			fetchMode: 'master',
			pathAppend: pathAppend,
			filter: filter,
		});
	}
	getReferenceList({ changeRequestId, parentId, pathAppend, filter }) {
		let path = makePath(parentId, this.resource, this.subResource, null, pathAppend, this.baseAPI);
		let fl = makeFilter(filter);
		if (!parentId) {
			throw new Error('Parent entity is not specified for the requested reference');
		}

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
	get(id, changeRequestId, parentId, merged = true, pathAppend, useCreateEditPath = false) {
		return this.getWithOpts({
			id: id,
			changeRequestId: changeRequestId,
			parentId: parentId,
			merged: merged,
			pathAppend: pathAppend,
			master: false,
			useCreateEditPath: useCreateEditPath,
		});
	}
	getWithOpts({
		id,
		changeRequestId,
		parentId,
		merged = true,
		pathAppend,
		master = false,
		useCreateEditPath = false,
	}) {
		if (!id) {
			throw new Error(
				`Cannot execute GET request due to missing id [${id}] of the requested resource`
			);
		}

		let path;
		if (parentId !== null && parentId !== undefined) {
			if (useCreateEditPath && this.createEditResource) {
				path = makeAlternateRootPath(this.createEditResource, id, pathAppend, this.baseAPI);
			} else {
				path = makePath(parentId, this.resource, this.subResource, id, pathAppend, this.baseAPI);
			}
		} else {
			if (this.createEditResource) {
				path = makeAlternateRootPath(this.createEditResource, id, pathAppend, this.baseAPI);
			} else {
				throw new Error(
					`Cannot execute GET request due to missing parent id [${parentId}] and direct create edit resource of the requested resource with id [${id}]`
				);
			}
		}
		if (changeRequestId != null) {
			if (merged) {
				return Vue.axios.get(`${path}?mergedChangeRequest=${changeRequestId}`);
			} else {
				return Vue.axios.get(`${path}?changeRequest=${changeRequestId}`);
			}
		} else {
			if (master) {
				return Vue.axios.get(`${path}`);
			} else {
				return Vue.axios.get(`${path}?all=true`);
			}
		}
	}
	_getWithDedicatedResource(id, changeRequestId, merged = true, pathAppend, dedicatedResource) {
		let path = makeAlternateRootPath(dedicatedResource, id, pathAppend, this.baseAPI);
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
	create(payload, parentId) {
		return this.createWithOpts({
			parentId: parentId,
			payload: payload,
		});
	}
	createWithOpts({ parentId, payload }) {
		let promise;
		let path;

		if (!parentId && !this.createEditResource) {
			throw new Error(
				`Cannot execute POST request due to missing parent id [${parentId}] and direct create resource of the requested resource with id [${id}]`
			);
		}

		if (this.createEditResource !== null && this.createEditResource !== undefined) {
			path = `${PIM_API}/${this.createEditResource}`;
		} else {
			path = `${PIM_API}/${this.resource}/${parentId}/${this.subResource}`;
		}

		promise = Vue.axios.post(path, payload);

		return promise;
	}
	update(id, payload, parentId) {
		return this.updateWithOpts({
			id: id,
			payload: payload,
			parentId: parentId,
			isRebase: false,
			overrideChangeRequestId: null,
		});
	}
	updateWithOpts({ id, payload, parentId, isRebase, overrideChangeRequestId }) {
		let localPayload = Object.assign({}, payload);
		cleanPayload(localPayload);
		let promise;
		let path;

		if (!id) {
			throw new Error(
				`Cannot execute PATCH request due to missing id [${id}] of the requested resource`
			);
		}

		if (!parentId && !this.createEditResource) {
			throw new Error(
				`Cannot execute PATCH request due to missing parent id [${parentId}] and direct create resource of the requested resource with id [${id}]`
			);
		}

		if (this.createEditResource !== null && this.createEditResource !== undefined) {
			if (parentId) {
				console.warn(
					`Use createEditResource for repo ${this.resource}, ${this.subResource}, ${this.createEditResource} while parentId is present`
				);
			}
			path = `${PIM_API}/${this.createEditResource}/${id}?${isRebase ? 'rebase=true' : ''}${
				overrideChangeRequestId ? '&changeRequest=' + overrideChangeRequestId : ''
			}`;
		} else {
			path = `${PIM_API}/${this.resource}/${parentId}/${this.subResource}/${id}?${
				isRebase ? 'rebase=true' : ''
			}${overrideChangeRequestId ? '&changeRequest=' + overrideChangeRequestId : ''}`;
		}

		promise = Vue.axios.patch(path, localPayload);

		return promise;
	}
	delete(id, parentId) {
		return this.deleteWithOpts({
			id: id,
			parentId: parentId,
			isRebase: false,
			overrideChangeRequestId: null,
		});
	}
	deleteWithOpts({ id, parentId, isRebase, overrideChangeRequestId }) {
		let promise;
		let path;

		if (!id) {
			throw new Error(
				`Cannot execute DELETE request due to missing id [${id}] of the requested resource`
			);
		}

		if (!parentId && !this.createEditResource) {
			throw new Error(
				`Cannot execute DELETE request due to missing parent id [${parentId}] and direct create resource of the requested resource with id [${id}]`
			);
		}

		if (this.createEditResource !== null && this.createEditResource !== undefined) {
			path = `${PIM_API}/${this.createEditResource}/${id}?${isRebase ? 'rebase=true' : ''}${
				overrideChangeRequestId ? '&changeRequest=' + overrideChangeRequestId : ''
			}`;
		} else {
			path = `${PIM_API}/${this.resource}/${parentId}/${this.subResource}/${id}?${
				isRebase ? 'rebase=true' : ''
			}${overrideChangeRequestId ? '&changeRequest=' + overrideChangeRequestId : ''}`;
		}

		promise = Vue.axios.delete(path);

		return promise;
	}
}

export default function (type) {
	return new DynamicNestedEntityRepository(type);
}
