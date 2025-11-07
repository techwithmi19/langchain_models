import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class IldVoiceOffNetEventClassRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/ild-offnet-event-class' });
	}
}

export default new IldVoiceOffNetEventClassRepository();
