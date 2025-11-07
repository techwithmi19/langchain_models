import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { WIZARD_API } from '@/plugins/axios';
import Vue from 'vue';

class OTCDataEnabledCodesRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/data-enabled-codes' });
	}

	getDefaultDataEnabledTaxCatCode(OTCFeeNameID, limit, offset) {
		return Vue.axios.get(
			`${WIZARD_API}/dictionaries/custom/data-enabled-codes?&filter=(id==${OTCFeeNameID})&limit=${limit}&offset=${offset}`
		);
	}
}

export default new OTCDataEnabledCodesRepository();
