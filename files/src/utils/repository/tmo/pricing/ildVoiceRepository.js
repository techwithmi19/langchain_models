import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { WIZARD_API } from '@/plugins/axios';
import Vue from 'vue';

class IldVoiceRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'partners/ild-price-info/' });
	}

	getPricePlanRates(ratingAccountNum, rattingTariffId, eventTypeId, validFrom) {
		return Vue.axios.get(
			`${WIZARD_API}/${this.resource}${ratingAccountNum}/${rattingTariffId}/${eventTypeId}`,
			{
				params: { date: validFrom },
			}
		);
	}
}

export default new IldVoiceRepository();
