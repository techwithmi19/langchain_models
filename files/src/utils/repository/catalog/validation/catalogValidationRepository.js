import Vue from 'vue';
import { PIM_API } from '@/plugins/axios';
import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class BranchCatalogValidationRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'versioning/catalogValidationDictionary' });
	}

	runCatalogValidation({ branchId }) {
		let promise = Vue.axios.post(`${PIM_API}/versioning/branch/${branchId}/runCatalogValidation`);
		return promise;
	}
	catalogValidationStatus({ branchId }) {
		let promise = Vue.axios.get(`${PIM_API}/versioning/branch/${branchId}/catalogValidationStatus`);
		return promise;
	}
	catalogValidationStatusItems({ branchId }) {
		let promise = Vue.axios.get(
			`${PIM_API}/versioning/branch/${branchId}/catalogValidationStatusItems`
		);
		return promise;
	}
}

export default new BranchCatalogValidationRepository();
