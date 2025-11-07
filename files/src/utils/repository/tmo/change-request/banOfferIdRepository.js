import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import Vue from 'vue';
import { WIZARD_API } from '@/plugins/axios';

class BanOfferIdRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/compatible-ban-offer' });
	}
	getList() {
		return Vue.axios.get(`${WIZARD_API}/dictionaries/custom/compatible-ban-offer`);
	}
}

export default new BanOfferIdRepository();
