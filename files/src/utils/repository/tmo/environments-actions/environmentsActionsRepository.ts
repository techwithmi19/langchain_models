import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { WIZARD_API } from '@/plugins/axios';
import { TmoEnvironmentType } from '@/models/environments.model';
import Vue from 'vue';

class EnvironmentsActionsRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		// eslint-disable-next-line @typescript-eslint/ban-ts-comment
		// @ts-ignore
		super({ resource: 'change-requests' });
	}

	getEnvironments(changeRequestId: string) {
		// eslint-disable-next-line @typescript-eslint/ban-ts-comment
		// @ts-ignore
		return Vue.axios.get<TmoEnvironmentType[]>(
			`${WIZARD_API}/change-requests/${changeRequestId}/remote-info`
		);
	}
}

export default new EnvironmentsActionsRepository();
