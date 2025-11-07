import Vue from 'vue';
import { WIZARD_API } from '@/plugins/axios';
import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class CustomCcpcCodesRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom-ccpc-codes' });
	}

	getCustomCcpcCodes(phoneNo, category) {
		const convertedPhoneNo = phoneNo.replaceAll('-', '').slice(0, 6);

		if (category) {
			return Vue.axios.get(
				`${WIZARD_API}/${this.resource}/${convertedPhoneNo}?category=${category}`
			);
		}
		return Vue.axios.get(`${WIZARD_API}/${this.resource}/${convertedPhoneNo}`);
	}
}

export default new CustomCcpcCodesRepository();
