import Vue from 'vue';
import { PIM_API } from '@/plugins/axios';
import makeFetchString from '../common/fetchModeUtils';

export default {
	getTreeElement(id, type, depth, fetchMode, fetchId, strategy) {
		let promise =
			depth == null
				? Vue.axios.get(
						`${PIM_API}/tree/${strategy}/${type}/${id}?` +
							makeFetchString.makeFetchString(fetchMode, fetchId)
				  )
				: Vue.axios.get(
						`${PIM_API}/tree/${strategy}/${type}/${id}?depth=${depth}&` +
							makeFetchString.makeFetchString(fetchMode, fetchId)
				  );
		return promise;
	},
};
