import Vue from 'vue';
import { PIM_API_BULK } from '../../../../plugins/axios';
import store from '@/store/store';

const resource = 'localization';

export default {
	getAll() {
		const apiTimeout = store.getters['applicationState/getLongAPICallTimeout'];
		let promise = Vue.axios.get(`${PIM_API_BULK}/${resource}?all=true`, {
			timeout: apiTimeout * 1000,
			responseType: 'blob',
		});
		return promise;
	},
	getMaster() {
		const apiTimeout = store.getters['applicationState/getLongAPICallTimeout'];
		let promise = Vue.axios.get(`${PIM_API_BULK}/${resource}`, {
			timeout: apiTimeout * 1000,
			responseType: 'blob',
		});
		return promise;
	},
	getByChangeRequestId(changeRequestId) {
		const apiTimeout = store.getters['applicationState/getLongAPICallTimeout'];
		return Vue.axios.get(`${PIM_API_BULK}/${resource}?changeRequest=${changeRequestId}`, {
			timeout: apiTimeout * 1000,
			responseType: 'blob',
		});
	},
	getByBranchId(branchId) {
		const apiTimeout = store.getters['applicationState/getLongAPICallTimeout'];
		return Vue.axios.get(`${PIM_API_BULK}/${resource}?branchId=${branchId}`, {
			timeout: apiTimeout * 1000,
			responseType: 'blob',
		});
	},
	getMergedByCRId(changeRequestId) {
		const apiTimeout = store.getters['applicationState/getLongAPICallTimeout'];
		return Vue.axios.get(`${PIM_API_BULK}/${resource}?mergedChangeRequest=${changeRequestId}`, {
			timeout: apiTimeout * 1000,
			responseType: 'blob',
		});
	},
	getMergedByBranchId(branchId) {
		const apiTimeout = store.getters['applicationState/getLongAPICallTimeout'];
		return Vue.axios.get(`${PIM_API_BULK}/${resource}?mergedBranch=${branchId}`, {
			timeout: apiTimeout * 1000,
			responseType: 'blob',
		});
	},
	upload(form) {
		const apiTimeout = store.getters['applicationState/getLongAPICallTimeout'];
		let promise = Vue.axios.patch(`${PIM_API_BULK}/${resource}`, form, {
			headers: { 'Content-Type': 'multipart/form-data' },
			transformRequest: [],
			responseType: 'blob',
			timeout: apiTimeout * 1000,
		});
		return promise;
	},
};
