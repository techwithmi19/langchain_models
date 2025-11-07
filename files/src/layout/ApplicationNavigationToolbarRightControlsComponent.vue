<template>
	<div class="d-flex flex-row align-center px-2" :style="`margin-right: ${shiftLeft}px!important`">
		<div v-if="getHelpEnabled" class="px-1">
			<v-btn
				icon
				dark
				name="open-help"
				aria-label="open-help"
				style="width: 40px; height: 40px"
				:to="{
					name: 'guide',
					query: { page: '0__Overview/overview' },
					params: { originalRoute: $route },
				}"
			>
				<v-icon color="white">{{ globalIcons.label.info }}</v-icon>
			</v-btn>
		</div>

		<div class="px-1">
			<v-menu offset-y nudge-bottom="5">
				<template v-slot:activator="{ on }">
					<v-badge
						v-model="getNotifications.length > 0"
						:class="computedNavStyle"
						color="accent"
						overlap
						bottom
						dot
						offset-y="15"
						offset-x="15"
					>
						<v-btn
							dark
							icon
							:class="computedNavStyle"
							style="width: 40px; height: 40px"
							name="show-notifications"
							aria-label="show-notifications"
							v-on="on"
						>
							<v-icon color="white">{{ globalIcons.actions.bell }}</v-icon>
						</v-btn>
					</v-badge>
				</template>
				<v-card min-width="400">
					<div class="pa-3 body-1 font-weight-bold">
						{{ $t('app.label.NOTIFICATIONS') }}
					</div>
					<v-divider />
					<template v-if="getNotifications.length > 0">
						<div v-for="(notification, idx) in getNotifications" :key="idx" class="pa-0 ma-0">
							<v-alert border="left" colored-border :color="notification.type" tile class="ma-0">
								<span class="body-2 pr-2">{{ notification.payload.message }}</span>

								<template v-slot:close>
									<v-btn
										icon
										name="remove-notification"
										aria-label="remove-notification"
										@click.stop="$store.dispatch('applicationState/removeNotification', idx)"
									>
										<v-icon>{{ globalIcons.actions.close }}</v-icon>
									</v-btn>
								</template>
							</v-alert>
							<v-divider />
						</div>
					</template>
					<template v-else>
						<div class="pa-3 text-center blue-grey--text text--darken-1">
							{{ $t('app.label.NO_DATA') }}
						</div>
						<v-divider />
					</template>
					<v-card
						elevation="0"
						class="pa-2 text-center body-1 font-weight-bold blue-grey--text text--darken-1"
						name="remove-all-notifications"
						aria-label="remove-all-notifications"
						@click="$store.dispatch('applicationState/cleanupNotifications')"
					>
						{{ $t('app.label.CLEAR_ALL') }}
					</v-card>
				</v-card>
			</v-menu>
		</div>

		<div class="px-1">
			<v-menu
				offset-y
				nudge-bottom="5"
				:close-on-content-click="false"
				name="open-user-menu"
				aria-label="open-user-menu"
			>
				<template #activator="{ on: onMenu }">
					<v-tooltip bottom>
						<template #activator="{ on: onTooltip }">
							<v-btn
								:class="computedNavStyle"
								icon
								color="#FFFFFF"
								style="cursor: pointer !important"
								name="open-user-menu-avatar"
								aria-label="open-user-menu-avatar"
								v-on="{ ...onMenu, ...onTooltip }"
							>
								<v-icon>mdi-account-circle</v-icon>
							</v-btn>
						</template>
						<span>{{ getUser?.fullName }}</span>
					</v-tooltip>
				</template>

				<v-list>
					<v-list-item v-if="false">
						<span>
							{{
								$t('app.label.USER', {
									name: computedUserName,
								})
							}}
						</span>
					</v-list-item>
					<v-list-group v-if="computedAuthDemoMode && false">
						<template v-slot:activator>
							<v-list-item-title>
								{{ $t('app.label.SELECT_ROLE') }}
							</v-list-item-title>
						</template>
						<v-list-item v-for="role in computedRoles" :key="role" @click="changeRole(role)">
							<v-list-item-title>
								{{ role }}
							</v-list-item-title>
							<v-list-item-icon>
								<v-icon size="20" v-text="`mdi-account-multiple-outline`"></v-icon>
							</v-list-item-icon>
						</v-list-item>
					</v-list-group>
					<v-list-item v-if="false" class="pt-2">
						<v-list-item-title>
							<span>{{ $t('app.label.ROLES') }}</span>
							<user-roles-component />
						</v-list-item-title>
					</v-list-item>
					<v-list-group v-if="getAdvancedMode && false">
						<template v-slot:activator>
							<v-list-item-title>
								{{ $t('app.label.ADVANCED_MODE') }}
							</v-list-item-title>
						</template>
						<v-list-item @click="handleResetUIConfigs">
							<v-list-item-title class="text-wrap">
								{{ $t('app.label.RESET_UI_CONFIGS') }}
							</v-list-item-title>
						</v-list-item>
					</v-list-group>
					<v-list-item class="user-info-popup">
						<entity-form
							details-fields-name="userInfo"
							:input-entity="getUser"
							:read-only-cols="1"
							disable-actions
						/>
					</v-list-item>
					<v-list-item @click="logout"> {{ $t('app.label.LOGOUT') }} </v-list-item>
				</v-list>
			</v-menu>
		</div>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import UserRolesComponent from '@/layout/UserRolesComponent';
