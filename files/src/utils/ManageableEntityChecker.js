import store from '@/store/store';

//const vm = window.$app;

export const ManageableEntityChecker = {
	checkEntityManageable(entity, action, args) {
		const vm = window.$app;
		let isManageable = false;
		let message = 'Unknown Exception';

		let selectedCR = store.getters['versioning/getSelectedChangeRequest'];

		if (selectedCR) {
			//CR is selected
			if (!selectedCR.branch.isActive) {
				//Selected CR is in inactive branch
				// check branch status
				let branchStatus = store.getters['versioning/getBranchStatus'](selectedCR.branch.status);
				if (branchStatus && !branchStatus.isItemsEditable) {
					return { message: vm.$t('app.error.ENTITY_NOT_EDITABLE'), isManageable: false };
				}
				if (entity) {
					if (!entity['changeRequestId']) {
						//No Version entity
						return { message: 'ERROR: No Version entity - to be manageable', isManageable: true };
					} else {
						let entityCR = store.getters['versioning/getChangeRequestById'](entity.changeRequestId);

						//Version entity
						if (!entity['version']) {
							//Immutable entity
							if (entityCR.branch.isActive) {
								//Immutable entity is active
								return { message: vm.$t('app.error.ENTITY_IS_ACTIVE'), isManageable: false };
							} else {
								if (entity['changeRequestId'] === selectedCR.id) {
									//Immutable inactive entity is being changed in it's CR
									message =
										"ERROR: Immutable inactive entity is being changed in it's Change Request - to be manageable";
									isManageable = true;
								} else {
									//Immutable inactive entity is being changed out of it's CR
									return {
										message: vm.$t('app.error.ENTITY_BELONGS_TO_ANOTHER_CHANGE_REQUEST'),
										isManageable: false,
									};
								}
							}
						} else {
							//Temporal entity
							if (args?.temporalCustomEntityEditing) {
								if (entityCR.branch.isActive) {
									return {
										message: 'ERROR: Temporal entity cannot be modified using standard operation',
										isManageable: false,
									};
								}
							} else {
								if (entity['version'] < 1) {
									return {
										message: 'Temporal entity cannot be changed',
										isManageable: false,
									};
								}

								if (
									action === 'delete' &&
									args?.temporalEntityAllowDeleteOnlyFirstVersion &&
									((entity['version'] && entity['version'] !== 1) ||
										entity['changeRequestId'] !== selectedCR.id)
								) {
									return {
										message:
											'Temporal entity can be deleted in Change Request where it was created',
										isManageable: false,
									};
								}

								let strictLocks =
									store.getters['applicationState/getFeatureState']('isStrictLocks');

								if (
									!entityCR.branch.isActive &&
									entity['changeRequestId'] !== selectedCR.id &&
									entity['version'] === 1
								) {
									return {
										message:
											'Temporal entity cannot be changed in the different Change Request from the one it belongs to',
										isManageable: false,
									};
								}

								if (
									entity['lockedByChangeRequestId'] &&
									entity['lockedByChangeRequestId'] !== selectedCR.id
								) {
									if (strictLocks) {
										return {
											message: 'Temporal entity locked by another Change Request',
											isManageable: false,
										};
									} else {
										let lockChangeRequest = store.getters['versioning/getChangeRequestById'](
											entity['lockedByChangeRequestId']
										);

										let allowParallel = store.getters['config/getDefaultConfigurationValueByName'](
											'allowParallelChangesInDifferentCrs'
										);

										if (
											selectedCR.branch.id === lockChangeRequest.branch.id &&
											allowParallel !== 'Enabled'
										) {
											return {
												message:
													'Temporal entity is already being changed in another Change Request of the same Branch',
												isManageable: false,
											};
										}
									}
								}
							}

							return { message: 'ERROR: Temporal entity - to be manageable', isManageable: true };
						}
					}
				} else {
					return { message: 'ERROR: No entity specified', isManageable: false };
				}
			} else {
				//Selected CR is in active branch
				return {
					message: vm.$t('app.error.SELECTED_CHANGE_REQUEST_IS_ACTIVE'),
					isManageable: false,
				};
			}
		} else {
			//CR is not selected
			isManageable = true;
		}

		return {
			isManageable: isManageable,
			message: message,
		};
	},
	getEntityChangeRequest(entity, entityChangeRequestId) {
		if (entity) return store.getters['versioning/getChangeRequestById'](entity.changeRequestId);
		if (entityChangeRequestId)
			return store.getters['versioning/getChangeRequestById'](entityChangeRequestId);

		return null;
	},
	checkEntityCreationAvailability({
		parentEntity,
		parentEntityChangeRequestId,
		isCheckParentLock = true,
		allowAddSubEntityToActiveParent = false,
	}) {
		const vm = window.$app;
		let selectedChangeRequest = store.getters['versioning/getSelectedChangeRequest'];
		if (!selectedChangeRequest) {
			// TODO: TMO does not support it
			return { message: '', isDisabled: false };
		}
		// selected cr is active
		let branchStatus = store.getters['versioning/getBranchStatus'](
			selectedChangeRequest.branch.status
		);
		if (!branchStatus['isItemsEditable']) {
			return { message: vm.$t('app.error.ENTITY_NOT_EDITABLE'), isDisabled: true };
		}
		if (selectedChangeRequest.branch.isActive)
			return {
				message: vm.$t('app.error.SELECTED_CHANGE_REQUEST_IS_ACTIVE'),
				isDisabled: true,
			};

		// parent entity locked by another cr & check parent lock flag enabled
		let strictLocks = store.getters['applicationState/getFeatureState']('isStrictLocks');
		if (
			parentEntity &&
			parentEntity['lockedByChangeRequestId'] &&
			parentEntity['lockedByChangeRequestId'] !== selectedChangeRequest.id &&
			isCheckParentLock &&
			strictLocks
		)
			return { message: vm.$t('app.error.ENTITY_IS_LOCKED'), isDisabled: true };

		let computedParentEntityChangeRequest = this.getEntityChangeRequest(
			parentEntity,
			parentEntityChangeRequestId
		);
		//parent exists, parent not active, cr != parent cr
		if (
			((parentEntity || parentEntityChangeRequestId) &&
				!computedParentEntityChangeRequest.branch.isActive &&
				selectedChangeRequest.id !== computedParentEntityChangeRequest.id &&
				strictLocks) ||
			((parentEntity || parentEntityChangeRequestId) &&
				!computedParentEntityChangeRequest.branch.isActive &&
				selectedChangeRequest.id !== computedParentEntityChangeRequest.id &&
				(parentEntity.version === 1 ||
					parentEntity.version === null ||
					parentEntity.version === undefined))
		) {
			return {
				message: `${vm.$t('app.error.ENTITY_PARENT_BELONGS_TO_ANOTHER_CHANGE_REQUEST')} ${
					computedParentEntityChangeRequest.name
				}`,
				isDisabled: true,
			};
		}

		//this is a temporal entity and it was activated in previous CR
		if (
			!allowAddSubEntityToActiveParent &&
			parentEntity &&
			parentEntity.version &&
			parentEntity.version !== 1
		) {
			return {
				message: vm.$t('app.error.ENTITY_TEMPORAL_PARENT_IS_ACTIVE'),
				isDisabled: true,
			};
		}

		//active parent and not allowed add a child
		if (
			(parentEntity || parentEntityChangeRequestId) &&
			!allowAddSubEntityToActiveParent &&
			computedParentEntityChangeRequest.branch.isActive
		) {
			return { message: vm.$t('app.error.ENTITY_PARENT_IS_ACTIVE'), isDisabled: true };
		}
		return { message: '', isDisabled: false };
	},
};
