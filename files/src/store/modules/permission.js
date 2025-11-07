import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { isEmpty } from 'lodash-es';
import store from '@/store/store';
import { isAllowedTab } from '@/utils/helpers/compare.helper';
import { ROLE_ID_LIST, ROLE_LIST } from '@/utils/mixins/enums/tmo/common-constants';

const state = { lists: {}, partnerRestrictions: {} };

const getters = {
	isUserAllowedToChangeField: (state) => (form, field, scenario, tab) => {
		const userPermissionForms = state.lists.permissions?.forms;

		if (!isAllowedTab(state.partnerRestrictions?.tabs, tab)) {
			return false;
		}
		if (!userPermissionForms || !userPermissionForms[form]) {
			return false;
		}

		const formModifiers = state.lists.modifiers?.forms;
		if (!formModifiers || !scenario) {
			return userPermissionForms[form].includes(field);
		}

		if (
			userPermissionForms[form].includes(field) &&
			Object.keys(formModifiers[form]).includes(field)
		) {
			return formModifiers[form][field]?.supportedScenarios?.includes(scenario);
		}

		return false;
	},
	isUserAllowedToClickButton: (state) => (button, scenario, tab) => {
		const userPermissionButtons = state.lists.permissions?.buttons;
		if (!isAllowedTab(state.partnerRestrictions?.tabs, tab)) {
			return false;
		}
		if (!userPermissionButtons) {
			return false;
		}

		const buttonModifiers = state.lists.modifiers?.buttons;
		if (!buttonModifiers || !scenario || !Object.keys(buttonModifiers).includes(button)) {
			return userPermissionButtons.includes(button);
		}

		if (userPermissionButtons.includes(button)) {
			if (Array.isArray(scenario)) {
				return scenario.every((scene) =>
					buttonModifiers[button]?.supportedScenarios?.includes(scene)
				);
			}
			return buttonModifiers[button]?.supportedScenarios?.includes(scenario);
		}

		return false;
	},
	isTabAllowed: (state) => (tab) => {
		return isAllowedTab(state.partnerRestrictions?.tabs, tab);
	},
	isUserAllowedToChangeForm: (state) => (form) => {
		return state.lists.permissions?.forms[form]?.length;
	},
	isEditLocked: (state) => {
		return isEmpty(state.lists?.permissions);
	},
	getMainUserRole: (state) => {
		return {
			id: state.lists.roles?.[0],
			name: state.lists.roleNames?.[0],
		};
	},
	getPartnerRestrictionList: (state) => {
		return state.partnerRestrictions;
	},
};

const actions = {
	fetchUserPermission({ commit }) {
		RepositoryFactory.get('repoUser')
			.getUserPermission()
			.then(({ data }) => {
				commit('refreshPermission', data);
				const user = {
					...data,
					authDemoMode: true,
					roles: ['ROLE_PIM-ADMIN'],
					roleIds: data.roles,
					isTaxExemption: data?.roleNames?.includes(ROLE_LIST.PCW_TAX_EXEMPTION),
					isRealTime:
						data?.roleNames?.includes(ROLE_LIST.PCW_NOTIFY_REAL_TIME) ||
						data?.roleNames?.includes(ROLE_LIST.PCW_IMSI_REAL_TIME),
					isSuperUser: data?.roleNames?.includes(ROLE_LIST.PCW_SUPER_USER),
					isTaxUser: data?.roleNames?.includes(ROLE_LIST.PCW_TAX_USER),
					isTaxApprover: data?.roleNames?.includes(ROLE_LIST.PCW_TAX_APPROVER),
					isTaxDeployUser: data?.roleNames?.includes(ROLE_LIST.PCW_TAX_DEPLOY),
					isTaxExemptionDeployUser: data?.roleNames?.includes(ROLE_LIST.PCW_TAX_EXEMPTION_DEPLOY),
					isDeployUser: data?.roleNames?.includes(ROLE_LIST.PCW_DEPLOY_ACCESS),
				};
				store.dispatch('applicationState/setUser', user).then((_) => {});
			});
	},

	fetchPartnerConfiguration({ commit }, partnerId) {
		RepositoryFactory.get('repoChangeRequest')
			.partnerRestrictions()
			.then(({ data }) => {
				const tabRestrictions = data?.restrictions?.find((el) => el.partnerId === partnerId) ?? {};
				commit('setPartners', tabRestrictions);
			});
	},

	clearTabPermissions({ commit }) {
		commit('setPartners', {});
	},

	updatePermission({ commit }, payload) {
		let roleId;
		let isRestrictedUser = false;
		if (payload?.hasOwnProperty('isRestrictedUser')) {
			roleId = payload?.roleId;
			isRestrictedUser = payload?.isRestrictedUser;
		} else {
			roleId = payload;
		}
		RepositoryFactory.get('repoUser')
			.getUserPermissionByRole(roleId)
			.then(({ data }) => {
				if (
					[
						ROLE_ID_LIST.PCW_SUPER_USER,
						ROLE_ID_LIST.PCW_TAX_USER,
						ROLE_ID_LIST.PCW_TAX_APPROVER,
					].includes(roleId) &&
					isRestrictedUser
				) {
					const indMrc = data?.forms?.formPricePlanMrc?.findIndex((item) => item === 'mrc');
					if (data.forms.formPricePlanMrc && indMrc !== -1) {
						data.forms.formPricePlanMrc.splice(indMrc, 1);
					}

					const indAccessFee = data?.forms?.formPricePlanAccess?.findIndex(
						(item) => item === 'accessFee'
					);
					if (data.forms.formPricePlanAccess && indAccessFee !== -1) {
						data.forms.formPricePlanAccess.splice(indAccessFee, 1);
					}
				}
				commit('updatePermission', data);
			});
	},
};

const mutations = {
	refreshPermission(state, payload) {
		state.lists = payload;
	},

	setPartners(state, payload) {
		state.partnerRestrictions = payload;
	},

	updatePermission(state, payload) {
		state.lists.permissions = payload;
	},
};

export default {
	namespaced: true,
	state,
	getters,
	actions,
	mutations,
};
