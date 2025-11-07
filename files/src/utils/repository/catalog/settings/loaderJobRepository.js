import Vue from 'vue';
import { PIM_API, PIM_API_BULK } from '../../../../plugins/axios';
import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

const resource = 'loader/job';
const subResource = 'result';

class LoaderJobRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({
			resource: 'loader/job',
			baseAPI: PIM_API_BULK,
		});
	}

	getJobResult(id) {
		let promise = Vue.axios.get(`${PIM_API_BULK}/${resource}/${id}/${subResource}`, {
			responseType: 'blob',
		});
		return promise;
	}
}

export default new LoaderJobRepository();
