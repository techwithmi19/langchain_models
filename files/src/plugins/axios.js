'use strict';

import Vue from 'vue';
import axios from 'axios';
import store from '../store/store';

export const PIM_API = '/catalog/granular/v1';
export const WIZARD_API = '/api';
export const PIM_API_BUSINESS = '/catalog/business/v1';
export const PIM_SECURITY_API = '/catalog/security/v1';
export const PIM_API_BULK = '/catalog/bulk/v1';
export const PIM_INTEGRATION_API = '/catalog/rt/v1';
export const PIM_VERSIONING_API = '/catalog/granular/v1/versioning';
export const PIM_TAGGING_API = '/catalog/granular/v1/tagging';
export const PIM_CONFIG_API = '/catalog/granular/v1/config';
export const IDP_API = '/api/v1/identity-provider/auth/realms';
export const PIM_GRAPHQL_API = '/catalog/graphql/v1';
export const CONTENT_HUB_API = '/pimContentHubSrv';
export const PIM_PROD_TEST_API = '/catalog/granular/v1/entity/entityTest';
export const PIM_EXTERNAL_PRODUCT_SPEC_API = '/catalog/granular/v1/external/productSpecification';
export const PIM_EXTERNAL_CHAR_SPEC_API =
	'/catalog/granular/v1/external/productCharacteristicSpecification';
export const CATALOG_RUNTIME_API = '/catalog-service';
export const TMF648_API = '/quote-tmf-service/quoteManagement';

//TODO read properties from server env file to window js
export const BRCI_API = process.env.VUE_APP_API_BRCI + '/brci/v1';
const pimCoreServiceUrl = process.env.VUE_APP_API_BASE;
const defaultAPICallTimeout = process.env.VUE_APP_DEFAULT_API_CALL_TIMEOUT * 1000;
const longAPICallTimeout = process.env.VUE_APP_LONG_API_CALL_TIMEOUT * 1000;

let config = {
	baseURL: pimCoreServiceUrl,
	timeout: defaultAPICallTimeout,
	headers: {
		'Content-Type': 'application/json;charset=utf-8',
	},
	transformRequest: [
		(data, headers) => {
			return JSON.stringify(data, function (key, value) {
				return value === undefined ? null : value;
			});
		},
		// ...axios.defaults.transformRequest,
	],
};

const _axios = axios.create(config);

_axios.interceptors.request.use(
	function (config) {
		return config;
	},
	function (error) {
		// Do something with request error
		return Promise.reject(error);
	}
);

// Add a response interceptor
_axios.interceptors.response.use(
	function (response) {
		// Do something with response data
		return response;
	},
	async function (error) {
		// Do something with response error
		if (error?.response?.status !== 401) {
			if (error?.response?.data?.message) {
				return Promise.reject({
					message: error.response.data.message,
					status: error.response.data.status,
					debug: error.response.data.stackTrace,
					code: error.response.data.code,
					errors: error.response.data.errors,
				});
			}
			// check if we can extract the error from the blob (in case of file download)
			try {
				const message = JSON.parse(await error.response.data.text()).message;
				if (message) {
					return Promise.reject({
						message: message,
					});
				}
			} catch (ignore) {}
		}
		// Authorization interceptor
		if (
			error?.response?.status === 401 &&
			!(
				error?.request?.responseURL.includes(`${IDP_API}`) ||
				error?.request?.responseURL.includes(`${CONTENT_HUB_API}`) ||
				error?.request?.responseURL.includes(`${CATALOG_RUNTIME_API}`) ||
				error?.request?.responseURL.includes(`${TMF648_API}`)
			) //don't handle 401 from distribute process
		) {
			console.error('401 Unauthorized');
			//redirect to login.jsp
			if (process.env.NODE_ENV === 'production') {
				document.location.reload();
			}
			return Promise.reject('Authorization information is missing');
			//Vue.prototype.$keycloak.logoutFn();
		}

		if (error?.response?.status === 401) {
			if (error?.response?.data?.error_description) {
				return Promise.reject(error.response.data.error_description);
			}
			return Promise.reject('Authorization information is missing');
		}

		if (error?.response) {
			return Promise.reject({
				message: error,
				response: error.response,
			});
		}

		return Promise.reject({
			message: error,
		});
	}
);

Plugin.install = function (Vue, options) {
	Vue.axios = _axios;
	window.axios = _axios;
	Object.defineProperties(Vue.prototype, {
		axios: {
			get() {
				return _axios;
			},
		},
		$axios: {
			get() {
				return _axios;
			},
		},
	});
};

Vue.use(Plugin);

export default Plugin;
