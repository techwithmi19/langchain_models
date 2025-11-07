import { PERMISSIONS_ENUM } from '@/utils/mixins/enums/permissions/permissionsEnum';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';

export default {
	methods: {
		getPermissionsList() {
			let permissionList = [];
			for (const [key, value] of Object.entries(PERMISSIONS_ENUM)) {
				permissionList.push({ text: value, value: value, type: 'additional' });
			}

			for (const [key, value] of Object.entries(TypeMetaFactory.getAllTypes())) {
				permissionList.push({ text: key, value: key, type: 'entityType' });
			}

			this.$router.options.routes.forEach((route) => {
				permissionList.push({
					text: route.name,
					value: route.name,
					type: 'route',
				});
				if (route.children) {
					route.children.forEach((childRoute) => {
						permissionList.push({
							text: childRoute.name,
							value: childRoute.name,
							type: 'route',
						});
					});
				}
			});

			return permissionList;
		},
	},
};
