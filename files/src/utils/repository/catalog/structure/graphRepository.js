import Vue from 'vue';
import { PIM_API } from '@/plugins/axios';
import makeFetchString from '@/utils/repository/catalog/common/fetchModeUtils';

export default {
	/**
	 *
	 * @param id
	 * @param fetchMode
	 * @param fetchId
	 * @param depthUp
	 * @param strategy - productOffering, productOfferingTechnicalCategory, productOfferingTemplate, productCatalog
	 * @param excludeOfferings -- for productOfferingTechnicalCategory
	 * @return {AxiosInstance}
	 */
	getGraph({ id, fetchMode, fetchId, depthUp, strategy, excludeOfferings = false }) {
		let promise = Vue.axios.get(
			`${PIM_API}/graph/${strategy}/${id}?depthUp=${depthUp}&excludeOfferings=${excludeOfferings}&` +
				makeFetchString.makeFetchString(fetchMode, fetchId),
			{
				timeout: 120000,
			}
		);
		return promise;
	},
};
