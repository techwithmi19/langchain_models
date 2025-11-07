import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import Vue from 'vue';
import { WIZARD_API } from '@/plugins/axios';
class ChangeRequestRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'change-requests' });
	}

	partnerRestrictions() {
		return Vue.axios.get(`${WIZARD_API}/${this.resource}/partnerRestrictions`);
	}

	updateNotes(id, payload) {
		return Vue.axios.post(`${WIZARD_API}/${this.resource}/updateCrNotes/${id}`, payload);
	}
}

export default new ChangeRequestRepository();
