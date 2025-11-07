import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { WIZARD_API } from '@/plugins/axios';
import Vue from 'vue';

class OTCChargeFeeNamesRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/charge-otc-fee-names' });
	}

	// TODO - Maybe this is not necessary
	// Get the all the OTF Fee Names expect for the one selected in the OTC Fee Field
	getOTCChargeFeeNames(OTCFeeNameID, limit, offset) {
		return Vue.axios.get(
			`${WIZARD_API}/dictionaries/custom/charge-otc-fee-names?&filter=(otc_id!=${OTCFeeNameID})&limit=${limit}&offset=${offset}`
		);
	}
}

export default new OTCChargeFeeNamesRepository();
