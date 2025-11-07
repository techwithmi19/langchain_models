import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { createPayload } from '@/components/tmo/change-requests/WizardUtils';
import { CATEGORY_NAMES } from '@/utils/mixins/enums/tmo/change-request-constants';
import { cloneDeep, filter, find, isEmpty } from 'lodash-es';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { PRICE_PLAN_ACTIONS, WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import store from '@/store/store';
import { ROLE_ID_LIST, CATEGORY_ID_LIST } from '@/utils/mixins/enums/tmo/common-constants';

const state = {
	changeRequest: {
		changeSet: [],
	},
	partner: null,
	billing: null,
	currentStep: 1,
	isPricePlan: false,
	saveDraft: false,
	promotionId: null,
	isModifyPromotion: false,
	partnerPricePlan: [],
	crJustDeployed: false,
	loading: {
		changeRequest: false,
		partner: false,
		partnerBilling: false,
		updateChangeRequest: false,
	},
};

const getters = {
	getPartnerBilling: (state) => {
		return state.billing;
	},
	getCurrentPartner: (state) => {
		return state.partner;
	},
	getChangeRequest: (state) => {
		return state.changeRequest;
	},
	getChangeSet: (state) => {
		return state.changeRequest.changeSet ? state.changeRequest.changeSet : [];
	},
	getActionsByName: (state) => (actionName) => {
		return state.changeRequest?.changeSet
			? state.changeRequest?.changeSet
					.filter((item) => item.action === actionName)
					.map((item) => item.payload)
			: [];
	},
	getChangeSetPayloadByActionAndId: (state) => (id, action) => {
		const changeSet = state.changeRequest.changeSet;
		if (changeSet === null || changeSet === undefined) {
			return null;
		}
		return (
			find(changeSet, (el) => el.action === action && el.payload?.id === id)?.payload ||
			cloneDeep({})
		);
	},
	getChangeSetPayloadByActionAndParentId: (state) => (id, action) => {
		const changeSet = state.changeRequest.changeSet;
		if (changeSet === null || changeSet === undefined) {
			return null;
		}
		return (
			filter(changeSet, (el) => el.action === action && el.payload?.parentId === id) ||
			cloneDeep([])
		);
	},
	getChangeSetPayloadsByAction: (state) => (action) => {
		const changeSet = state.changeRequest.changeSet;
		if (changeSet === null || changeSet === undefined) {
			return null;
		}
		return filter(changeSet, (el) => el.action === action).map((el) => el.payload);
	},
	getPostDeploymentDataPayloadsByAction: (state) => (action) => {
		const changeSet = state.changeRequest.changeSet;
		if (changeSet === null || changeSet === undefined) {
			return null;
		}
		return filter(changeSet, (el) => el.action === action).map((el) => ({
			...el.payload,
			postDeploymentData: el.postDeploymentData,
		}));
	},
	getChangeSetPayloadByAction: (state) => (action) => {
		const changeSet = state.changeRequest.changeSet;
		if (changeSet === undefined || changeSet === null) {
			return null;
		}
		return changeSet.find((el) => el.action === action)?.payload || cloneDeep({});
	},
	getUnselectedReports: (state) => () => {
		const changeSet = state.changeRequest.changeSet;
		if (changeSet === undefined || changeSet === null) {
			return null;
		}
		return (
			changeSet.find((el) => el.action === WIZARD_ACTIONS.UPSERT_REPORT)?.unselectedReports ||
			cloneDeep({})
		);
	},
	getChangeSetByActionAndId: (state) => (id, action) => {
		const changeSet = state.changeRequest.changeSet;
		if (changeSet === null || changeSet === undefined) {
			return null;
		}

		return find(changeSet, (el) => el.action === action && el.payload?.id === id);
	},
	getChangeSetById: (state) => (id) => {
		const changeSet = state.changeRequest.changeSet;
		if (changeSet === null || changeSet === undefined) {
			return null;
		}

		return find(changeSet, (el) => el.payload?.id === id);
	},
	getChangeSetByActionAndParam: (state) => (action, param) => {
		const changeSet = state.changeRequest.changeSet;
		if (changeSet === null || changeSet === undefined) {
			return null;
		}

		return filter(
			changeSet,
			(el) => el.action === action && el.payload && el.payload[param.name] === param.value
		);
	},
	hasChangeSetCurrentEntity: (state) => (entityId) => {
		const changeSet = state.changeRequest.changeSet;
		if (changeSet === null || changeSet === undefined) {
			return false;
		}
		return changeSet.some(({ payload }) => payload.id === entityId);
	},
	getAllActionByPricePlanId: (state) => (pricePlanId) => {
		const changeSet = state.changeRequest.changeSet;
		if (changeSet === null || changeSet === undefined) {
			return false;
		}
		return changeSet.filter(({ payload }) => payload.id === pricePlanId).map((el) => el.payload);
	},
	getAllPricePlanPayloads: (state) => {
		const changeSet = state.changeRequest.changeSet;
		if (changeSet === null || changeSet === undefined) {
			return false;
		}
		return changeSet
			.filter(({ action }) => PRICE_PLAN_ACTIONS.includes(action))
			.map((el) => el.payload);
	},
	getIsIotcc: (state) => {
		return state.partner?.partnerCategory?.name === CATEGORY_NAMES.IOTCC;
	},
	getIsNapi: (state) => {
		return state.partner?.partnerCategory?.name === CATEGORY_NAMES.NAPI;
	},
	isDecommissionPartner: (state) => {
		const decommissionAction = state.changeRequest?.changeSet?.find(
			(change) => change.action === WIZARD_ACTIONS.UPSERT_PARTNER_DECOMMISSION
		);

		return decommissionAction?.payload?.decommissionPartner;
	},
	isImsiRealTime: (state) => {
		return state.changeRequest?.crCategory === '9170118119813668200';
	},
	isNotifyUrlRealTime: (state) => {
		return state.changeRequest?.crCategory === '9170118110113668300';
	},
	getCurrentStep: (state) => {
		return state.currentStep;
	},
	getSaveDraft: (state) => {
		return state.saveDraft;
	},
	isPricePlan: (state) => {
		return state.isPricePlan;
	},
	getPromotionId: (state) => {
		return state.promotionId;
	},
	isModifyPromotion: (state) => {
		return state.isModifyPromotion;
	},
	getPartnerPricePlan: (state) => {
		return state.partnerPricePlan;
	},
	isCrJustDeployed: (state) => {
		return state.crJustDeployed;
	},
	getChangeRequestLoading: (state) => state.loading.changeRequest,
	getPartnerInfoLoading: (state) => state.loading.partner,
	getPartnerBillingLoading: (state) => state.loading.partnerBilling,
	getUpdateChangeRequestLoading: (state) => state.loading.updateChangeRequest,
	getStatus: (state) => state.changeRequest.status,
};

const actions = {
	fetchChangeRequestById({ dispatch, commit }, id) {
		let isTaxExemptionUser = store.getters['applicationState/getUser']?.['isTaxExemption'];
		let isRealTimeUser = store.getters['applicationState/getUser']?.['isRealTime'];
		let isSuperUser = store.getters['applicationState/getUser']?.['isSuperUser'];
		let isTaxApprover = store.getters['applicationState/getUser']?.['isTaxApprover'];
		let toggleConfig = store.getters['config/getSystemInfo']?.['toggleInfo']?.['toggleConfig'];
		let isTaxDeployUser = store.getters['applicationState/getUser']?.['isTaxDeployUser'];
		let isTaxExemptionDeployUser =
			store.getters['applicationState/getUser']?.['isTaxExemptionDeployUser'];
		return new Promise((resolve, reject) => {
			commit('setChangeRequestLoading', true);

			RepositoryFactory.get('repoChangeRequest')
				.get(id)
				.then(({ data: changeRequest }) => {
					if (changeRequest.hasOwnProperty('prevChangeSet')) {
						delete changeRequest.prevChangeSet;
					}
					if (changeRequest.hasOwnProperty('rejectSet')) {
						changeRequest.rejectSetData = JSON.parse(changeRequest.rejectSet);
					}
					changeRequest.isTaxExemptionCr = changeRequest?.crCategory === '9172777289813595700';
					changeRequest.isValidUser = true;
					let isTaxExemptionCr =
						changeRequest?.crCategory === CATEGORY_ID_LIST.TAX_EXEMPTION_CATEGORY;
					let isCreatedByTaxUser = changeRequest?.createdByRole?.includes(
						ROLE_ID_LIST.PCW_TAX_USER
					);
					let isCreatedByTaxExemptionUser = changeRequest?.createdByRole?.includes(
						ROLE_ID_LIST.PCW_TAX_EXEMPTION_USER
					);

					changeRequest.isCreatedByTaxUser = isCreatedByTaxUser;
					if ((isSuperUser || isTaxDeployUser || isTaxApprover) && isCreatedByTaxUser) {
						if (isSuperUser || isTaxApprover)
							store.dispatch('permission/updatePermission', {
								roleId: ROLE_ID_LIST.PCW_TAX_USER,
								isRestrictedUser: isCreatedByTaxUser,
							});
						changeRequest.isValidUser = toggleConfig?.find(
							(el) => el?.key === 'wizard.tax.user.create.cr.enabled'
						)?.value;
					} else if (
						(isSuperUser || isTaxExemptionDeployUser || isTaxApprover) &&
						isCreatedByTaxExemptionUser
					) {
						if (isSuperUser || isTaxApprover)
							store.dispatch('permission/updatePermission', {
								roleId: ROLE_ID_LIST.PCW_TAX_EXEMPTION_USER,
								isRestrictedUser: isCreatedByTaxUser,
							});
						changeRequest.isValidUser = toggleConfig?.find(
							(el) => el?.key === 'wizard.tax.exemption.team.create.cr.enabled'
						)?.value;
					} else if (
						(isCreatedByTaxUser || isCreatedByTaxExemptionUser) &&
						!isSuperUser &&
						!isTaxApprover &&
						!changeRequest?.approvalFlag
					) {
						changeRequest.isValidUser = false;
					} else if (
						changeRequest?.approvalFlag !== undefined &&
						(isTaxExemptionUser || isRealTimeUser) &&
						!changeRequest?.approvalFlag
					) {
						changeRequest.isValidUser = false;
					} else if (isTaxExemptionCr && !isTaxExemptionUser) {
						changeRequest.isValidUser = false;
					}

					dispatch(
						'catalog/setContextEntity',
						{
							id: changeRequest.id,
							value: changeRequest,
						},
						{ root: true }
					);
					commit('setChangeRequest', { changeRequest });
					resolve(changeRequest);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
					reject(error);
				})
				.finally(() => {
					commit('setChangeRequestLoading', false);
				});
		});
	},
	fetchPartnerById({ dispatch, commit }, partnerId) {
		return new Promise((resolve, reject) => {
			RepositoryFactory.get('repoPartnerAccount')
				.get(partnerId)
				.then(({ data: partner }) => {
					commit('setCurrentPartner', partner);
					dispatch('fetchPartnerBilling');
					dispatch('offerings/fetchOfferings', partner.id, { root: true });
					dispatch('offerings/fetchPartnerCamelSlo', partner.id, { root: true });
					resolve(partner);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
					reject(error);
				});
		});
	},
	fetchPartnerBilling({ commit, getters }) {
		return new Promise((resolve, reject) => {
			commit('setPartnerBillingLoading', true);

			RepositoryFactory.get('repoPartnerBilling')
				.list({ parentId: getters.getCurrentPartner.id })
				.then(({ data: billing }) => {
					billing.billPeriodCloseDate = billing?.billPeriodCloseDate?.includes('28')
						? '28'
						: billing.billPeriodCloseDate;
					commit('setPartnerBilling', billing);
					resolve(billing);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
					reject(error);
				})
				.finally(() => {
					commit('setPartnerBillingLoading', false);
				});
		});
	},
	fetchOffering(context, { id, deltaData }) {
		return new Promise((resolve, reject) => {
			RepositoryFactory.get('repoTopLevelOffering')
				.get(id)
				.then(({ data: offering }) => {
					resolve(deltaData ? { ...offering, ...deltaData } : offering);
				})
				.catch((error) => {
					this.$emit('global-error', error);
					reject();
				});
		});
	},
	fetchSloOffering(context, { id, deltaData }) {
		return new Promise((resolve, reject) => {
			RepositoryFactory.get('repoSecondLevelOffering')
				.get(id)
				.then(({ data: offering }) => {
					const sloOffering = {
						...offering,
						category: 1,
					};
					resolve(deltaData ? { ...sloOffering, ...deltaData } : sloOffering);
				})
				.catch((error) => {
					this.$emit('global-error', error);
					reject();
				});
		});
	},
	async postChangeRequest({ dispatch, commit, getters }, { entity, id }) {
		let isTaxExemptionUser = store.getters['applicationState/getUser']?.['isTaxExemption'];
		let isRealTimeUser = store.getters['applicationState/getUser']?.['isRealTime'];
		let isSuperUser = store.getters['applicationState/getUser']?.['isSuperUser'];
		let isTaxApprover = store.getters['applicationState/getUser']?.['isTaxApprover'];
		let toggleConfig = store.getters['config/getSystemInfo']?.['toggleInfo']?.['toggleConfig'];
		let isTaxDeployUser = store.getters['applicationState/getUser']?.['isTaxDeployUser'];
		let isTaxExemptionDeployUser =
			store.getters['applicationState/getUser']?.['isTaxExemptionDeployUser'];
		commit('setUpdateChangeRequestLoading', true);
		const idPayload = id ?? (await generateUniqueId());
		return new Promise((resolve, reject) => {
			RepositoryFactory.get('repoChangeRequest')
				.post(createPayload(entity, idPayload))
				.then(({ data: changeRequest }) => {
					if (changeRequest.hasOwnProperty('rejectSet')) {
						changeRequest.rejectSetData = JSON.parse(changeRequest.rejectSet);
					}
					changeRequest.isTaxExemptionCr = changeRequest?.crCategory === '9172777289813595700';
					changeRequest.isValidUser = true;
					let isTaxExemptionCr =
						changeRequest?.crCategory === CATEGORY_ID_LIST.TAX_EXEMPTION_CATEGORY;
					let isCreatedByTaxUser = changeRequest?.createdByRole?.includes(
						ROLE_ID_LIST.PCW_TAX_USER
					);
					let isCreatedByTaxExemptionUser = changeRequest?.createdByRole?.includes(
						ROLE_ID_LIST.PCW_TAX_EXEMPTION_USER
					);

					if ((isSuperUser || isTaxDeployUser || isTaxApprover) && isCreatedByTaxUser) {
						if (isSuperUser || isTaxApprover)
							store.dispatch('permission/updatePermission', {
								roleId: ROLE_ID_LIST.PCW_TAX_USER,
								isRestrictedUser: isCreatedByTaxUser,
							});
						changeRequest.isValidUser = toggleConfig?.find(
							(el) => el?.key === 'wizard.tax.user.create.cr.enabled'
						)?.value;
					} else if (
						(isSuperUser || isTaxExemptionDeployUser || isTaxApprover) &&
						isCreatedByTaxExemptionUser
					) {
						if (isSuperUser || isTaxApprover)
							store.dispatch('permission/updatePermission', {
								roleId: ROLE_ID_LIST.PCW_TAX_EXEMPTION_USER,
								isRestrictedUser: isCreatedByTaxUser,
							});
						changeRequest.isValidUser = toggleConfig?.find(
							(el) => el?.key === 'wizard.tax.exemption.team.create.cr.enabled'
						)?.value;
					} else if (
						(isCreatedByTaxUser || isCreatedByTaxExemptionUser) &&
						!isSuperUser &&
						isTaxApprover &&
						!changeRequest?.approvalFlag
					) {
						changeRequest.isValidUser = false;
					} else if (
						changeRequest?.approvalFlag !== undefined &&
						(isTaxExemptionUser || isRealTimeUser) &&
						!changeRequest?.approvalFlag
					) {
						changeRequest.isValidUser = false;
					} else if (isTaxExemptionCr && !isTaxExemptionUser) {
						changeRequest.isValidUser = false;
					}

					if (isEmpty(getters.getChangeRequest)) {
						dispatch(
							'catalog/setContextEntity',
							{
								id: changeRequest.id,
								value: changeRequest,
							},
							{ root: true }
						);
						EventBus.$emit('global-success', `Change Request is created`);
					} else {
						EventBus.$emit('global-success', `Change Request is updated`);
					}
					commit('setChangeRequest', { changeRequest });
					resolve(changeRequest);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
					reject();
				})
				.finally(() => {
					commit('setUpdateChangeRequestLoading', false);
				});
		});
	},
	postChangeRequestAction(context, { action, id, environmentId }) {
		return new Promise((resolve, reject) => {
			RepositoryFactory.get('repoChangeRequestActions')
				.postAction(action, id, environmentId)
				.then((response) => {
					resolve(response);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
					reject(error);
				});
		});
	},
	addToChangeSet({ commit }, action) {
		commit('pushToChangeSet', action);
	},
	addToChangeSetBulk({ commit }, action) {
		commit('pushToChangeSetBulk', action);
	},
	updateChangeSetAction({ commit }, action) {
		commit('updateAction', action);
	},
	updateBillingAndTaxChangeSetAction({ commit }, action) {
		commit('updateBillingAndTaxAction', action);
	},
	updateSloRateAction({ commit }, action) {
		commit('updateSloRateAction', action);
	},
	updateChangeSetReportAction({ commit }, action) {
		commit('updateReportAction', action);
	},
	updateChangeSetReportActionUnselectedReports({ commit }, action) {
		commit('updateReportActionUnselectedReport', action);
	},
	updateChangeRequest({ commit }, payload) {
		commit('updateChangeRequest', payload);
	},
	deleteChangeSetAction({ commit }, action) {
		commit('deleteAction', action);
	},
	deleteSloRateAction({ commit }, action) {
		commit('deleteSloRateAction', action);
	},
	deleteChangeSetActionBulk({ commit }, items) {
		commit('deleteChangeSetActionBulk', items);
	},
	deleteChangeSetActionPayloadBulk({ commit }, items) {
		commit('deleteChangeSetActionPayloadBulk', items);
	},
	deleteChangeSetSloAction({ commit }, action) {
		commit('deleteSloAction', action);
	},
	deleteChangeSetByAction({ commit }, action) {
		commit('deleteChangeSetByAction', action);
	},
	deleteStandardPricingEntityFromChangeSet({ commit }, data) {
		return new Promise((resolve) => {
			commit('deleteStandardPricingEntity', data);
			resolve();
		});
	},
	setCurrentStep({ commit }, step) {
		commit('setCurrentStep', step);
	},
	setSaveDraft({ commit }, flag) {
		commit('setSaveDraft', flag);
	},
	clearChangeSet({ commit }) {
		commit('clearChangeSet');
	},
	clearChangeRequest({ commit, dispatch }) {
		commit('clearChangeRequest');
		dispatch('setSaveDraft', false);
		dispatch('setCurrentStep', 1);
		dispatch('setPartnerPricePlan', []);
	},
	setIsPricePlan({ commit }, step) {
		commit('setIsPricePlan', step);
	},
	deletePricePlanType({ commit }, action) {
		commit('deletePricePlanType', action);
	},
	setPromotionId({ commit }, step) {
		commit('setPromotionId', step);
	},
	setModifyPromotion({ commit }, step) {
		commit('setModifyPromotion', step);
	},
	setPartnerPricePlan({ commit }, payload) {
		commit('setPartnerPricePlan', payload);
	},
	setCrJustDeployed({ commit }, status) {
		commit('setCrJustDeployed', status);
	},
	setStatus({ commit }, statusId) {
		commit('setStatus', statusId);
	},
};

const mutations = {
	setChangeRequestLoading(state, loading) {
		state.loading = { ...state.loading, changeRequest: loading };
	},
	setPartnerInfoLoading(state, loading) {
		state.loading = { ...state.loading, partner: loading };
	},
	setPartnerBillingLoading(state, loading) {
		state.loading = { ...state.loading, partnerBilling: loading };
	},
	setUpdateChangeRequestLoading(state, loading) {
		state.loading = { ...state.loading, updateChangeRequest: loading };
	},
	setCurrentPartner(state, payload) {
		state.partner = payload;
	},
	setPartnerBilling(state, payload) {
		state.partner.itaPartner = payload?.itaPartner;
		state.billing = payload;
	},
	setChangeRequest(state, { changeRequest }) {
		state.changeRequest = changeRequest;
	},
	updateChangeRequest(state, payload) {
		const changeRequest = JSON.parse(JSON.stringify(state.changeRequest));
		state.changeRequest = { ...changeRequest, ...payload };
	},
	clearCurrentPartner(state) {
		state.partner = null;
	},
	clearChangeRequest(state) {
		state.changeRequest = cloneDeep({ changeSet: [] });
		state.billing = null;
	},
	clearChangeSet(state) {
		if (state.changeRequest.changeSet) {
			state.changeRequest.changeSet = [];
		}
	},
	pushToChangeSetBulk(state, action) {
		if (state.changeRequest.changeSet) {
			state.changeRequest.changeSet.push(...action);
		} else {
			state.changeRequest = {
				...state.changeRequest,
				changeSet: [...action],
			};
		}
	},
	pushToChangeSet(state, action) {
		if (state.changeRequest.changeSet) {
			state.changeRequest.changeSet.push(action);
		} else {
			state.changeRequest = {
				...state.changeRequest,
				changeSet: [action],
			};
		}
	},
	updateAction(state, { action, payload }) {
		state.changeRequest.changeSet = state.changeRequest.changeSet.map((el) => {
			if (el.action === action && el.payload.id === payload.id) {
				return { action: el.action, payload: { ...el.payload, ...payload } };
			}
			return el;
		});
	},
	updateBillingAndTaxAction(state, { action, payload }) {
		state.changeRequest.changeSet = state.changeRequest.changeSet.map((el) => {
			if (el.action === action && el.payload.id === payload.id) {
				return { action: el.action, payload: { ...payload } };
			}
			return el;
		});
	},
	updateSloRateAction(state, { action, payload }) {
		state.changeRequest.changeSet = state.changeRequest.changeSet.map((el) => {
			if (
				el.action === action &&
				el.payload.id === payload.id &&
				el.payload.ppaId === payload.ppaId
			) {
				return { action: el.action, payload: { ...el.payload, ...payload } };
			}
			return el;
		});
	},
	updateReportAction(state, { action, payload }) {
		state.changeRequest.changeSet = state.changeRequest.changeSet.map((el) => {
			if (el.action === action) {
				let newPayload = { action: el.action, payload: [...payload] };

				if (el.unselectedReports?.length) {
					newPayload = { ...newPayload, unselectedReports: [...el.unselectedReports] };
				}

				return newPayload;
			}
			return el;
		});
	},
	updateReportActionUnselectedReport(state, { action, payload }) {
		state.changeRequest.changeSet = state.changeRequest.changeSet.map((el) => {
			if (el.action === action) {
				return { action: el.action, unselectedReports: [...payload], payload: el.payload || [] };
			}
			return el;
		});
	},
	deleteAction(state, { action, id }) {
		state.changeRequest.changeSet = state.changeRequest?.changeSet.filter(
			(item) => !(item.action === action && item.payload.id === id)
		);
	},
	deleteSloRateAction(state, { action, id, ppaId }) {
		state.changeRequest.changeSet = state.changeRequest?.changeSet.filter(
			(item) => !(item.action === action && item.payload.id === id && item.payload.ppaId === ppaId)
		);
	},
	deleteSloAction(state, { action, payload }) {
		state.changeRequest.changeSet = state.changeRequest?.changeSet.filter(
			(item) =>
				!(
					item.action === action &&
					item.payload.id === payload.id &&
					[item.payload.parentProductOfferingId, item.payload.updatedPartnerSlo].includes(
						payload.parentProductOfferingId
					)
				)
		);
	},
	deleteStandardPricingEntity(state, { action, id, entityId, pricingType }) {
		state.changeRequest.changeSet = state.changeRequest.changeSet.map((el) => {
			if (el.action === action && el.payload.id === id) {
				const filteredPricing = el.payload[pricingType].pricing.filter(({ id }) => id !== entityId);
				if (filteredPricing.length === 0) {
					delete el.payload[pricingType];
					return {
						action: el.action,
						payload: {
							...el.payload,
						},
					};
				}
				return {
					action: el.action,
					payload: {
						...el.payload,
						[pricingType]: {
							...el.payload[pricingType],
							pricing: filteredPricing,
						},
					},
				};
			}
			return el;
		});
	},
	deleteChangeSetActionBulk(state, items) {
		state.changeRequest.changeSet = state.changeRequest?.changeSet.filter(
			(item) => !items.some((el) => item.payload.id === el.id)
		);
	},
	deleteChangeSetActionPayloadBulk(state, items) {
		state.changeRequest.changeSet = state.changeRequest?.changeSet.filter(
			(item) => !items.some((el) => item.payload.id === el.payload.id)
		);
	},
	deleteChangeSetByAction(state, action) {
		state.changeRequest.changeSet = state.changeRequest?.changeSet.filter(
			(item) => item.action !== action
		);
	},
	setCurrentStep(state, step) {
		state.currentStep = step;
	},
	setSaveDraft(state, flag) {
		state.saveDraft = flag;
	},
	setIsPricePlan(state, step) {
		state.isPricePlan = step;
	},
	deletePricePlanType(state, { type, id }) {
		const upsertPricePlanIndex = state.changeRequest.changeSet.findIndex(
			(change) => change.action === WIZARD_ACTIONS.UPSERT_PRICE_PLAN && change.payload.id === id
		);

		if (upsertPricePlanIndex > -1) {
			delete state.changeRequest.changeSet[upsertPricePlanIndex].payload[type];
		}
	},
	setPromotionId(state, id) {
		state.promotionId = id;
	},
	setModifyPromotion(state, isModify) {
		state.isModifyPromotion = isModify;
	},
	setPartnerPricePlan(state, payload) {
		state.partnerPricePlan = payload;
	},
	setCrJustDeployed(state, isCrJustDeployed) {
		state.crJustDeployed = isCrJustDeployed;
	},
	setStatus(state, statusId) {
		state.changeRequest.status = statusId;
	},
};

export default {
	namespaced: true,
	state,
	getters,
	actions,
	mutations,
};
