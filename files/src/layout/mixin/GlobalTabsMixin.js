import { EventBus } from '@/plugins/event-bus';
import { EntityRouteResolver } from '@/utils/TypeRouteList';

export default {
	methods: {
		handleEntityChangeForGlobalTabs(entity, changeRequestId) {
			if (changeRequestId !== entity.changeRequestId) {
				this.$router
					.replace({
						name: this.$route.name,
						params: {
							id: this.$route.params.id,
							changeRequestId: entity.changeRequestId,
							name: this.$route.params.name,
						},
					})
					.then((_) => {
						let targetRoute = {
							entity: entity,
							route: {
								name: this.$route.name,
								params: {
									id: this.$route.params.id,
									changeRequestId: entity.changeRequestId,
									name: entity.name,
								},
							},
							fullPath: this.$route['fullPath'],
						};
						EventBus.$emit('add-global-tab', targetRoute);
						// EventBus.$emit('replace-global-tab', targetRoute);
					});
			}
		},
		handleEntityCreateForGlobalTabs(entity) {
			let route = EntityRouteResolver.prepareRoute(entity);
			if (entity) {
				this.$router.replace(route).then((_) => {
					let targetRoute = {
						entity: entity,
						route: {
							name: this.$route.name,
							params: {
								id: this.$route.params.id,
								changeRequestId: entity.changeRequestId,
								name: entity.name,
							},
						},
						fullPath: this.$route['fullPath'],
					};
					EventBus.$emit('add-global-tab', targetRoute);
					// EventBus.$emit('replace-global-tab', targetRoute);
				});
			}
		},
	},
};
