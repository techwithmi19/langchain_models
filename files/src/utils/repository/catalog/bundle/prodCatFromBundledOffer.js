import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class ProdCatFromBundledOfferRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'bundle/softBundledOffering',
			subResource: 'prodCatBundledOffer',
		});
	}
}

export default new ProdCatFromBundledOfferRepository();
