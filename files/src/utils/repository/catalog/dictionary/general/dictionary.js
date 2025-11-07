import Vue from 'vue';
import { WIZARD_API } from '@/plugins/axios';
import { PIM_API } from '@/plugins/axios';

class DictionaryRepository {
	constructor() {
		//this.resource = 'dictionary/dictionary';
		this.resource = 'dictionaries';
	}

	getAllTMO() {
		return Vue.axios.get(`${WIZARD_API}/${this.resource}`);
	}
	getUniqueId() {
		return Vue.axios.post(`${WIZARD_API}/${this.resource}/id/generate?limit=10`);
	}
	getUniqueIdByLimit(limit) {
		return Vue.axios.post(`${WIZARD_API}/${this.resource}/id/generate?limit=${limit}`);
	}
	getAll() {
		return Vue.axios.get(`${PIM_API}/${this.resource}`);
	}
	getAllByType(type) {
		return Vue.axios.get(`${PIM_API}/${this.resource}/${type}/value`);
	}
	get(type, id) {
		return Vue.axios.get(`${PIM_API}/${this.resource}/${type}/value/${id}`);
	}
	create(type, payload) {
		return Vue.axios.post(`${PIM_API}/${this.resource}/${type}/value`, payload);
	}
	update(type, id, payload) {
		return Vue.axios.patch(`${PIM_API}/${this.resource}/${type}/value/${id}`, payload);
	}
	delete(type, id) {
		let payload = {
			isEnabled: false,
		};
		return Vue.axios.patch(`${PIM_API}/${this.resource}/${type}/value/${id}`, payload);
	}
}

export default new DictionaryRepository();
