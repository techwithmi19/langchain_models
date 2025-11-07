import { DynamicRootEntityRepository } from '@/utils/repository/catalog/common/dynamicRootEntityRepository';

class BusinessRuleActionsRepository extends DynamicRootEntityRepository {
	constructor() {
		super({
			resource: 'businessRules/businessPolicyAction',
		});
	}

	create(payload) {
		switch (payload['policyActionType']) {
			case 'Custom':
				payload['productOfferingId'] ? delete payload['productOfferingId'] : null;
				break;
			case 'WarningRule':
				payload['productOfferingId'] ? delete payload['productOfferingId'] : null;
				break;
			case 'ConflictsRule':
				payload['productOfferingId'] ? delete payload['productOfferingId'] : null;
				break;
			case 'AutoAppliedRequiresRule':
				payload['actionMessageId'] ? delete payload['actionMessageId'] : null;
				break;
		}
		return super.create(payload);
	}
}

export default new BusinessRuleActionsRepository();
