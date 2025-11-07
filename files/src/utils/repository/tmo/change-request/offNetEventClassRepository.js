import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import Vue from 'vue';
import { WIZARD_API } from '@/plugins/axios';

class offNetEventClassRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/off-net-event-class' });
	}
	getList(type) {
		return Vue.axios.get(`${WIZARD_API}/${this.resource}?subtype=${type}`);
	}
}

export default new offNetEventClassRepository();
