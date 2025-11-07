import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import Vue from 'vue';

class topLevelOfferingTemplateRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'offerings/tlos/template' });
	}

	listModifyCharacteristics(id) {
		return Vue.axios.get(`${this.baseAPI}/offerings/tlos/${id}`);
	}

	listBusinessList(idsList, templateList = []) {
		return Vue.axios.post(`${this.baseAPI}/offerings/business-rules`, { idsList, templateList });
	}

	modifyBusinessList(
		idsList,
		tloObjectId,
		removeSloIdsList = [],
		addSloIdsList = [],
		templateList = []
	) {
		return Vue.axios.post(`${this.baseAPI}/offerings/modify-business-rules`, {
			idsList,
			tloObjectId,
			removeSloIdsList,
			addSloIdsList,
			templateList,
		});
	}

	irgOfferingSloList(partnerId) {
		return Vue.axios.get(`${this.baseAPI}/offerings/tlos/irg-slolist/${partnerId}`);
	}
}

export default new topLevelOfferingTemplateRepository();
