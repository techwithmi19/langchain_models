import router from '../../router/router';
import store from '../../store/store';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';

export function resolveRouteActionAccess(targetRoute, user, action) {
	if (window.__ability__ !== null && window.__ability__ !== undefined) {
		let can = window.__ability__.can(action, targetRoute.name);
		if (can !== null && can !== undefined) {
			return can;
		} else {
			return false;
		}
	} else {
		return true;
	}
}

export function resolveRouteAccess(targetRoute, user) {
	return resolveRouteActionAccess(targetRoute, user, 'read');
}

export function resolveRouteAccessByName(targetRouteName) {
	let currentUser = store.getters['applicationState/getUser'];
	let route = router.resolve({ name: targetRouteName }).route;
	return resolveRouteAccess(route, currentUser);
}

export function resolveRouteShowByName(targetRouteName) {
	let currentUser = store.getters['applicationState/getUser'];
	let route = router.resolve({ name: targetRouteName }).route;
	return resolveRouteActionAccess(route, currentUser, 'show');
}

export function resolveRouteRegistered(targetRouteName) {
	if (router.resolve({ path: targetRouteName })?.route?.matched?.length > 0) {
		return true;
	} else {
		window.$log.error('Route registration is not resolved', targetRouteName);
		return false;
	}
}

export function childRedirectWithAccessContext(parentPath, children, uiConfigurationName) {
	let resultingRedirect;

	let uiConfiguration = ConfigurationFactory.get(uiConfigurationName, 'ui');

	for (let child of children) {
		let childAccess = resolveRouteAccessByName(child.name);
		if (childAccess === true) {
			if (uiConfigurationName) {
				let uiConfig = uiConfiguration.find((el) => el.routeName === child.name);
				if (!uiConfig || !!uiConfig.hidden) {
					continue;
				}
			}

			resultingRedirect = child;
			return resultingRedirect;
		}
	}
}
