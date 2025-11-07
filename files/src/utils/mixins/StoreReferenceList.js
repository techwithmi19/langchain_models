import store from '../../store/store';
import uniqBy from 'lodash-es/uniqBy';

export default {
	methods: {
		getStoreReferenceList(
			storeReferenceName,
			selectedChangeRequest,
			inputEntity,
			parentEntityId,
			parentEntityIdKey,
			currentValue,
			storeReferenceParentKeyValue,
			storeReferenceChildKey,
			crNotRequired,
			idKey = 'id'
		) {
			let values = store.getters['catalog/getStoreReferenceValues'](storeReferenceName).filter(
				(el) => {
					if (storeReferenceChildKey) {
						return storeReferenceParentKeyValue === el[storeReferenceChildKey];
					} else {
						return true;
					}
				}
			);
			return this.getResolvedReferenceList(
				values,
				selectedChangeRequest,
				inputEntity,
				parentEntityId,
				parentEntityIdKey,
				currentValue,
				crNotRequired,
				idKey
			);
		},
		getResolvedReferenceList(
			values,
			selectedChangeRequest,
			inputEntity,
			parentEntityId,
			parentEntityIdKey,
			currentValue,
			crNotRequired,
			idKey = 'id'
		) {
			return uniqBy(
				values
					.filter((el0) => {
						return !el0['deletedTimestamp'];
					})
					.filter((el01) => {
						if (parentEntityId) {
							if (currentValue !== parentEntityIdKey) {
								if (el01.id === parentEntityId) {
									return false;
								}
							}
							return true;
						} else {
							return true;
						}
					})
					.filter((el1) => {
						if (crNotRequired) return true;
						if (
							store.getters['versioning/getChangeRequestById'](el1.changeRequestId).branch.isActive
						) {
							return true;
						} else {
							return !!(
								(selectedChangeRequest && el1.changeRequestId === selectedChangeRequest.id) ||
								(inputEntity && el1.changeRequestId === inputEntity.changeRequestId)
							);
						}
					}),
				idKey
			);
		},
		getStoreReferenceListByFetchMode(
			storeReferenceName,
			selectedFetchMode,
			selectedFetchModeId,
			storeReferenceParentKeyValue,
			storeReferenceChildKey
		) {
			let values = store.getters['catalog/getStoreReferenceValues'](storeReferenceName);
			if (storeReferenceParentKeyValue && storeReferenceChildKey) {
				values = values.filter((el) => {
					return storeReferenceParentKeyValue === el[storeReferenceChildKey];
				});
			}

			let predicate;
			if (!selectedFetchMode) {
				throw 'Fetch mode cannot be recognized';
			}

			let masterPredicate = (el) =>
				store.getters['versioning/getChangeRequestById'](el.changeRequestId).branch.isActive;

			if (selectedFetchMode === 'mergedChangeRequest') {
				predicate = (el) => {
					if (masterPredicate(el)) {
						return true;
					}
					return !!(selectedFetchModeId && el.changeRequestId === selectedFetchModeId);
				};
			} else if (selectedFetchMode === 'mergedBranch') {
				let changeRequestIds = store.getters['versioning/getChangeRequestsByBranchId'](
					selectedFetchModeId
				).map((el) => el.id);
				predicate = (el) => {
					if (masterPredicate(el)) {
						return true;
					}
					return changeRequestIds.includes(el.changeRequestId);
				};
			} else if (selectedFetchMode === 'cr') {
				predicate = (el) => {
					return el.changeRequestId === selectedFetchModeId;
				};
			} else if (selectedFetchMode === 'branch') {
				let changeRequestIds = store.getters['versioning/getChangeRequestsByBranchId'](
					selectedFetchModeId
				).map((el) => el.id);
				predicate = (el) => {
					return changeRequestIds.includes(el.changeRequestId);
				};
			} else if (selectedFetchMode === 'master') {
				predicate = masterPredicate;
			}

			if (predicate) {
				return values.filter((el0) => !el0['deletedTimestamp']).filter(predicate);
			}

			return values;
		},
	},
};