import { localeChanged } from 'vee-validate';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityForm from '@/components/commons/EntityForm';

export default {
	name: 'ApplicationNavigationToolbarRightControlsComponent',
	components: { UserRolesComponent, EntityForm },
	props: {
		shiftLeft: {
			type: Number,
			default: 10,
		},
	},
	computed: {
		...mapGetters('applicationState', {
			getNotifications: 'getNotifications',
			getUser: 'getUser',
			getPermissions: 'getPermissions',
		}),
		...mapGetters('config', {
			getDefaultConfigurationByName: 'getDefaultConfigurationByName',
			getAdvancedMode: 'getAdvancedMode',
			getHelpEnabled: 'getHelpEnabled',
			getIsprod: 'getIsprod',
		}),
		computedUserName() {
			if (this.getUser && this.getUser['name']) {
				return this.getUser['name'];
			} else {
				return 'No User Name';
			}
		},
		computedShortUserName() {
			let name;
			if (this.getUser && this.getUser['name']) {
				name = this.getUser['name'];
			} else {
				name = 'Not Available';
			}
			let splitName = name.trim().split(' ');

			let result;
			if (splitName.length > 1) {
				result = `${splitName[0].charAt(0)}${splitName[1].charAt(0)}`;
			} else {
				result = `${splitName[0].charAt(0)}${splitName[0].charAt(1)}`;
			}

			return result;
		},
		computedRoles() {
			return [...new Set(this.getPermissions.map((el) => el.role))];
		},
		computedNavStyle() {
			return this.getIsprod ? 'prod-nav' : '';
		},
		computedAuthDemoMode() {
			if (this.getUser) {
				return this.getUser['authDemoMode'];
			} else {
				return false;
			}
		},
		computedDefaultTz() {
			if (this.getDefaultConfigurationByName('defaultTimezone')) {
				return this.$moment
					.tz(this.getDefaultConfigurationByName('defaultTimezone').value)
					.format('z');
			} else {
				return null;
			}
		},
		computedDefaultTzDetailed() {
			if (this.getDefaultConfigurationByName('defaultTimezone')) {
				return this.$moment
					.tz(this.getDefaultConfigurationByName('defaultTimezone').value)
					.format('Z z');
			} else {
				return null;
			}
		},
	},
	methods: {
		setLocale(locale) {
			this.$i18n.locale = locale;
			EventBus.$emit('locale-changed', locale);
			localeChanged();
			this.$store.dispatch('config/updateLocalStorageConfiguration', {
				name: 'UILocale',
				value: locale,
			});
		},
		async logout() {
			await RepositoryFactory.get('repoUser').logout();
			document.location.href = '/index.jsp';
		},
		changeRole(role) {
			this.$store.dispatch('applicationState/setUser', { roles: [role], authDemoMode: true });
		},
		handleResetUIConfigs() {
			this.$store.dispatch('applicationState/cleanupTableConfigs');
			this.$store.dispatch('history/cleanupLastVisited');
			EventBus.$emit('cleanupDrafts', {});
		},
	},
};
</script>

<style scoped>
>>> .user-info-popup {
	border-bottom: solid 1px rgba(98, 109, 130, 0.2);
	font-weight: 400;
	font-size: 12px;
	line-height: 16px;
	min-width: 300px;
}
</style>
