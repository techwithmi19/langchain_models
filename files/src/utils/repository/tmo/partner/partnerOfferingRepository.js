import { DynamicTMOEntityRepository } from '@/utils/repository/catalog/common/dynamicTMOEntityRepository';

class PartnerOfferingRepository extends DynamicTMOEntityRepository {
	constructor() {
		super({ resource: 'partners', subResource: 'offerings' });
	}
}

export default new PartnerOfferingRepository();
