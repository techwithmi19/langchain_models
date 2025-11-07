import { RepositoryFactory } from './RepositoryFactory';
import { DynamicRootEntityRepository } from '@/utils/repository/catalog/common/dynamicRootEntityRepository';
import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';
import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import logger from '@/utils/logger';
import { DynamicTMOEntityRepository } from '@/utils/repository/catalog/common/dynamicTMOEntityRepository';

export const globalFetchMixin = {
	methods: {
		globalFetch: function (
			repositoryName,
			fetchMode,
			fetchId,
			parentId,
			pathAppend,
			filter,
			shortDynamic,
			limit,
			offset,
			search,
			sortOptions
		) {
			let EntityRepository = RepositoryFactory.get(repositoryName);

			let isDynamic =
				DynamicRootEntityRepository.prototype.isPrototypeOf(EntityRepository) ||
				DynamicNestedEntityRepository.prototype.isPrototypeOf(EntityRepository) ||
				DynamicNonVersionRootEntityRepository.prototype.isPrototypeOf(EntityRepository) ||
				DynamicTMOEntityRepository.prototype.isPrototypeOf(EntityRepository);

			if (isDynamic) {
				let params = {};
				if (pathAppend) params['pathAppend'] = pathAppend;
				if (filter) params['filter'] = filter;
				if (parentId) params['parentId'] = parentId;
				if (fetchMode) params['fetchMode'] = fetchMode;
				if (['branch', 'mergedBranch'].includes(fetchMode)) {
					params['branchId'] = fetchId;
				}
				if (['cr', 'mergedChangeRequest'].includes(fetchMode)) {
					params['changeRequestId'] = fetchId;
				}
				if (shortDynamic != null) params['short'] = shortDynamic;

				if (limit != null) params['limit'] = limit;
				if (offset != null) params['offset'] = offset;
				if (search != null && search !== '') params['search'] = search;
				if (sortOptions != null) params['sortOptions'] = sortOptions;

				return EntityRepository.list(params);
			} else {
				if (parentId) {
					if (fetchMode === 'all') {
						return EntityRepository.getAll(parentId, pathAppend);
					} else if (fetchMode === 'branch') {
						return EntityRepository.getByBranchId(fetchId, parentId, pathAppend);
					} else if (fetchMode === 'cr') {
						return EntityRepository.getByChangeRequestId(fetchId, parentId, pathAppend);
					} else if (fetchMode === 'master') {
						return EntityRepository.getMaster(parentId, pathAppend);
					} else if (fetchMode === 'mergedBranch') {
						return EntityRepository.getMergedByBranchId(fetchId, parentId, pathAppend);
					} else if (fetchMode === 'mergedChangeRequest') {
						return EntityRepository.getMergedByCRId(fetchId, parentId, pathAppend);
					} else {
						throw 'Fetch mode cannot be recognized';
					}
				} else {
					if (fetchMode === 'all') {
						return EntityRepository.getAll(pathAppend);
					} else if (fetchMode === 'branch') {
						return EntityRepository.getByBranchId(fetchId, pathAppend);
					} else if (fetchMode === 'cr') {
						return EntityRepository.getByChangeRequestId(fetchId, pathAppend);
					} else if (fetchMode === 'master') {
						return EntityRepository.getMaster(pathAppend);
					} else if (fetchMode === 'mergedBranch') {
						return EntityRepository.getMergedByBranchId(fetchId, pathAppend);
					} else if (fetchMode === 'mergedChangeRequest') {
						return EntityRepository.getMergedByCRId(fetchId, pathAppend);
					} else {
						throw 'Fetch mode cannot be recognized';
					}
				}
			}
		},
		globalFetchWithParams: function (params) {
			return GlobalFetch.globalFetchWithParams(params);
		},
		globalFetchByIdWithParams: function (params) {
			return GlobalFetch.globalFetchByIdWithParams(params);
		},
	},
};

