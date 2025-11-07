import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class VerAuditLogRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({
			resource: 'versioning/verAuditLog',
		});
	}
}

export default new VerAuditLogRepository();
