import Vue from 'vue';
import VueApollo from 'vue-apollo';
import { ApolloClient } from 'apollo-client';
import { createHttpLink } from 'apollo-link-http';
import { InMemoryCache, defaultDataIdFromObject } from 'apollo-cache-inmemory';
import { setContext } from 'apollo-link-context';

// Install the vue plugin
Vue.use(VueApollo);

// Name of the localStorage item
const AUTH_TOKEN = 'apollo-token';

// Http endpoint
const uri = 'catalog/graphql/v1';
/*const httpEndpoint =
	process.env.NODE_ENV === 'production' ? `${window.route['pimCoreService']}/${uri}` : `/${uri}`;*/

//TODO replace on window route as per prod server config
const httpEndpoint =
	process.env.NODE_ENV === 'production' ? process.env.VUE_APP_API_BASE + `/${uri}` : `/${uri}`;

const cache = new InMemoryCache({
	dataIdFromObject(responseObject) {
		if (responseObject.changeRequestId) {
			return `${responseObject.id}_${responseObject.changeRequestId}`;
		} else {
			return defaultDataIdFromObject(responseObject);
		}
	},
});

const httpLink = createHttpLink({
	uri: httpEndpoint,
});

// Call this in the Vue app file
export function createProvider(options = {}) {
	// Create apollo client

	let authLink;
	if (window['authRequired'] || window['testAuth']) {
		authLink = generateAuthLink();
	}

	const apolloClient = new ApolloClient({
		link: authLink ? authLink.concat(httpLink) : httpLink,
		cache: cache,
		defaultOptions: {
			query: {
				fetchPolicy: 'network-only',
			},
		},
	});

	// Create vue apollo provider
	const apolloProvider = new VueApollo({
		defaultClient: apolloClient,
		errorHandler(error) {
			// eslint-disable-next-line no-console
			console.error(
				'%cError',
				'background: red; color: white; padding: 2px 4px; border-radius: 3px; font-weight: bold;',
				error.message
			);
		},
	});

	return apolloProvider;
}

function generateAuthLink() {
	let token;
	if (Vue.prototype.$keycloak && Vue.prototype.$keycloak.token) {
		token = Vue.prototype.$keycloak.token;
	}
	const authLink = setContext(async (_, { headers }) => ({
		headers: {
			...headers,
			Authorization: `Bearer ${token}` || '',
		},
	}));
	return authLink;
}
