import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import Vue from 'vue';
import { WIZARD_API } from '@/plugins/axios';

class DefaultPredefinedSloListRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: '/tlos' });
	}
	getPredefinedSloList(tloId) {
		return Vue.axios.get(
			`${WIZARD_API}/offerings/tlos/${tloId}/sloConfiguration?fromTemplate=${tloId}`
		);
	}
}

export default new DefaultPredefinedSloListRepository();
