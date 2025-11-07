import Vue from 'vue';
import { PIM_API_BULK } from '@/plugins/axios';

const resourceExport = 'export';
const resourceImport = 'import'; //

export default {
	export(payload) {
		let type = Object.keys(payload)[0];
		return Vue.axios.get(`${PIM_API_BULK}/${resourceExport}?${type}=${payload[type]}`, {
			timeout: 0,
		});
	},
	import(payload) {
		return Vue.axios.post(`${PIM_API_BULK}/${resourceImport}`, payload, {
			timeout: 0,
			headers: { 'Content-Type': 'multipart/form-data' },
			transformRequest: [],
		});
	},
};
