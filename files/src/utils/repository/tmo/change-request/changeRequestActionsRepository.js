import { WIZARD_API } from '@/plugins/axios';
import Vue from 'vue';
import { FILE_TYPES } from '@/utils/mixins/enums/tmo/common-constants';
import { PUSH } from '@/utils/mixins/enums/tmo/constants';

class ChangeRequestActionsRepository {
	postAction(action, changeRequestId, environmentId) {
		const params = environmentId ? `?environment=${environmentId}` : '';

		return Vue.axios.post(
			`${WIZARD_API}/change-requests/${changeRequestId}/transition/${action}${params}`
		);
	}

	pushAction(changeRequestId, environmentId) {
		return Vue.axios.post(
			`${WIZARD_API}/change-requests/${changeRequestId}/${PUSH}?environment=${environmentId}`
		);
	}

	downloadCrList(filterQuery) {
		let query = '';
		if (filterQuery) query = `?&filter=(${filterQuery})`;
		return Vue.axios.get(`${WIZARD_API}/change-requests/export${query}`, {
			responseType: 'blob',
		});
	}

	saveTargetEnvs(env) {
		return Vue.axios.post(`${WIZARD_API}/change-requests/saveTargetEnvs`, env);
	}

	getTargetEnvs() {
		return Vue.axios.get(`${WIZARD_API}/change-requests/getTargetEnvs`);
	}

	export(id) {
		return Vue.axios.get(`${WIZARD_API}/change-requests/${id}/export`);
	}

	import(payload) {
		return Vue.axios.post(`${WIZARD_API}/change-requests/import`, payload, {
			headers: { 'Content-Type': FILE_TYPES.FORM_DATA },
			transformRequest: [],
		});
	}

	approve(id) {
		return Vue.axios.get(`${WIZARD_API}/change-requests/updateCrinfo/${id}`);
	}

	updateStatus(id) {
		return Vue.axios.get(`${WIZARD_API}/change-requests/updateOverride/${id}`);
	}

	rejectApproval(id, payload) {
		return Vue.axios.post(`${WIZARD_API}/change-requests/updateRejection/${id}`, payload);
	}
}

export default new ChangeRequestActionsRepository();
