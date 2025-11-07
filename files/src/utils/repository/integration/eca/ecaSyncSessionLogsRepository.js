import { BRCI_API } from '@/plugins/axios';
import Vue from 'vue';

const resource = 'troubleshooting';
const subResource = 'log';

const url = `${BRCI_API}/${resource}`;

export default {
	getAll(sessionId) {
		return Vue.axios.get(`${url}/${sessionId}/${subResource}`);
	},
	getEntireReferenceList(sessionId) {
		return Vue.axios.get(`${url}/${sessionId}/${subResource}?short=true`);
	},
	get(id, sessionId) {
		return Vue.axios.get(`${url}/${sessionId}/${subResource}/${id}`);
	},
	getReference(id, sessionId) {
		return Vue.axios.get(`${url}/${sessionId}/${subResource}/${id}?short=true`);
	},
	create(payload, sessionId) {
		return Vue.axios.post(`${url}/${sessionId}/${subResource}`, payload);
	},
	update(id, payload, sessionId) {
		return Vue.axios.post(`${url}/${sessionId}/${subResource}/${id}`, payload);
	},
	delete(id, sessionId) {
		return Vue.axios.get(`${url}/${sessionId}/${subResource}/${id}`);
	},
	logFormatted(sessionId) {
		return Vue.axios.get(`${url}/${sessionId}/${subResource}/formatted`);
	},
};
