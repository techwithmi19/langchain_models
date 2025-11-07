import Vue from 'vue';

export default {
	get(id) {
		return Vue.axios.get(
			`${window.route['publicGateWay']}/api/v1/user-management/scim/users/${id}`,
			{
				transformResponse: [
					function (data) {
						// Do whatever you want to transform the data
						let resp;
						try {
							resp = JSON.parse(data);
							resp.name = resp.username;
						} catch (error) {
							throw Error(`[requestClient] Error parsing JSON data - ${JSON.stringify(error)}`);
						}
						return resp;
					},
				],
			}
		);
	},
};
