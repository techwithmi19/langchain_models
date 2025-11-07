export const RepositoryUtils = {
	makeFetchMode(fetchMode, branchId, changeRequestId) {
		if (fetchMode === 'all') {
			return 'all=true';
		} else if (fetchMode === 'branch') {
			return `branchId=${branchId}`;
		} else if (fetchMode === 'cr') {
			return `changeRequest=${changeRequestId}`;
		} else if (fetchMode === 'master') {
			return '';
		} else if (fetchMode === 'mergedBranch') {
			return `mergedBranch=${branchId}`;
		} else if (fetchMode === 'mergedChangeRequest') {
			return `mergedChangeRequest=${changeRequestId}`;
		} else {
			throw 'Fetch mode cannot be recognized';
		}
	},
	makeRootAPIPath(api, resource, id, pathAppend) {
		let path = `${api}`;
		path += `/${resource}`;
		path += id ? `/${id}` : ``;
		path += pathAppend ? `/${pathAppend}` : ``;
		return path;
	},
	makeNestedAPIPath(api, parentId, resource, subResource, id, pathAppend, createEditResource) {
		let path = `${api}`;
		if (parentId) {
			path += `/${resource}`;
			path += parentId ? `/${parentId}/${subResource}` : '';
		} else if (createEditResource) {
			path += `/${createEditResource}`;
		} else {
			throw `Cannot generate path for nested API call due to lack of parentId or createEdit (direct) resource for ${api}/${resource}/${parentId}/${subResource}/${id}`;
		}

		path += id ? `/${id}` : ``;
		path += pathAppend ? `/${pathAppend}` : ``;
		return path;
	},
	makeFilter(filter, permanentFilter) {
		filter = filter?.replaceAll('#', '%23');

		if (!filter && !permanentFilter) return '';
		let ff = filter ? `&filter=(${filter})` : '&filter=';
		if (filter && permanentFilter) return `${ff};(${permanentFilter})`;
		if (!filter && permanentFilter) return `${ff}${permanentFilter}`;
		if (filter && !permanentFilter) return `${ff}`;

		//return filter ? `&filter=${filter}` : '';
	},
	makeShort(short) {
		return short ? '&short=true' : '';
	},
	cleanPayload(payload) {
		if (payload?.['createdTimestamp']) delete payload['createdTimestamp'];
		if (payload['changeRequestId'] && !payload['version']) delete payload['changeRequestId'];
		if (payload['version']) delete payload['version'];
		if (payload['uniqueId']) delete payload['uniqueId'];
		if (payload['children'] && Array.isArray(payload['children'])) delete payload['children'];
	},
	makePagination(limit, offset) {
		if (limit !== undefined && offset !== undefined) {
			return `&limit=${limit}&offset=${offset}`;
		} else {
			return '';
		}
	},
};
