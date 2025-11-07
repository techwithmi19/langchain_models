import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import Vue from 'vue';

class ChangeRequestReportListRepository extends DynamicNonVersionRootEntityRepository {
	constructor() {
		super({ resource: 'partners/available-reports' });
	}

	listByCategoryId({ id, categoryId, ITAPartner }) {
		let url;
		const catID = categoryId ? `categoryId=${encodeURIComponent(categoryId)}` : '';
		if (id) {
			url = `${this.baseAPI}/partners/${id}/reports?modify=true`;
		} else {
			url = `${this.baseAPI}/${this.resource}?${catID}&isITAPartner=${ITAPartner}`;
		}
		return Vue.axios.get(url);
	}
}

export default new ChangeRequestReportListRepository();
