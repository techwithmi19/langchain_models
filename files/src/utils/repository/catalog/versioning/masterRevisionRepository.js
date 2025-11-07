import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class MasterRevisionRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({
			resource: 'versioning/masterRevision',
		});
	}
}

export default new MasterRevisionRepository();
