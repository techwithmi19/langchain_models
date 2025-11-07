import Vue from 'vue';
import { PIM_API } from '@/plugins/axios';
import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class EntityTestRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({
			resource: 'entity/entityTest',
		});

		this.resourceEntityId = 'entity';
	}

	getByEntityId(id) {
		return Vue.axios.get(`${PIM_API}/${this.resource}/${this.resourceEntityId}/${id}`);
	}
}

export default new EntityTestRepository();
