import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { WIZARD_API } from '@/plugins/axios';
import Vue from 'vue';

class ChangeRequestEntityExportRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'change-requests' });
	}

	exportEntity(id, entityListType) {
		return Vue.axios.get(`${WIZARD_API}/${this.resource}/${id}/export/${entityListType}`, {
			responseType: 'blob',
			timeout: 1.5 * 60 * 1000, //set timeout for 1.5 min for this call (to get some time for BE to raise 1 min timeout error)
		});
	}
}

export default new ChangeRequestEntityExportRepository();
