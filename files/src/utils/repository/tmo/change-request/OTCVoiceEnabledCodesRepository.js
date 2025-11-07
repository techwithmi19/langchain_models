import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { WIZARD_API } from '@/plugins/axios';
import Vue from 'vue';

class OTCVoiceEnabledCodesRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/voice-enabled-codes' });
	}

	getDefaultVoiceEnabledTaxCatCode(OTCFeeNameID, limit, offset) {
		return Vue.axios.get(
			`${WIZARD_API}/dictionaries/custom/voice-enabled-codes?&filter=(id==${OTCFeeNameID})&limit=${limit}&offset=${offset}`
		);
	}
}

export default new OTCVoiceEnabledCodesRepository();
