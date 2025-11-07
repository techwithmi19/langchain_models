import { DynamicRootEntityRepository } from '@/utils/repository/catalog/common/dynamicRootEntityRepository';
import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';

class ProductCatalogSubProdCatProdOfferingRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'catalog/productCatalog',
			subResource: 'prodCatProdOffering',
		});
	}
}

export const ProductCatalogProdOfferingsRepo = new ProductCatalogSubProdCatProdOfferingRepository();

class ProductCatalogSubOfferingsListRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'catalog/productCatalog',
			subResource: 'productOffering',
		});
	}
}

export const ProductCatalogSubOfferingsListRepo = new ProductCatalogSubOfferingsListRepository();

class ProductCatalogAllPromotionsRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'catalog/productCatalog',
			subResource: 'allPromotions',
		});
	}
}

export const ProductCatalogAllPromotionsRepo = new ProductCatalogAllPromotionsRepository();

class ProductCatalogTargetPromotionsRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'catalog/productCatalog',
			subResource: 'targetedPromotions',
		});
	}
}

export const ProductCatalogTargetPromotionsRepo = new ProductCatalogTargetPromotionsRepository();

class ProductCatalogSubCharacteristicInvolvementRepository extends DynamicNestedEntityRepository {
	constructor() {
		super({
			resource: 'catalog/productCatalog',
			subResource: 'productCatalogCharacteristicInvolvement',
		});
	}
}

export const ProductCatalogSubCharacteristicInvolvementRepo =
	new ProductCatalogSubCharacteristicInvolvementRepository();

class ProductCatalogCharacteristicInvolvementRepository extends DynamicRootEntityRepository {
	constructor() {
		super({
			resource: 'catalog/productCatalogCharacteristicInvolvement',
		});
	}
}

export const ProductCatalogCharacteristicInvolvementRepo =
	new ProductCatalogCharacteristicInvolvementRepository();
