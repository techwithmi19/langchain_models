import Vue from 'vue';
import { PIM_INTEGRATION_API } from '@/plugins/axios';

const resource = 'billingIntegration/billingEnrichmentBulk';

export default {
	get(branchId) {
		return Vue.axios.get(`${PIM_INTEGRATION_API}/${resource}?branchId=${branchId}`);
	},
};
