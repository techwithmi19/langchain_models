import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import cloneDeep from 'lodash-es/cloneDeep';

const state = {
	branchId: null,
	changeRequests: [],
	branches: [],
	selectedChangeRequest: null,
	masterRevisions: [],
	branchStatuses: [],
	branchStatusTransitions: [],
	validationStatus: [],
};

const mockFinalBranch = {
	name: 'Activated',
	isActive: true,
	isMock: true,
	status: 'Active',
	masterRevision: '-',
};
const mockFinalChangeRequest = {
	name: 'Activated',
	isMock: true,
	branch: mockFinalBranch,
};

const getters = {
	getMasterRevisions: (state) => {
		return state.masterRevisions;
	},
	getLastMasterRevision: (state) => {
		return state.masterRevisions?.[0];
	},
	getBranches: (state) => {
		return state.branches;
	},
	getBranchById: (state) => (id) => {
		const branch = state.branches.find((value) => {
			return value.id === id;
		});
		return branch ? branch : Object.assign(mockFinalBranch, { id: id });
	},
	getChangeRequests: (state) => {
		return state.changeRequests;
	},
	getChangeRequestById: (state) => (id) => {
		let cr = state.changeRequests.find((value) => {
			return value.id === id;
		});
		return cr ? cr : Object.assign(mockFinalChangeRequest, { id: id });
	},
	getSelectedChangeRequest: (state) => {
		if (state.selectedChangeRequest != null) {
			return state.selectedChangeRequest;
		} else {
			return null;
		}
	},
	getSelectedChangeRequestId: (state) => {
		if (state.selectedChangeRequest != null) {
			return state.selectedChangeRequest.id;
		} else {
			return null;
		}
	},
	getBranchStatuses: (state) => {
		return state.branchStatuses;
	},
	getBranchStatus: (state) => (name) => {
		return state.branchStatuses.find((value) => {
			return value.name === name;
		});
	},
	getBranchStatusTransitions: (state) => {
		return state.branchStatusTransitions;
	},
	getBranchStatusTransition: (state) => (id) => {
		return state.branchStatusTransitions.find((value) => {
			return value.id === id;
		});
	},
	getChangeRequestsByBranchId: (state) => (id) => {
		return state.changeRequests.filter((el) => el.branchId === id);
	},
	getValidationStatus: (state) => {
		return state.validationStatus;
	},
	getValidationStatusById: (state) => (id) => {
		return state.validationStatus?.find((el) => el.branchId === id);
	},
};

