import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { WIZARD_API } from '@/plugins/axios';
import Vue from 'vue';

class ItaImsiRangesRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'plans/imsi-range-info/' });
	}

	getItaDetails(partnerId, ratingAccountNum, isITA) {
		return Vue.axios.get(`${WIZARD_API}/${this.resource}${partnerId}/${ratingAccountNum}/${isITA}`);
	}
}

export default new ItaImsiRangesRepository();
