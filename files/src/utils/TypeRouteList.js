import router from '@/router/router';
import { EventBus } from '@/plugins/event-bus';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import get from 'lodash-es/get';

export const EntityRouteResolver = {
	hasRoute: (entity) => {
		return TypeMetaFactory.getMeta(entity.type);
	},
	hasOwnComponentRoute: (entity) => {
		return TypeMetaFactory.hasOwnComponent(entity.type);
	},
	prepareRoute: (entity) => {
		if (TypeMetaFactory.hasOwnComponent(entity.type)) {
			return {
				name: TypeMetaFactory.getRouteName(entity.type),
				query: {},
				params: {
					id: entity.id,
					changeRequestId: entity.changeRequestId,
				},
			};
		} else {
			return {
				name: TypeMetaFactory.getRouteName(entity.type),
			};
		}
	},
	resolveRouteForEntity: (entity, typeOverride, nameKey) => {
		let type = typeOverride ? typeOverride : entity.type;
		if (!type) {
			console.error('Route resolver: Cannot recognize entity type');
		}
		if (TypeMetaFactory.getRouteName(type)) {
			let routeName = TypeMetaFactory.getRouteName(type);
			if (TypeMetaFactory.hasOwnComponent(type)) {
				return EntityRouteResolver._resolveTypeRoute(routeName, entity, type, 'id', nameKey);
			} else {
				return EntityRouteResolver._resolveTypeRoute('view-entity', entity, type, 'id', nameKey);
			}
		} else if (TypeMetaFactory.getForwardRouteName(type)) {
			let forwardRouteName = TypeMetaFactory.getForwardRouteName(type);
			if (TypeMetaFactory.getForwardRouteIdKeyPath(type)) {
				let idKey = get(entity, TypeMetaFactory.getForwardRouteIdKeyPath(type));
				if (idKey) {
					// Forward is possible

					return EntityRouteResolver._resolveTypeRoute(
						forwardRouteName,
						entity,
						null,
						TypeMetaFactory.getForwardRouteIdKeyPath(type)
					);
				} else {
					return null;
				}
			} else {
				return null;
			}
		} else {
			return null;
		}
	},
	_resolveTypeRoute: (typeRouteName, entity, type, idKey = 'id', nameKey = 'name') => {
		let resolvedRoute = router.resolve({
			name: typeRouteName,
			query: {},
			params: {
				id: get(entity, idKey),
				changeRequestId: entity?.changeRequestId,
				type: type,
				name: get(entity, nameKey),
				ppaID: entity?.ppaID,
				_entity: entity,
				promotionId: entity?.promotionId,
				overrideType: entity?.overrideType,
				otcFeeId: entity?.configuration?.otcFee?.id,
				partnerId: entity?.partner?.id,
				ratingAccountNum: entity?.ratingAccountNum,
				billingAccountNum: entity?.billingAccountNum,
				ratingAcctNum: entity?.ratingAcctNum,
				eventTypeId: entity?.eventTypeId,
				irg: entity?.irg,
			},
		});

		if (resolvedRoute) {
			let resultingRoute = Object.assign({}, resolvedRoute.resolved);
			delete resultingRoute['matched'];
			resultingRoute['href'] = resolvedRoute['href'];
			return resultingRoute;
		} else {
			return null;
		}
	},
	navigateToEntity(entity, route) {
		return new Promise((resolve, reject) => {
			if (entity) {
				let tempRoute;
				if (route) {
					tempRoute = route;
				} else {
					tempRoute = this.resolveRouteForEntity(entity);
				}

				if (!tempRoute) {
					reject('Cannot navigate to: ', tempRoute, entity);
				}

				router
					.push(tempRoute)
					.then((_) => {
						if (tempRoute.meta && tempRoute.meta.openInNewTab) {
							EventBus.$emit('add-global-tab', {
								entity: entity,
								route: tempRoute,
								fullPath: tempRoute['fullPath'],
							});
						}
						resolve();
					})
					.catch((_) => {
						if (tempRoute.meta && tempRoute.meta.openInNewTab) {
							EventBus.$emit('add-global-tab', {
								entity: entity,
								route: tempRoute,
								fullPath: tempRoute['fullPath'],
							});
						}
						resolve();
					});
			} else {
				reject('Cannot navigate to: ', route, entity);
			}
		});
	},
	prepareUpdateLastVisitedPayload(to) {
		return {
			path: to.fullPath,
			name: to?.params?.name,
			title: to.meta.title,
			subTitle: to.name,
			action: 'view',
		};
	},
	navigateToWizard(route, entity) {
		router.push(route).finally((_) => {
			if (route.meta && route.meta.openInNewTab) {
				EventBus.$emit('add-global-tab', {
					entity: entity,
					route: route,
					fullPath: route['fullPath'],
				});
			}
		});
	},
};
