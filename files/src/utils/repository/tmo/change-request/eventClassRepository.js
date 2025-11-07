import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { WIZARD_API } from '@/plugins/axios';
import Vue from 'vue';

class EventClassRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/overage-event-class' });
	}
	getList(type) {
		return Vue.axios.get(`${WIZARD_API}/${this.resource}?subtype=${type}`);
	}
}

export default new EventClassRepository();