const actions = {
	// Todo: moved to sync functions to let application wait for necessary data to be loaded
	async refreshVersioning({ commit, getters }) {
		/*await Promise.all([
			RepositoryFactory.get('repoMasterRevision').list({
				limit: 5,
				offset: 0,
				sortOptions: '-revision',
			}),
			RepositoryFactory.get('repoBranch').listOpen(),
			RepositoryFactory.get('repoChangeRequest').listOpen(),
		]).then(([masterRevisionResponse, branchResponse, changeRequestResponse]) => {
			commit('refreshMasterRevisions', masterRevisionResponse.data);

			let branches = [];

			for (const branch of branchResponse.data) {
				branch['isActive'] = branch.status === 'Active';
				branches.push(branch);
			}

			commit('refreshBranches', branches);

			let crs = [];

			for (const cr of changeRequestResponse.data) {
				cr['branch'] = getters.getBranchById(cr.branchId);
				crs.push(cr);
			}

			commit('refreshChangeRequests', crs);
		});*/
	},
	async refreshMasterRevisions({ commit }) {
		/*let promise = RepositoryFactory.get('repoMasterRevision').list({
			limit: 5,
			offset: 0,
			sortOptions: '-revision',
		});

		await promise.then((response) => {
			commit('refreshMasterRevisions', response.data);
		});*/
	},
	async refreshBranches({ commit, getters }) {
		/*let promise = RepositoryFactory.get('repoBranch').listOpen();

		await promise.then((response) => {
			let result = [];

			for (const val of response.data) {
				val['isActive'] = val.status === 'Active';
				result.push(val);
			}

			commit('refreshBranches', result);
		});*/
	},
	async refreshChangeRequests({ commit, getters }) {
		/*let promise = RepositoryFactory.get('repoChangeRequest').listOpen();

		await promise.then((response) => {
			let result = [];

			for (const val of response.data) {
				val['branch'] = getters.getBranchById(val.branchId);
				result.push(val);
			}

			commit('refreshChangeRequests', result);
		});*/
	},
	async refreshBranchStatuses({ commit }) {
		// Todo: Move to catalog
		/*let promise = RepositoryFactory.get('repoBranchStatus').getAll();
		await promise.then((response) => {
			commit('refreshBranchStatuses', response.data);
		});*/
	},
	async refreshBranchStatusTransitions({ commit }) {
		// Todo: Move to catalog
		/*let promise = RepositoryFactory.get('repoBranchStatusTransition').getAll();
		await promise.then((response) => {
			commit('refreshBranchStatusTransitions', response.data);
		});*/
	},
	selectChangeRequest({ commit }, changeRequestId) {
		commit('selectChangeRequest', changeRequestId);
		localStorage.setItem('versioning/selectChangeRequest', changeRequestId);
	},
	deselectChangeRequest({ commit }) {
		commit('deselectChangeRequest');
		localStorage.removeItem('versioning/selectChangeRequest');
	},
	createChangeRequest({ commit, dispatch }, changeRequest) {
		return RepositoryFactory.get('repoChangeRequest').createWithOpts({
			payload: changeRequest,
		});
	},
	updateChangeRequest({ state, commit, dispatch }, changeRequest) {
		let branch = state.branches.find((branch) => branch.id === changeRequest.branchId);
		if (branch.isActive || branch.status === 'Rejected') {
			delete changeRequest['branchId'];
		}
		delete changeRequest['branch'];
		delete changeRequest['master'];
		delete changeRequest['uniqueId'];

		return RepositoryFactory.get('repoChangeRequest').updateWithOpts({
			id: changeRequest.id,
			payload: changeRequest,
		});
	},
	createBranch({ commit, dispatch }, branch) {
		return RepositoryFactory.get('repoBranch').createWithOpts({
			payload: branch,
		});
	},
	updateBranch({ commit, dispatch }, branch) {
		delete branch['isActive'];
		delete branch['uniqueId'];
		return RepositoryFactory.get('repoBranch').updateWithOpts({
			id: branch.id,
			payload: branch,
		});
	},
	setValidationStatus({ commit }, payload) {
		commit('setValidationStatus', payload);
	},
	removeValidationStatus({ commit }, branchId) {
		commit('removeValidationStatus', branchId);
	},
	purgeValidationStatus({ commit }) {
		commit('purgeValidationStatus');
	},
};

const mutations = {
	refreshMasterRevisions(state, masterRevisions) {
		state.masterRevisions = masterRevisions;
	},
	refreshBranches(state, branches) {
		state.branches = branches;
	},
	refreshChangeRequests(state, changeRequests) {
		state.changeRequests = changeRequests;
	},
	refreshBranchStatuses(state, payload) {
		state.branchStatuses = payload;
	},
	refreshBranchStatusTransitions(state, payload) {
		state.branchStatusTransitions = payload;
	},
	selectChangeRequest(state, changeRequestId) {
		state.selectedChangeRequest = cloneDeep(
			state.changeRequests.filter(function (el) {
				return el.id === changeRequestId;
			})[0]
		);
	},
	deselectChangeRequest(state) {
		state.selectedChangeRequest = null;
	},
	setValidationStatus(state, payload) {
		state.validationStatus = state.validationStatus.filter(
			(el) => el.branchId !== payload.branchId
		);
		state.validationStatus.push(payload);
	},
	removeValidationStatus(state, branchId) {
		state.validationStatus = state.validationStatus.filter((el) => el.branchId !== branchId);
	},
	purgeValidationStatus(state) {
		state.validationStatus = [];
	},
};

export default {
	namespaced: true,
	state,
	getters,
	actions,
	mutations,
};
