import { DynamicTMOEntityRepository } from '@/utils/repository/catalog/common/dynamicTMOEntityRepository';

class PartnerSLOfferingRepository extends DynamicTMOEntityRepository {
	constructor() {
		super({ resource: 'partners', subResource: 'exclusive-slo-offerings' });
	}
}

export default new PartnerSLOfferingRepository();
