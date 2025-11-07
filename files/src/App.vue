<template>
	<v-app style="background-color: #f7f5fb">
		<div class="print-header">{{ $t('app.print.HEADER') }}</div>
		<application-navigation-component
			v-if="getInitializationError === null || getInitializationError === undefined"
		/>
		<v-app-bar
			v-if="getGlobalSubTabs.length > 0"
			app
			flat
			clipped-right
			clipped-left
			style="top: 56px; max-height: 30px; z-index: 1"
			class="nc-sub-tab-bar london_fog"
		>
			<div class="d-flex flex-row">
				<v-btn
					:to="mainSubTabRoute"
					text
					:exact="false"
					height="30"
					width="200"
					class="london_fog"
					active-class="bg"
					plain
					tile
				>
					{{ $t('app.label.MAIN') }}
				</v-btn>
				<div
					v-for="[idx, subTab] of getGlobalSubTabs.entries()"
					:key="subTab.componentKey"
					class="d-flex flex-row"
				>
					<div
						v-if="idx === 0 && computedActiveIndex !== idx && computedActiveIndex !== -1"
						class="py-1 px-1"
					>
						<v-divider vertical />
					</div>
					<div class="d-flex flex-row">
						<v-btn
							text
							:to="{ name: subTab.routeName, params: { id: subTab.componentKey } }"
							height="30"
							class="london_fog"
							active-class="bg"
							plain
							tile
							:width="secondLevelTabMaxWidth"
						>
							<entity-truncated-field
								:field-text="
									$t('app.label.CREATION') +
									' ' +
									$t(`app.dynamic.types.short.${subTab.entityType}`)
								"
								:max-length-override="secondLevelTabTextMaxLength"
								style="overflow: hidden !important"
							/>
						</v-btn>
						<v-btn
							:input-value="
								$route.name === 'new-entity' && $route.params.id === subTab.componentKey
							"
							icon
							small
							tile
							plain
							height="30"
							class="london_fog"
							active-class="bg"
							@click="closeSubTab(subTab)"
						>
							<v-icon size="20">{{ globalIcons.actions.close }}</v-icon>
						</v-btn>
					</div>
					<div
						v-if="!(idx === computedActiveIndex || idx === computedActiveIndex - 1)"
						class="py-1 px-1"
					>
						<v-divider vertical />
					</div>
				</div>
			</div>
		</v-app-bar>
		<v-main
			v-if="getInitializationError === null || getInitializationError === undefined"
			:style="`padding-bottom: 60px;${
				getGlobalSubTabs.length > 0
					? 'padding-top: 86px'
					: 'padding-bottom: 60px; padding-top: 56px'
			}`"
		>
			<v-toolbar
				v-if="systemInfo?.mwInfo?.restricted"
				height="40px"
				short
				flat
				color="sand"
				class="tmo-header-warning"
			>
				<v-icon color="#ffb02e" small class="alert-icon">mdi-alert</v-icon>
				We are currently performing scheduled maintenance. Some Functions may not work as expected,
				Apologies for the Inconvenience
			</v-toolbar>
			<v-toolbar
				v-if="systemInfo?.mwInfo?.displayAdvanceMWBanner && !systemInfo?.mwInfo?.restricted"
				height="60px"
				short
				flat
				color="sand"
				class="tmo-header-warning"
			>
				<v-icon color="#ffb02e" small class="alert-icon">mdi-alert</v-icon>
				<span class="pl-3" v-html="systemInfo?.mwInfo?.bannerDescription"></span>
			</v-toolbar>
			<breadcrumb v-if="showBreadcrumbs" class="ml-3"> </breadcrumb>
			<div
				v-if="!systemInfo?.mwInfo?.displayAdvanceMWBanner"
				class="tmo-header-app-version pt-2 overline"
			>
				<div v-if="getIsprod"><span class="text-h6 font-weight-bold">Production</span></div>
				{{ systemInfo?.mwInfo?.environmentName }} v{{ appVersion }}
			</div>
			<can v-slot="{ allowed }" do="read" :on="$route.name" pass-through>
				<template v-if="allowed">
					<keep-alive :max="10">
						<router-view v-if="isKeepAliveRoute" :key="$route.fullPath" />
					</keep-alive>
					<router-view v-if="!isKeepAliveRoute" />
				</template>

				<user-interface-debug>
					{{ `Route access allowed: ${allowed}` }}
				</user-interface-debug>
			</can>

			<application-wide-components />
		</v-main>

		<v-main v-else>
			<v-container fluid>
				<v-alert type="error">
					{{
						`Application cannot be initialized due to lack of network access to backend server. Error message: ${getInitializationError.message}. Please, reach system administrator.`
					}}
				</v-alert>
				<div class="d-flex flex-row justify-end">
					<v-btn color="red" text @click="logout">
						{{ $t('app.label.LOGOUT') }}
					</v-btn>
				</div>
			</v-container>
		</v-main>

		<v-snackbar
			v-model="snackbar"
			:timeout="5000"
			top
			right
			content-class="pa-0 ma-0"
			class="notification_style"
			tile
		>
			<v-alert
				border="left"
				colored-border
				:color="snackbarColor"
				class="ma-0"
				tile
				style="background-color: transparent"
			>
				<div class="body-2 px-1 py-2">
					{{ snackbarText }}
				</div>
			</v-alert>
			<template v-slot:action>
				<v-btn icon @click.stop="snackbar = false">
					<v-icon color="white">{{ globalIcons.actions.close }}</v-icon>
				</v-btn>
			</template>
		</v-snackbar>
		<div
			class="d-flex flex-row justify-center body-2 blue-grey--text no-print"
			style="padding-top: 5px; padding-bottom: 5px"
		>
			{{ `PARTNER CONFIGURATION WIZARD (PCW): v${appVersion} (FE), ${systemInfo?.version} (BE)` }}
		</div>
		<div class="print-footer">{{ $t('app.print.FOOTER') }}</div>
		<session-expiration-dialog
			:showDialog="showSessionExpirationDialog"
			:currentTime="modalSessionCountdown"
			:loading="isLoadingRenewSession"
			@onContinue="renewSession"
			@onLogout="logout"
		></session-expiration-dialog>
	</v-app>
</template>

<script>
import { mapGetters } from 'vuex';
import ApplicationNavigationComponent from './layout/ApplicationNavigationComponent';
import Breadcrumb from './layout/components/Breadcrumb';
import { EventBus } from './plugins/event-bus';
import { defineAbilityFor } from './plugins/casl/abilities';
import { TreeManagement } from '@/utils/TreeManagement';
import findIndex from 'lodash-es/findIndex';
import round from 'lodash-es/round';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import EntityTruncatedField from '@/components/commons/EntityTruncatedField';
import find from 'lodash-es/find';
import { localeChanged } from 'vee-validate';
import UserInterfaceDebug from '@/components/commons/utils/UserInterfaceDebug';
import ApplicationWideComponents from '@/ApplicationWideComponents';
import SessionExpirationDialog from '@/components/commons/tmo/SessionExpirationDialog';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import {
	DEFAULT_LOCAL_TIMEOUT,
	DEFAULT_SERVER_TIMEOUT,
	DEFAULT_SERVER_NOTIFICATION_TIMEOUT,
} from '@/utils/mixins/enums/tmo/constants';
import Formatters from '@/utils/Formatters';
import { PageLifecycle } from '@/utils/repository/catalog/common/pageLifecycle';

export default {
	name: 'App',
	components: {
		ApplicationWideComponents,
		UserInterfaceDebug,
		EntityTruncatedField,
		Breadcrumb,
		ApplicationNavigationComponent,
		SessionExpirationDialog,
	},
	metaInfo: {
		title: 'Partner Configuration Wizard',
		htmlAttrs: {
			lang: 'en',
			amp: true,
		},
	},
	data() {
		return {
			snackbar: false,
			snackbarText: '',
			snackbarColor: '',
			unsubscribe: null,
			notifications: [],
			mainSubTabRoute: null,
			bottomSheet: true,
			mainPages: ['partners', 'wholesale-prices', 'auto-configuration-rules', 'change-requests'],
			modalSessionCountdown: null, // Modal timer text
			modalSessionInterval: null, // setInterval to count modal time
			sessionTimeout: null, // setTimeout server time
			localTimeout: null,
			sessionDuration: null,
			notificationDuration: null,
			lastSessionRenewal: null, // Last time the user renewed the session, in ms
			hasUserClickedSinceLastKeepalive: false,
			showSessionExpirationDialog: false,
			isLoadingRenewSession: false,
			TIMEOUT_FORMAT: Formatters.TIMEOUT_FORMAT,
			pageLifecycle: new PageLifecycle(),
			systemInfo: null,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		...mapGetters('config', {
			getBetaFunctionality: 'getBetaFunctionality',
			getIsprod: 'getIsprod',
		}),
		...mapGetters('applicationState', {
			getUser: 'getUser',
			getInitializationError: 'getInitializationError',
			getGlobalSubTabs: 'getGlobalSubTabs',
		}),
		...mapGetters('catalog', {}),
		computedActiveIndex() {
			return findIndex(this.getGlobalSubTabs, (el) => {
				return el.componentKey === this.$route.params.id;
			});
		},
		secondLevelTabMaxWidth() {
			if (this.getGlobalSubTabs && this.getGlobalSubTabs.length > 0) {
				let width = (this.$vuetify.breakpoint.width - 500) / this.getGlobalSubTabs.length;
				return width <= 300 ? width : 300;
			} else {
				return 150;
			}
		},
		secondLevelTabTextMaxLength() {
			return round((this.secondLevelTabMaxWidth - 50) / 6);
		},
		artifactVersion() {
			return process.env.VUE_APP_ARTIFACT_VERSION;
		},
		appVersion() {
			return process.env.PACKAGE_VERSION || '0';
		},
		showBreadcrumbs() {
			return !this.mainPages.includes(this.$route.name);
		},
		isKeepAliveRoute() {
			const NOT_KEEP_ALIVE_PAGE_ROUTES = [
				'guide',
				'change-request-new',
				'change-request',
				'change-request-modify',
				'slo-pricing',
			];

			return !NOT_KEEP_ALIVE_PAGE_ROUTES.includes(this.$route.name);
		},
	},
	watch: {
		$route(to, from, next) {
			this.$store.dispatch('catalog/setContextEntity', {
				value: {},
			});

			if (to.name !== 'new-entity') {
				this.mainSubTabRoute = to.fullPath;
			}
		},
		'$vuetify.breakpoint.name': {
			handler(newVal, oldVal) {
				if (['xs', 'sm', 'md'].includes(newVal)) {
					this.$emit('changeTextMaxLength', 15);
					this.$store.dispatch('applicationState/setTextMaxLength', 15);
				} else if (['lg'].includes(newVal)) {
					this.$emit('changeTextMaxLength', 35);
					this.$store.dispatch('applicationState/setTextMaxLength', 35);
				} else if (['xl'].includes(newVal)) {
					this.$emit('changeTextMaxLength', 45); // UUID length
					this.$store.dispatch('applicationState/setTextMaxLength', 45);
				} else {
					this.$emit('changeTextMaxLength', 25);
					this.$store.dispatch('applicationState/setTextMaxLength', 25);
				}
			},
			immediate: true,
		},
		showSessionExpirationDialog: {
			handler(newVal) {
				if (newVal) {
					clearInterval(this.modalSessionInterval);
					this.modalSessionInterval = setInterval(() => {
						let modalTimeLeft = this.$moment.duration(this.sessionTimeLeft());
						this.modalSessionCountdown = this.$moment
							.utc(modalTimeLeft.asMilliseconds())
							.format(Formatters.TIMEOUT_FORMAT);

						if (modalTimeLeft.asSeconds() <= 0) {
							clearInterval(this.modalSessionInterval);
							this.logout();
						}
					}, 1000);
				}
			},
		},
	},
	async created() {
		this.$store.dispatch('history/loadLastVisited');

		const changeRequest = localStorage.getItem('versioning/selectChangeRequest'); // restore CR from LocalStorage
		if (changeRequest) {
			this.$store.commit('versioning/selectChangeRequest', changeRequest);
		}

		const fetchModeString = localStorage.getItem('catalog/setFetchMode'); // restore FetchMode from LocalStorage
		if (fetchModeString) {
			const fetchMode = JSON.parse(fetchModeString);
			if (fetchMode) this.$store.commit('catalog/setFetchMode', fetchMode);
		}

		this.$store.dispatch('config/loadLocalStorageConfiguration');

		this.$store.dispatch('dictionary/fetchDictionaries');

		this.$store.dispatch('promotion/fetchPromotion');

		this.$store.dispatch('permission/fetchUserPermission');

		this.$store.dispatch('catalog/refreshAllReferences');

		this.systemInfo = await RepositoryFactory.get('systemInfo').getSystemInfo();
		this.systemInfo = this.systemInfo.data;
		this.$store.dispatch('config/setSystemInfo', this.systemInfo);

		this.sessionDuration = JSON.parse(this.systemInfo?.sessionDuration ?? DEFAULT_SERVER_TIMEOUT);
		this.notificationDuration = JSON.parse(
			this.systemInfo?.sessionNotificationTimeout ?? DEFAULT_SERVER_NOTIFICATION_TIMEOUT
		);

		this.lastSessionRenewal = this.$moment().valueOf();
		this.setSessionTimeout();

		this.unsubscribe = this.$store.subscribe((mutation, state) => {
			if (mutation.type === 'applicationState/setUser') {
				this.$ability.update(defineAbilityFor(state.applicationState['user']).rules);
				this.$store.dispatch('config/loadLocalStorageConfiguration');
			}
		});

		if (this.$keycloak && this.$keycloak['tokenParsed'] && this.getUser) {
			this.$ability.update(defineAbilityFor(this.getUser).rules);
		} else if (this.getUser) {
			// Local mode
			this.$ability.update(defineAbilityFor(this.getUser).rules);
		}

		this.reloadUILocalization();

		const localStorageLocale =
			this.$store.getters['config/getLocalStorageConfigurationByName']('UILocale');
		if (localStorageLocale) {
			this.$i18n.locale = localStorageLocale;
			EventBus.$emit('locale-changed', localStorageLocale);
			localeChanged();
		}
	},
	mounted() {
		EventBus.$on('global-error', (payload) => {
			this.snackbar = true;
			let message;

			if (payload.message) {
				message = payload.message;
				if (payload.extra && payload.extra.changeRequestId) {
					let changeRequest = this.getChangeRequestById(payload.extra.changeRequestId);
					message = `${message} [${changeRequest.name}]`;
				}
			} else {
				message = payload;
			}

			this.snackbarText = message;
			this.snackbarColor = 'error';

			if (payload.code && payload.code !== 'UNKNOWN_CODE') {
				this.errorHandler(payload.code, payload.message);
			}

			this.$store.dispatch('applicationState/addNotification', {
				type: 'error',
				payload: payload.message ? payload : { message: payload },
			});
		});

		EventBus.$on('global-warning', (payload) => {
			this.snackbar = true;
			this.snackbarText = payload;
			this.snackbarColor = 'warning';

			this.$store.dispatch('applicationState/addNotification', {
				type: 'warning',
				payload: {
					message: payload,
				},
			});
		});

		EventBus.$on('global-info', (payload) => {
			this.snackbar = true;
			this.snackbarText = payload;
			this.snackbarColor = 'info';

			this.$store.dispatch('applicationState/addNotification', {
				type: 'info',
				payload: {
					message: payload,
				},
			});
		});

		EventBus.$on('global-success', (payload) => {
			this.snackbar = true;
			this.snackbarText = payload;
			this.snackbarColor = 'success';

			this.$store.dispatch('applicationState/addNotification', {
				type: 'success',
				payload: {
					message: payload,
				},
			});
		});

		EventBus.$on('entity-updated', (payload) => {
			if (payload && payload['id'] && payload['type']) {
				let cachedComponent = TreeManagement.lookupTreeNodes(
					this.$router.app.$children,
					payload['id'],
					'$children'
				);

				let fetchComponent;

				for (let comp of cachedComponent) {
					if (comp['fetch']) {
						fetchComponent = comp;
						fetchComponent.fetch();
					}
				}

				let graphComponents = TreeManagement.lookupTreeNodes(
					this.$router.app.$children,
					'__GRAPH__',
					'$children'
				);

				for (let comp of graphComponents) {
					if (comp['fetch']) {
						comp.fetch();
					}
				}

				if (payload['id']) {
					this.$store.dispatch('cache/purgeItemFromPromiseCache', payload['id']);
				}
			}
		});

		EventBus.$on('entity-deleted', (payload) => {
			// Todo: Handling of entity removal TBD
		});

		if (process.env.NODE_ENV !== 'production') {
			EventBus.$on('*', (type, ...args) => {});
		}

		EventBus.$on('global-sub-tab-close', (payload) => {
			this.closeSubTab(payload);
		});

		EventBus.$on('global-sub-tab-close-without-routing', (payload) => {
			this.closeSubTabWithoutRouting(payload);
		});

		EventBus.$on('reload-ui-locales', (_) => {
			this.reloadUILocalization();
		});

		EventBus.$on('update-default-configuration', (event) => {
			let defaultTz = find(event, ['name', 'defaultTimezone']);

			if (defaultTz) {
				this.$moment.tz.setDefault(defaultTz.value);
			}
		});

		this.pageLifecycle.addEventListener('stateChange', (event) => {
			if (event.state === 'active' || event.state === 'passive') {
				// Recalculate time spent
				if (this.sessionTimeLeft() <= 0) {
					this.logout();
				} else if (this.sessionTimeLeft() <= this.notificationDuration) {
					this.openExpirationModal();
				} else {
					this.setSessionTimeout(true);
				}
			}
		});

		// Set mouseup event listener for client-side timeout
		document.addEventListener('mouseup', () => {
			this.hasUserClickedSinceLastKeepalive = true;
		});

		// Set enter event listener for closing timeout modal
		document.addEventListener('keypress', (event) => {
			if (event.key === 'Enter' && this.showSessionExpirationDialog) {
				this.renewSession();
			}
		});
	},
	beforeDestroy() {
		this.unsubscribe();
	},
	methods: {
		errorHandler(errorCode, errorMessage) {
			if (errorCode === 'PIM-0013') {
				this.$router.push({
					name: '404',
					params: { errorCode: errorCode, errorMessage: errorMessage },
				});
			}
		},
		closeSubTab(subTab) {
			this.$router
				.push(this.mainSubTabRoute)
				.then((_) => {
					this.$store
						.dispatch('applicationState/removeGlobalSubTab', subTab.componentKey)
						.then((_) => {});
				})
				.catch((_) => {
					this.$store
						.dispatch('applicationState/removeGlobalSubTab', subTab.componentKey)
						.then((_) => {});
				});
		},
		closeSubTabWithoutRouting(subTab) {
			this.$store
				.dispatch('applicationState/removeGlobalSubTab', subTab.componentKey)
				.then((_) => {});
		},
		reloadUILocalization() {
			let i18nLocales = ConfigurationFactory.getAllRemote('i18n')?.filter((el) => {
				return !!el.value;
			});
			if (i18nLocales.length > 0) {
				for (let locale of i18nLocales) {
					this.$i18n.setLocaleMessage(locale.name, locale.value);
				}
			}
		},
		async logout() {
			await RepositoryFactory.get('repoUser').logout();
			document.location.href = '/index.jsp';
		},
		async renewSession() {
			this.isLoadingRenewSession = true;
			await RepositoryFactory.get('repoUser').renewUserSession();
			this.showSessionExpirationDialog = false;
			this.hasUserClickedSinceLastKeepalive = false;
			this.isLoadingRenewSession = false;
			clearInterval(this.modalSessionInterval);
			clearTimeout(this.sessionTimeout);
			this.lastSessionRenewal = this.$moment().valueOf();
			this.setSessionTimeout();
		},
		setSessionTimeout(useSessionTimeLeft) {
			const time = useSessionTimeLeft
				? this.sessionTimeLeft() - this.notificationDuration
				: this.sessionDuration - this.notificationDuration;
			clearTimeout(this.sessionTimeout);
			this.sessionTimeout = setTimeout(() => {
				this.openExpirationModal();
			}, time);

			this.setLocalTimeout();
		},
		setLocalTimeout() {
			clearTimeout(this.localTimeout);
			this.localTimeout = setTimeout(() => {
				if (this.hasUserClickedSinceLastKeepalive && !this.showSessionExpirationDialog) {
					this.renewSession();
				} else {
					this.setLocalTimeout();
				}
			}, DEFAULT_LOCAL_TIMEOUT);
		},
		openExpirationModal() {
			this.showSessionExpirationDialog = true;
			clearTimeout(this.sessionTimeout);
			clearTimeout(this.localTimeout);
		},
		sessionTimeLeft() {
			return this.sessionDuration - (this.$moment().valueOf() - this.lastSessionRenewal);
		},
	},
};
</script>

<style lang="scss">
@import 'src/assets/styles/styles.scss';

.tmo-header-app-version {
	color: #e20074;
	position: absolute;
	right: 0;
	top: 0;
	margin-right: 32px;
}
</style>
