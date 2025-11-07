import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class ProdOfferTechCatParentToProdOfferRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'offering/productOfferingTechnicalCategory',
			subResource: 'productOfferingTechnicalCategoryToProductOffering',
			createEditResource: 'offering/productOfferingTechnicalCategoryToProductOffering',
		});
	}
}

export default new ProdOfferTechCatParentToProdOfferRepository();
