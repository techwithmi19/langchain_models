import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class IldVoiceOnNetEventClassRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/ild-onnet-event-class' });
	}
}

export default new IldVoiceOnNetEventClassRepository();
