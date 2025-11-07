import { DynamicTMOEntityRepository } from '@/utils/repository/catalog/common/dynamicTMOEntityRepository';

class PartnerCamelSloRepository extends DynamicTMOEntityRepository {
	constructor() {
		super({ resource: 'partners', subResource: 'slo-count/CAMEL' });
	}
}

export default new PartnerCamelSloRepository();
