<template>
	<div>
		<entity-list-advanced-filter-right-panel />

		<v-navigation-drawer
			v-if="!leftBarDrawer"
			app
			:mini-variant="leftMiniVariant"
			mini-variant-width="56"
			permanent
			clipped
			floating
			stateless
			fixed
			class="nc-style-guide-left-navigation-panel"
			:style="`${
				systemInfo?.mwInfo?.displayAdvanceMWBanner && !systemInfo?.mwInfo?.restricted
					? 'top:116px'
					: systemInfo?.mwInfo?.restricted
					? 'top:96px'
					: getGlobalSubTabs.length > 0
					? 'top: 85px'
					: 'top: 56px'
			}`"
		>
			<vue-perfect-scrollbar
				id="leftNav"
				ref="leftNav"
				v-scroll:#leftNav="onLeftNavScroll"
				:settings="leftNavScrollSettings"
				:style="`height: ${leftNavHeight - (getGlobalSubTabs.length > 0 ? 135 : 75)}px;`"
				class="pt-2"
			>
				<v-tabs vertical slider-size="3">
					<v-tab
						v-for="item in computedLeftNavigationMenuItems"
						:key="item.name"
						:to="item.route"
						style="height: 46px"
						:class="leftMiniVariant ? 'menu-tab-collapsed' : 'justify-start'"
						class=""
						:disabled="!checkRouteAccess(item.name) || item.isNoAccessTest"
						@click="goTo(item)"
					>
						<v-tooltip right nudge-right="8" :disabled="!leftMiniVariant">
							<template v-slot:activator="{ on }">
								<div class="d-flex flex-row align-center justify-start" v-on="on">
									<v-icon>{{ item.icon || '$vuetify.icons.' + item.customIcon }}</v-icon>
									<span v-if="!leftMiniVariant" class="pl-2 menu-tab-label-text">
										{{ $t(item.titleLocalizationKey) }}
									</span>
									<entity-secure-no-access-icon
										v-if="!checkRouteAccess(item.name) || item.isNoAccessTest"
									/>
									<v-icon
										v-if="item.isBeta"
										size="20"
										color="red"
										style="position: absolute; bottom: 2px; right: 1px"
									>
										{{ globalIcons.label.beta }}
									</v-icon>
								</div>
							</template>
							<span>{{ $t(item.titleLocalizationKey) }}</span>
						</v-tooltip>
					</v-tab>
				</v-tabs>
			</vue-perfect-scrollbar>

			<div
				class="px-3 py-4"
				:style="`position: relative; bottom: ${
					getGlobalSubTabs.length > 0 ? '29' : '0'
				}px; padding-top: 20px; padding-bottom: 20px`"
			>
				<v-tooltip right>
					<template v-slot:activator="{ on }">
						<v-btn
							icon
							name="left-menu-toggle-details"
							aria-label="left-menu-toggle-details"
							v-on="on"
							@click="leftMiniVariant = !leftMiniVariant"
						>
							<v-icon v-if="leftMiniVariant">{{ globalIcons.joystick.doubleRight }}</v-icon>
							<v-icon v-if="!leftMiniVariant">{{ globalIcons.joystick.doubleLeft }}</v-icon>
						</v-btn>
					</template>
					<span v-if="leftMiniVariant">{{ $t('app.hint.MAIN_MENU_EXPAND_HINT') }}</span>
					<span v-if="!leftMiniVariant">{{ $t('app.hint.MAIN_MENU_COLLAPSE_HINT') }}</span>
				</v-tooltip>
			</div>
		</v-navigation-drawer>

		<!--
		<v-navigation-drawer
			v-model="leftBarDrawer"
			app
			width="306"
			:style="`${getGlobalSubTabs.length > 0 ? 'top: 86px' : 'top: 56px'}; z-index: 3`"
			stateless
			floating
			clipped
			color="white"
			class="nc-style-guide-left-navigation-floating-panel"
		>
			<application-navigation-left-panel-component />
		</v-navigation-drawer>
		-->

		<!--
		<v-navigation-drawer
			v-model="rightBarDrawer"
			app
			right
			clipped
			floating
			:permanent="computedPermanentRightNavigationBar"
			:temporary="!computedPermanentRightNavigationBar"
			color="white"
			width="260"
			:style="`${getGlobalSubTabs.length > 0 ? 'top: 86px' : 'top: 56px'}; z-index: 3`"
		>
			<application-navigation-right-panel-component
				@pinRightPanel="pinRightPanel"
				@unPinRightPanel="unPinRightPanel"
			/>
		</v-navigation-drawer>
		-->

		<v-app-bar
			app
			:color="computedColorStyle"
			class="nc-style-guide-app-toolbar"
			clipped-left
			clipped-right
			short
			flat
			elevation="0"
		>
			<v-toolbar-items>
				<div
					class="nc-style-guide-app-toolbar-item d-flex flex-row align-center justify-center naval"
				>
					<v-img
						height="18"
						width="28"
						max-height="18"
						max-width="28"
						:src="require('@/assets/logo-small.svg')"
					></v-img>
				</div>
				<div
					class="nc-style-guide-app-toolbar-item d-flex flex-row align-center justify-center tmo-header-app-name"
				>
					{{ $t('app.label.APP_NAME') }}
				</div>
				<div
					class="nc-style-guide-app-toolbar-item d-flex flex-row align-center justify-center cobalt"
				>
					<v-btn
						name="toggle-quick-access-panel"
						aria-label="toggle-quick-access-panel"
						icon
						@click="toggleLeftBar"
					>
						<v-icon color="white">{{ globalIcons.label.menu }}</v-icon>
					</v-btn>
				</div>
				<!--				<div
					class="nc-style-guide-app-toolbar-item d-flex flex-row align-center justify-center denim"
				>
					<v-btn
						icon
						name="open-global-search"
						aria-label="open-global-search"
						@click="openGlobalSearch"
					>
						<v-icon color="white">{{ globalIcons.actions.magnify }}</v-icon>
					</v-btn>
				</div>-->
			</v-toolbar-items>

			<global-tabs-component />

			<application-navigation-toolbar-right-controls-component
				:class="computedClassStyle"
				style="position: absolute; right: 0; top: 8px"
			/>
		</v-app-bar>
	</div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';
import VuePerfectScrollbar from 'vue-perfect-scrollbar';
import {
	resolveRouteActionAccess,
	resolveRouteRegistered,
	resolveRouteShowByName,
} from '@/plugins/casl/route-access-resolver';
import EntitySecureNoAccessIcon from '../components/commons/security/access-control/EntitySecureNoAccessIcon';
import GlobalTabsComponent from '@/layout/GlobalTabsComponent';
import ApplicationNavigationToolbarRightControlsComponent from '@/layout/ApplicationNavigationToolbarRightControlsComponent';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import store from '@/store/store';
//import ApplicationNavigationLeftPanelComponent from '@/layout/ApplicationNavigationLeftPanelComponent';
import { EventBus } from '@/plugins/event-bus';
//import ApplicationNavigationRightPanelComponent from '@/layout/ApplicationNavigationRightPanelComponent';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import EntityListAdvancedFilterRightPanel from '@/components/commons/EntityListAdvancedFilterRightPanel';

export default {
	name: 'ApplicationNavigationComponent',
	components: {
		EntityListAdvancedFilterRightPanel,
		//ApplicationNavigationLeftPanelComponent,
		ApplicationNavigationToolbarRightControlsComponent,
		GlobalTabsComponent,
		EntitySecureNoAccessIcon,
		VuePerfectScrollbar,
	},
	data() {
		return {
			leftBarDrawer: false,
			selectedMenuItem: null,
			displaySearch: false,
			dialogShortDescription: false,
			tempEntity: null,
			tempShortDescription: null,
			tempEntityRoute: null,
			selectedChips: [],
			rightBarDrawer: false,
			rightBarPermanent: true,
			leftNavHeightBase: 684,
			leftNavScrollBase: 684,
			leftNavScrollSettings: {
				maxScrollbarLength: 60,
				wheelSpeed: 0.5,
				suppressScrollX: true,
			},

			leftMiniVariant: true,
		};
	},
	computed: {
		computedSmallScreen() {
			switch (this.$vuetify.breakpoint.name) {
				case 'xs':
					return true;
				case 'sm':
					return true;
				case 'md':
					return false;
				case 'lg':
					return false;
				case 'xl':
					return false;
				default:
					return false;
			}
		},
		computedPermanentRightNavigationBar() {
			let result = true;
			if (this.computedSmallScreen) {
				result = false;
			} else {
				result = this.rightBarPermanent;
			}
			return result;
		},
		computedLeftNavigationMenuItems() {
			let menu = ConfigurationFactory.get('menuGlobal', 'ui');
			menu = menu
				.filter((el) => {
					return el.subModuleName ? this.checkSubModule(el.subModuleName) : true;
				})
				.filter((el) => {
					return this.checkRouteShow(el);
				})
				.filter((el) => {
					if (!this.getBetaFunctionality) {
						return !el['isBeta'];
					}
					return true;
				});
			return menu.sort((a, b) => {
				return a.order - b.order;
			});
		},

		leftNavHeight() {
			if (this.$vuetify.breakpoint.height - 56 < this.leftNavHeightBase) {
				return this.$vuetify.breakpoint.height - 56;
			} else {
				return this.$vuetify.breakpoint.height - 56;
			}
		},
		computedColorStyle() {
			return this.getIsprod ? 'prod' : 'sonic';
		},
		computedClassStyle() {
			return this.getIsprod ? 'mr-4 prod-nav' : 'mr-4';
		},
		...mapState('catalog', {
			context: 'context',
			tags: 'tags',
		}),
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		...mapGetters('config', {
			getBetaFunctionality: 'getBetaFunctionality',
			systemInfo: 'getSystemInfo',
			getIsprod: 'getIsprod',
		}),
		...mapGetters('applicationState', {
			getSubModule: 'getSubModule',
			getGlobalSubTabs: 'getGlobalSubTabs',
		}),
	},
	watch: {
		rightBarDrawer(newValue, oldValue) {
			if (newValue !== oldValue) {
				EventBus.$emit('rightPanelStateChange', newValue);
			}
		},
	},
	mounted() {
		EventBus.$on('openRightPanel', (_) => {
			this.rightBarDrawer = true;
		});

		EventBus.$on('closeLeftPanel', (_) => {
			this.leftBarDrawer = false;
		});
	},
	methods: {
		checkSubModule(subModuleName) {
			return this.getSubModule(subModuleName);
		},
		goTo(menuItem) {
			this.selectedMenuItem = menuItem.name;
			this.rightDrawer = true;
		},
		toggleLeftBar() {
			this.leftBarDrawer = !this.leftBarDrawer;
		},
		displayShortDescription(item) {
			this.tempEntity = item;
			this.tempShortDescription = {
				details: TypeMetaFactory.getFormConfigName(item?.type),
				repository: TypeMetaFactory.getRepoName(item?.type),
			};
			this.tempEntityRoute = TypeMetaFactory.getRouteName(item?.type)
				? TypeMetaFactory.prepareRouteByEntity(item)
				: null;
			this.dialogShortDescription = true;
		},

		checkRouteAccess(routeName) {
			return resolveRouteActionAccess(
				{ name: routeName },
				store.getters['applicationState/getUser'],
				'read'
			);
		},
		checkRouteShow(routeEl) {
			return (
				resolveRouteRegistered(routeEl.route) &&
				resolveRouteShowByName(routeEl.name) &&
				resolveRouteActionAccess({ name: routeEl.name }, null, 'show')
			);
		},
		onLeftNavScroll(evt) {
			this.leftNavScrollBase = evt.target.scrollTop;
		},
		unPinRightPanel() {
			this.rightBarPermanent = false;
			this.rightBarDrawer = false;
		},
		pinRightPanel() {
			this.rightBarPermanent = true;
			this.rightBarDrawer = true;
		},
		openGlobalSearch() {
			this.$router.push({ name: 'global-search' }).then((result) => {
				EventBus.$emit('add-global-tab', {
					route: {
						name: result.name,
						fullPath: result.fullPath,
						meta: result.meta,
					},
					title: this.$t('app.label.SEARCH'),
					icon: 'mdi-magnify',
				});
			});
		},
	},
};
</script>

<style scoped>
>>> .nc-style-guide-app-toolbar .v-toolbar__content {
	padding: 0 !important;
	margin: 0 !important;
}

>>> .nc-style-guide-app-toolbar-item {
	width: 56px;
	height: 56px;
	align-content: center;
	justify-content: center;
}

>>> .nc-style-guide-navigation-toolbar-item {
	width: 90px !important;
	height: 45px !important;
	padding-left: 0px;
	margin-left: -47px;
}

>>> .nc-style-guide-navigation-toolbar-item-icon {
	padding-left: 55px;
}

>>> .nc-style-guide-navigation-toolbar-search {
	/*height: 45px;*/
}

>>> .nc-style-guide-navigation-toolbar-search-input .v-input__control {
	min-height: 40px !important;
	max-height: 40px !important;
	min-width: 400px !important;
}

>>> .nc-style-guide-context-panel .v-navigation-drawer__content {
	background-color: white !important;
	height: 100%;
}

>>> .nc-style-guide-context-panel-card {
	margin-left: 1px !important;
	border-radius: 3px !important;
	/*box-shadow: 0px 0px 2px rgba(0, 0, 0, 0.09), 0px 5px 25px rgba(0, 0, 0, 0.06), 0px 1px 5px rgba(4, 11, 23, 0.04)!important;*/
	/*box-shadow: 0px 2px 5px rgba(0, 0, 0, 0.1)!important;*/
}

>>> .nc-style-guide-context-panel-card-top {
	border-top-left-radius: 0px !important;
	margin-bottom: 1px !important;
}

>>> .scroll-area {
	height: 300px;
}

.nc-style-guide-left-navigation-panel {
	background-color: transparent !important;
}

>>> .nc-style-guide-left-navigation-panel.v-navigation-drawer {
	overflow: hidden !important;
	background-color: rgba(0, 0, 0, 0) !important;
	border: none !important;
	z-index: 0 !important;
}

>>> .menu-tab-collapsed.v-tab {
	max-width: 56px !important;
	min-width: 56px !important;
}

>>> .menu-tab-label-text {
	text-transform: none;
	font-size: 0.875rem;
}

.nc-style-guide-left-navigation-floating-panel {
	-webkit-box-shadow: 0 1px 1px rgba(4, 10, 21, 0.04), 0 3px 14px rgba(4, 12, 29, 0.09),
		0 0 1px rgba(7, 13, 26, 0.27) !important;
	-moz-box-shadow: 0 1px 1px rgba(4, 10, 21, 0.04), 0 3px 14px rgba(4, 12, 29, 0.09),
		0 0 1px rgba(7, 13, 26, 0.27) !important;
	box-shadow: 0 1px 1px rgba(4, 10, 21, 0.04), 0 3px 14px rgba(4, 12, 29, 0.09),
		0 0 1px rgba(7, 13, 26, 0.27) !important;
}

.tmo-header-warning {
	margin-top: 56px;
	width: 100%;
	z-index: 10;
	font-size: 13px;
	color: black;
	position: fixed;
}

>>> .tmo-header-app-name {
	color: #fff !important;
	background: rgba(0, 43, 128, 0.8);
	font-weight: 600;
	font-size: 15px;
}

>>> .tmo-header-warning .v-toolbar__content {
	justify-content: center;
}

.alert-icon {
	margin-bottom: 3px;
	margin-right: 10px;
}
</style>
