import { WIZARD_API } from '@/plugins/axios';
import Vue from 'vue';

class ChangeRequestValidateRepository {
	validateChangeRequest(id, full = false, timeout) {
		return Vue.axios.post(`${WIZARD_API}/change-requests/${id}/validate?isFull=${full}`, null, {
			timeout,
		});
	}
	validate(payload, params) {
		return Vue.axios.post(`${WIZARD_API}/change-requests/validate/change-sets?${params}`, payload);
	}
	validateImsi(imsiRangeFrom, imsiRangeTo) {
		return Vue.axios.get(
			`${WIZARD_API}/dictionaries/overlapingPartners/${imsiRangeFrom}/${imsiRangeTo}`
		);
	}
}

export default new ChangeRequestValidateRepository();
