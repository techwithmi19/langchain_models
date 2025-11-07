import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';

class IldVoiceCountriesRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'dictionaries/custom/ild-country-list' });
	}
}

export default new IldVoiceCountriesRepository();
