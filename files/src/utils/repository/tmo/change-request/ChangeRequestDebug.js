import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import Vue from 'vue';

class ChangeRequestDebugRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'hms' });
	}

	downloadFiles({ id, category }) {
		let url = `${this.baseAPI}/${this.resource}/${id}/${category}`;
		return Vue.axios.get(url);
	}
}

export default new ChangeRequestDebugRepository();
