import Vue from 'vue';
import { PIM_API_BULK } from '@/plugins/axios';

const resource = 'loader/marketingEnrichmentSpec';
const subResource = 'configuration';
const uploadResource = 'marketingEnrichment';

export default {
	getAll(parentId) {
		return Vue.axios.get(`${PIM_API_BULK}/${resource}/${parentId}/${subResource}?all=true`);
	},
	getByChangeRequestId(changeRequestId, parentId) {
		return Vue.axios.get(
			`${PIM_API_BULK}/${resource}/${parentId}/${subResource}?changeRequest=${changeRequestId}`
		);
	},
	getByBranchId(branchId, parentId) {
		return Vue.axios.get(
			`${PIM_API_BULK}/${resource}/${parentId}/${subResource}?branchId=${branchId}`
		);
	},
	getMaster(parentId) {
		return Vue.axios.get(`${PIM_API_BULK}/${resource}/${parentId}/${subResource}`);
	},
	getMergedByBranchId(branchId, parentId) {
		return Vue.axios.get(
			`${PIM_API_BULK}/${resource}/${parentId}/${subResource}?mergedBranch=${branchId}`
		);
	},
	getMergedByCRId(changeRequestId, parentId) {
		return Vue.axios.get(
			`${PIM_API_BULK}/${resource}/${parentId}/${subResource}?mergedChangeRequest=${changeRequestId}`
		);
	},
};
