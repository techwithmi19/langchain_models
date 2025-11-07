import { BRCI_API } from '@/plugins/axios';
import Vue from 'vue';

const resource = 'troubleshooting';
const subResource = 'session';

const url = `${BRCI_API}/${resource}`;

export default {
	getAll(branchId) {
		return Vue.axios.get(`${url}/${branchId}/${subResource}`);
	},
	getEntireReferenceList(branchId) {
		return Vue.axios.get(`${url}/${branchId}/${subResource}?short=true`);
	},
	get(id, branchId) {
		return Vue.axios.get(`${url}/${branchId}/${subResource}/${id}`);
	},
	getReference(id, branchId) {
		return Vue.axios.get(`${url}/${branchId}/${subResource}/${id}?short=true`);
	},
	create(payload, branchId) {
		return Vue.axios.post(`${url}/${branchId}/${subResource}`, payload);
	},
	update(id, payload, branchId) {
		return Vue.axios.post(`${url}/${branchId}/${subResource}/${id}`, payload);
	},
	delete(id, branchId) {
		return Vue.axios.get(`${url}/${branchId}/${subResource}/${id}`);
	},
	getBillingRequest(id, branchId) {
		return Vue.axios.get(`${url}/${branchId}/${subResource}/${id}/billingRequest`);
	},
	getBillingSnapshot(id, branchId) {
		return Vue.axios.get(`${url}/${branchId}/${subResource}/${id}/billingSnapshot`);
	},
	getLatestSession(branchId, sessionType) {
		return Vue.axios.get(`${url}/${branchId}/${subResource}/${sessionType}/latestSession`);
	},
};
