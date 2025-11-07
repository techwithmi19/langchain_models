import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import Vue from 'vue';
import { WIZARD_API } from '@/plugins/axios';

class PricingSchemaRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'pricing-schemas' });
	}
	getList(pricingType, usageType, partnerId, category, isIta) {
		if (partnerId) {
			return Vue.axios.get(
				`${WIZARD_API}/partners/${partnerId}/${this.resource}?pricingType=${pricingType}&usageType=${usageType}`
			);
		}
		if (category) {
			return Vue.axios.get(
				`${WIZARD_API}/${this.resource}?pricingType=${pricingType}&usageType=${usageType}&category=${category}&ita=${isIta}`
			);
		}

		return Vue.axios.get(
			`${WIZARD_API}/${this.resource}?pricingType=${pricingType}&usageType=${usageType}&ita=${isIta}`
		);
	}
}

export default new PricingSchemaRepository();
