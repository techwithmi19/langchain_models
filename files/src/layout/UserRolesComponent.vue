<template>
	<div class="d-flex flex-column align-start py-1">
		<div v-for="role in computedRoles" :key="role" class="py-1">
			<v-icon class="mr-2" size="18">{{ globalIcons.userRoles.field }}</v-icon>
			<span>{{ role }}</span>
		</div>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';

export default {
	name: 'UserRolesComponent',
	computed: {
		...mapGetters('applicationState', {
			getPermissions: 'getPermissions',
			getUser: 'getUser',
		}),
		computedRoles() {
			const localPermissions = this.getPermissions;
			let allUserRoles = this.getUser['roles'][0] ? this.getUser['roles'] : [];
			let roles = [];

			for (const role of allUserRoles) {
				let roleExists = localPermissions.find((el) => {
					return el.role === role;
				});
				if (roleExists) {
					roles.push(role);
				}
			}

			return roles;
		},
	},
	methods: {
		changeRole(role) {
			//	this.$store.dispatch('applicationState/setUser', { roles: [role] });
		},
	},
};
</script>

<style scoped></style>
