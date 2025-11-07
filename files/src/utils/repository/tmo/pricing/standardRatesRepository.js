import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { WIZARD_API } from '@/plugins/axios';
import Vue from 'vue';

class StandardRateRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'promotions/template' });
	}

	getStandardRateFromTemplate(templateId) {
		return Vue.axios.get(`${WIZARD_API}/promotions/template/${templateId}`);
	}

	getModifiedDate(templateId) {
		return Vue.axios.get(`${WIZARD_API}/promotions/lastModifiedDate/${templateId}`);
	}
}

export default new StandardRateRepository();
