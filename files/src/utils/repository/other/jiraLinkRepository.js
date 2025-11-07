import Vue from 'vue';

export default {
	get(url) {
		const apiPath = 'rest/api/2/issue';
		const ticketId = url.substr(url.lastIndexOf('/') + 1);
		const basePath = url.substr(0, url.indexOf('/', 9));
		return Vue.axios.get(`${basePath}/${apiPath}/${ticketId}`);
	},
};
