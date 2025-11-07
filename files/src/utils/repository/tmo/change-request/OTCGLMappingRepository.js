import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { WIZARD_API } from '@/plugins/axios';
import Vue from 'vue';

class OTCGLMappingRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/gl-mapping-values' });
	}

	getOTCGLMapping(OTCFeeNameID, accountType, limit, offset) {
		return Vue.axios.get(
			`${WIZARD_API}/dictionaries/custom/gl-mapping-values?&filter=(id==${OTCFeeNameID};account_type==${accountType})&limit=${limit}&offset=${offset}`
		);
	}
}

export default new OTCGLMappingRepository();
