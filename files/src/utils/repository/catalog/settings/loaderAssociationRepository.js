import { DynamicRootLoaderRepository } from '@/utils/repository/catalog/common/dynamicRootLoaderRepository';

const resource = 'loader/marketingAssociation';

class LoaderAssociationRepository extends DynamicRootLoaderRepository {
	constructor() {
		super({
			resource: resource,
		});
	}
}

export const LoaderAssociationRepo = new LoaderAssociationRepository();
