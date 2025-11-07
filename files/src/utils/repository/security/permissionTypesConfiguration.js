import Vue from 'vue';
import { PIM_SECURITY_API } from '../../../plugins/axios';

const resource = 'configurationPermissionTypes';

export default {
	getAll() {
		let promise = Vue.axios.get(`${PIM_SECURITY_API}/${resource}`);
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
	getMergedByCRId() {
		return this.getAll();
	},
	getReferenceList() {
		return this.getAll();
	},
	getEntireReferenceList() {
		return this.getAll();
	},
	create(payload) {
		let promise = Vue.axios.post(`${PIM_SECURITY_API}/${resource}`, payload);
		return promise;
	},
	update(id, payload) {
		if (payload['createdTimestamp'] != null) delete payload['createdTimestamp'];
		if (payload['uniqueId'] != null) delete payload['uniqueId'];
		let promise = Vue.axios.patch(`${PIM_SECURITY_API}/${resource}/${id}`, payload);
		return promise;
	},
	delete(id) {
		let promise = Vue.axios.delete(`${PIM_SECURITY_API}/${resource}/${id}`);
		return promise;
	},
};
