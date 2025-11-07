import Vue from 'vue';
import { PIM_API } from '../../../../plugins/axios';

const resource = 'config/localeConfiguration';

export default {
	getAll() {
		let promise = Vue.axios.get(`${PIM_API}/${resource}`);
		return promise;
	},
	getMaster() {
		return this.getAll();
	},
	getByChangeRequestId() {
		return this.getAll();
	},
	getByBranchId() {
		return this.getAll();
	},
	getMergedByBranchId() {
		return this.getAll();
	},
	getReferenceList() {
		let promise = Vue.axios.get(`${PIM_API}/${resource}`);
		return promise;
	},
	getEntireReferenceList() {
		let promise = Vue.axios.get(`${PIM_API}/${resource}`);
		return promise;
	},
	create(payload) {
		let promise = Vue.axios.post(`${PIM_API}/${resource}`, payload);
		return promise;
	},
	update(payload) {
		if (payload['createdTimestamp'] != null) delete payload['createdTimestamp'];
		let promise = Vue.axios.patch(`${PIM_API}/${resource}`, payload);
		return promise;
	},
};
