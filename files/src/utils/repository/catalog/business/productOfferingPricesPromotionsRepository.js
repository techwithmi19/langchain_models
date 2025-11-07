import Vue from 'vue';
import { PIM_API_BUSINESS } from '@/plugins/axios';
import { RepositoryUtils } from '@/utils/repository/catalog/common/RepositoryUtils';

class ProductOfferingPricesPromotionsRepository {
	list({ fetchMode, branchId, changeRequestId, requestParamsAppend }) {
		let fm = RepositoryUtils.makeFetchMode(fetchMode, branchId, changeRequestId);
		return Vue.axios.get(
			`${PIM_API_BUSINESS}/productOfferingPromoView?
				${fm}
				&${requestParamsAppend}`
		);
	}
	listAsync({ fetchMode, branchId, changeRequestId, requestParamsAppend }) {
		let fm = RepositoryUtils.makeFetchMode(fetchMode, branchId, changeRequestId);
		return Vue.axios.get(
			`${PIM_API_BUSINESS}/asyncProductOfferingPromoView?
				${fm}
				&${requestParamsAppend}`
		);
	}
}

export const ProductOfferingPricesPromotionsRepo = new ProductOfferingPricesPromotionsRepository();
