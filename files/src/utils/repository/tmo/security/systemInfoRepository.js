import Vue from 'vue';
import { WIZARD_API } from '@/plugins/axios';

class SystemInfoRepository {
	getSystemInfo() {
		return Vue.axios.get(`${WIZARD_API}/change-requests/info`);
	}
}

export default new SystemInfoRepository();
