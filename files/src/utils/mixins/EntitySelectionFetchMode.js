import store from '../../store/store';

export default {
	methods: {
		calculateSelectionFetchMode(entity) {
			let changeRequest = store.getters['versioning/getChangeRequestById'](entity.changeRequestId);

			if (entity.version) {
				if (changeRequest.branch.isActive) {
					return {
						selectionFetchMode: 'master',
						selectionFetchModeId: null,
					};
				} else {
					return {
						selectionFetchMode: 'mergedBranch',
						selectionFetchModeId: changeRequest.branchId,
					};
				}
			} else {
				if (changeRequest.branch.isActive) {
					return {
						selectionFetchMode: 'master',
						selectionFetchModeId: null,
					};
				} else {
					return {
						selectionFetchMode: 'mergedBranch',
						selectionFetchModeId: changeRequest.branchId,
					};
				}
			}
		},
		calculateListFetchMode(
			parentEntityId,
			parentEntityChangeRequestId,
			allowAddSubEntityToActiveParent
		) {
			let selectionFetchMode = null;
			let selectionFetchModeId = null;

			if (parentEntityId) {
				if (
					store.getters['versioning/getChangeRequestById'](parentEntityChangeRequestId).branch
						.isActive
				) {
					if (allowAddSubEntityToActiveParent) {
						selectionFetchMode = store.getters['catalog/getFetchMode'];
						selectionFetchModeId = store.getters['catalog/getFetchModeId'];
					} else selectionFetchMode = 'master';
				} else {
					//parent entity is not active yet
					if (store.getters['applicationState/getFeatureState']('isStrictLocks')) {
						selectionFetchMode = 'mergedChangeRequest';
						selectionFetchModeId = parentEntityChangeRequestId;
					} else {
						selectionFetchMode = store.getters['catalog/getFetchMode'];
						selectionFetchModeId = store.getters['catalog/getFetchModeId'];
					}
				}
			} else {
				selectionFetchMode = store.getters['catalog/getFetchMode'];
				selectionFetchModeId = store.getters['catalog/getFetchModeId'];
			}
			return {
				selectionFetchMode: selectionFetchMode,
				selectionFetchModeId: selectionFetchModeId,
			};
		},
		calculateNestedEntitySelectionFetchMode(parentEntity, tree = true) {
			let changeRequest = store.getters['versioning/getChangeRequestById'](
				parentEntity.changeRequestId
			);
			let currentFetchMode = store.getters['catalog/getFetchMode'];
			let currentFetchModeId = store.getters['catalog/getFetchModeId'];
			if (changeRequest.branch.isActive) {
				if (currentFetchMode === 'branch' || currentFetchMode === 'mergedBranch') {
					return {
						selectionFetchMode: 'mergedBranch',
						selectionFetchModeId: currentFetchModeId,
					};
				}
				if (currentFetchMode === 'cr' || currentFetchMode === 'mergedChangeRequest') {
					return {
						selectionFetchMode: 'mergedChangeRequest',
						selectionFetchModeId: currentFetchModeId,
					};
				}
				if (currentFetchMode === 'master') {
					return {
						selectionFetchMode: 'master',
						selectionFetchModeId: null,
					};
				}
				if (!tree) {
					return {
						selectionFetchMode: 'all',
						selectionFetchModeId: null,
					};
				}
				return null; // ALL not supported for tree
			} else {
				return {
					selectionFetchMode: 'mergedBranch',
					selectionFetchModeId: changeRequest.branch.id,
				};
			}
		},
	},
};
