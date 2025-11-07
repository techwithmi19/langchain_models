import Vue from 'vue';
import { WIZARD_API } from '@/plugins/axios';
import { EventBus } from '@/plugins/event-bus';

class UserRepository {
	getUserPermission() {
		return Vue.axios.get(`${WIZARD_API}/user`);
	}

	async renewUserSession() {
		try {
			return await Vue.axios.post(`${WIZARD_API}/user/keep-alive`);
		} catch (err) {
			EventBus.$emit('global-error', err);
		}
	}

	async logout() {
		try {
			return await Vue.axios.get(`${window.location.origin}/logout.jsp`);
		} catch (err) {
			EventBus.$emit('global-error', err);
		}
	}

	getUserPermissionByRole(roleId) {
		return Vue.axios.get(`${WIZARD_API}/user/permissions/${roleId}`);
	}
}

export default new UserRepository();
