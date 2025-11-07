import { DynamicRootEntityRepository } from '@/utils/repository/catalog/common/dynamicRootEntityRepository';

class PromotionGroupRootRepository extends DynamicRootEntityRepository {
	constructor() {
		super({
			resource: 'promotion/promotionGroup/root',
		});
		this.getByIdResource = 'promotion/promotionGroup';
	}

	get(id, changeRequestId, merged = true, pathAppend) {
		return super._getWithDedicatedResource(
			id,
			changeRequestId,
			merged,
			pathAppend,
			this.getByIdResource
		);
	}

	getWithOpts({ id, changeRequestId, parentId, merged = true, pathAppend }) {
		return super._getWithDedicatedResource(
			id,
			changeRequestId,
			merged,
			pathAppend,
			this.getByIdResource
		);
	}
}

export default new PromotionGroupRootRepository();