export const GlobalFetch = {
	globalFetchWithParams: ({
		repositoryName,
		fetchMode,
		fetchId,
		parentId,
		pathAppend,
		filter,
		shortDynamic,
		limit,
		offset,
		search,
		sortOptions,
	}) => {
		let EntityRepository = RepositoryFactory.get(repositoryName);

		let isDynamic =
			DynamicRootEntityRepository.prototype.isPrototypeOf(EntityRepository) ||
			DynamicNestedEntityRepository.prototype.isPrototypeOf(EntityRepository) ||
			DynamicNonVersionRootEntityRepository.prototype.isPrototypeOf(EntityRepository);

		if (isDynamic) {
			let params = {};
			if (pathAppend) params['pathAppend'] = pathAppend;
			if (filter) params['filter'] = filter;
			if (parentId) params['parentId'] = parentId;
			if (fetchMode) params['fetchMode'] = fetchMode;
			if (['branch', 'mergedBranch'].includes(fetchMode)) {
				params['branchId'] = fetchId;
			}
			if (['cr', 'mergedChangeRequest'].includes(fetchMode)) {
				params['changeRequestId'] = fetchId;
			}
			if (shortDynamic != null) params['short'] = shortDynamic;

			if (limit != null) params['limit'] = limit;
			if (offset != null) params['offset'] = offset;
			if (search != null) params['search'] = search;
			if (sortOptions != null) params['sortOptions'] = sortOptions;

			return EntityRepository.list(params);
		} else {
			if (parentId) {
				if (fetchMode === 'all') {
					return EntityRepository.getAll(parentId, pathAppend);
				} else if (fetchMode === 'branch') {
					return EntityRepository.getByBranchId(fetchId, parentId, pathAppend);
				} else if (fetchMode === 'cr') {
					return EntityRepository.getByChangeRequestId(fetchId, parentId, pathAppend);
				} else if (fetchMode === 'master') {
					return EntityRepository.getMaster(parentId, pathAppend);
				} else if (fetchMode === 'mergedBranch') {
					return EntityRepository.getMergedByBranchId(fetchId, parentId, pathAppend);
				} else if (fetchMode === 'mergedChangeRequest') {
					return EntityRepository.getMergedByCRId(fetchId, parentId, pathAppend);
				} else {
					throw 'Fetch mode cannot be recognized';
				}
			} else {
				if (fetchMode === 'all') {
					return EntityRepository.getAll(pathAppend);
				} else if (fetchMode === 'branch') {
					return EntityRepository.getByBranchId(fetchId, pathAppend);
				} else if (fetchMode === 'cr') {
					return EntityRepository.getByChangeRequestId(fetchId, pathAppend);
				} else if (fetchMode === 'master') {
					return EntityRepository.getMaster(pathAppend);
				} else if (fetchMode === 'mergedBranch') {
					return EntityRepository.getMergedByBranchId(fetchId, pathAppend);
				} else if (fetchMode === 'mergedChangeRequest') {
					return EntityRepository.getMergedByCRId(fetchId, pathAppend);
				} else {
					throw 'Fetch mode cannot be recognized';
				}
			}
		}
	},
	globalFetchByIdWithParams: ({
		id,
		repositoryName,
		fetchMode,
		fetchId,
		parentId,
		pathAppend,
		filter,
		shortDynamic,
		limit,
		offset,
		search,
		sortOptions,
	}) => {
		let EntityRepository = RepositoryFactory.get(repositoryName);

		let isDynamic =
			DynamicRootEntityRepository.prototype.isPrototypeOf(EntityRepository) ||
			DynamicNestedEntityRepository.prototype.isPrototypeOf(EntityRepository) ||
			DynamicNonVersionRootEntityRepository.prototype.isPrototypeOf(EntityRepository);

		if (isDynamic) {
			let params = {
				id: id,
				parentId: parentId,
			};

			if (fetchMode === 'branch' || fetchMode === 'mergedBranch') {
				params = {
					...params,
					merged: true,
					branchId: fetchId,
				};
			} else if (fetchMode === 'cr' || fetchMode === 'mergedChangeRequest') {
				params = {
					...params,
					merged: true,
					changeRequestId: fetchId,
				};
			} else if (fetchMode === 'master') {
				params = {
					...params,
					master: true,
				};
			} else {
				params = {
					...params,
					master: true,
				};
			}

			return EntityRepository.getWithOpts(params);
		} else {
			logger.error('Global fetch. Non dynamic repositories are not supported');
			throw new Error('Global fetch. Non dynamic repositories are not supported');
		}
	},
};
