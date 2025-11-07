<template>
	<div class="d-flex flex-row align-center">
		<v-chip
			:color="!routesToBeOpenInTabs[$route.name] ? 'white' : computedColor"
			:dark="!!routesToBeOpenInTabs[$route.name]"
			:to="previousNonTabbedRoute"
			label
			:style="routesToBeOpenInTabs[$route.name] ? '' : 'pointer-events: none; user-select: none'"
			class="tab-chip mx-3"
			style="width: 32px; height: 32px; padding: 9px"
			name="global-tabs-go-back"
			aria-label="global-tabs-go-back"
		>
			<v-icon
				size="26"
				:color="routesToBeOpenInTabs[$route.name] ? 'white' : computedColorButtonRoutes"
			>
				{{ globalIcons.label.apps }}
			</v-icon>
		</v-chip>

		<v-sheet :color="computedColor" :max-width="tabsWidth" class="mx-auto">
			<v-slide-group :key="randomKey" show-arrows center-active dark :mobile-breakpoint="tabsWidth">
				<draggable
					v-model="globalTabs"
					class="d-flex flex-row"
					@start="drag = true"
					@end="drag = false"
				>
					<v-slide-item v-for="(tab, idx) in globalTabs" :key="tab['fullPath']" v-slot="{ toggle }">
						<div class="d-flex flex-row align-center">
							<v-divider v-if="idx === 0" vertical class="mr-1 ml-0 pa-0" />
							<v-chip
								:id="`tab_${idx}`"
								class="ma-0 elevation-0 tab-chip"
								:color="tab['fullPath'] === $route.fullPath ? 'white' : computedColor"
								:dark="!(tab['fullPath'] === $route.fullPath)"
								link
								label
								style="width: 200px !important"
								close
								exact
								active-class="black--text"
								:to="tab['route']"
								close-icon="mdi-close"
								:name="`global-tabs-go-to-tab-${tab.title}`"
								:aria-label="`global-tabs-go-to-tab-${tab.title}`"
								@click:close="closeTab(tab)"
								@click="handleSelectTab(tab, toggle)"
								@contextmenu.prevent="handleTabRightClick($event, `tab_${idx}`, tab)"
							>
								<div
									v-if="tab && tab.route && tab.route.meta && tab.route.meta.noContext"
									class="d-flex flex-row align-center"
								>
									<v-icon v-if="tab.icon" size="20" class="mr-1">{{ tab.icon }}</v-icon>
									<span>{{ tab.title }}</span>
								</div>
								<div v-else class="d-flex flex-column" style="overflow: hidden !important">
									<div class="global-tab-title">
										<!-- TODO ask BE to add name property -->
										{{
											tab.route.name === 'partnerId'
												? tab.entity.partnerName
												: tab.entity.name ||
												  tab.entity.promotionName ||
												  tab.entity.mpgName ||
												  tab.entity.brpsName ||
												  tab.entity.irg
										}}
									</div>
									<div class="global-tab-subtitle">
										{{
											tab.route.name === 'partnerId'
												? insertSpaces('Partner')
												: tab.entity.type
												? insertSpaces(tab.entity.type)
												: $t('app.label.NO_TYPE')
										}}
										<span v-if="tab.entity['systemType']">
											{{ ` [${insertSpaces(tab.entity['systemType'])}]` }}
										</span>
									</div>
								</div>
							</v-chip>
							<v-divider vertical class="mx-1 pa-0" />
						</div>
					</v-slide-item>
				</draggable>
			</v-slide-group>
		</v-sheet>

		<template v-if="globalTabs.length > 0">
			<v-tooltip bottom>
				<template v-slot:activator="{ on }">
					<v-chip
						label
						color="white"
						class="tab-chip ml-2"
						style="width: 32px; height: 32px; padding: 9px"
						name="global-tabs-close-all"
						aria-label="global-tabs-close-all"
						v-on="on"
						@click="closeAllTabs"
					>
						<v-icon size="26" color="blue-grey darken-3">{{ globalIcons.actions.close }}</v-icon>
					</v-chip>
				</template>
				<span>{{ $t('app.label.CLOSE_ALL_TABS') }}</span>
			</v-tooltip>
		</template>

		<template v-if="rightClickMenuEnabled">
			<div
				id="rightClickMenu"
				v-click-outside="handleClickOutside"
				:style="`position: absolute; left: ${rightClickMenuWidth}px; top:50px; width: 200px`"
			>
				<!--                :style="`position:absolute; height: ${rightClickMenuHeight}px; width: ${rightClickMenuWidth}px`"-->
				<v-card elevation="1">
					<v-list dense>
						<v-list-item dense @click="handleCloseOthers">
							{{ $t('app.label.CLOSE_OTHER_TABS') }}
						</v-list-item>
						<v-list-item dense @click="closeAllTabs">
							{{ $t('app.label.CLOSE_ALL_TABS') }}
						</v-list-item>
					</v-list>
				</v-card>
			</div>
		</template>
	</div>
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import draggable from 'vuedraggable/src/vuedraggable';
import cloneDeep from 'lodash-es/cloneDeep';
import vClickOutside from 'v-click-outside';

export default {
	name: 'GlobalTabsComponent',
	directives: {
		clickOutside: vClickOutside.directive,
	},
	components: {
		draggable,
	},
	props: {
		numberOfNonScrollableTabs: {
			type: Number,
			default: 5,
		},
		widthLimitAmendment: {
			type: Number,
			default: 0,
		},
	},
	data() {
		return {
			globalTabs: [],
			routesToBeOpenInTabs: {},
			previousNonTabbedRoute: '/',
			tabGroupSelection: null,
			tabsWidth: 800,
			drag: false,
			activeTab: null,
			randomKey: 0,
			tabWidth: 250,
			staticWidthLimitAmendment: 600,
			newPreviousRoute: null,
			rightClickMenuEnabled: false,
			rightClickMenuHeight: 0,
			rightClickMenuWidth: 0,
			rightClickTab: null,
		};
	},
	computed: {
		...mapGetters('applicationState', {
			getGlobalTabs: 'getGlobalTabs',
			getSubModulesRoutes: 'getSubModulesRoutes',
		}),
		...mapGetters('config', {
			getIsprod: 'getIsprod',
		}),
		computedColor() {
			return this.getIsprod ? 'prod' : 'primary';
		},
		computedColorButtonRoutes() {
			return this.getIsprod ? 'prod darken-3' : 'blue-grey darken-3';
		},
	},
	watch: {
		'$vuetify.breakpoint.width': {
			handler(newValue) {
				let availableSpace = newValue - this.staticWidthLimitAmendment - this.widthLimitAmendment;
				let requiredSpace = this.numberOfNonScrollableTabs * this.tabWidth;
				this.tabsWidth = Math.min(availableSpace, requiredSpace);
			},
			deep: true,
			immediate: true,
		},
		numberOfNonScrollableTabs(newValue) {
			let availableSpace =
				this.$vuetify.breakpoint.width - this.staticWidthLimitAmendment - this.widthLimitAmendment;
			let requiredSpace = newValue * this.tabWidth;
			this.tabsWidth = Math.min(availableSpace, requiredSpace);
		},
		widthLimitAmendment(newValue) {
			let availableSpace =
				this.$vuetify.breakpoint.width - this.staticWidthLimitAmendment - newValue;
			let requiredSpace = this.numberOfNonScrollableTabs * this.tabWidth;
			this.tabsWidth = Math.min(availableSpace, requiredSpace);
		},
		$route(to, from) {
			if (!this.routesToBeOpenInTabs[from.name]) {
				if (from.name !== 'new-entity') {
					this.previousNonTabbedRoute = from;
				}
			}

			if (this.routesToBeOpenInTabs[to.name]) {
				if (to?.meta?.noContext) {
				} else {
					if (to.params && to.params._entity) {
						this.$store.dispatch('catalog/setContextEntity', {
							id: this.id,
							value: to.params._entity,
						});
					}
				}
			}

			if (from.name !== 'new-entity') {
				this.newPreviousRoute = from.fullPath;
			}
		},
		globalTabs: {
			handler() {
				this.randomKey = Math.random();
			},
			deep: true,
		},
	},
	created() {
		for (const el of this.$router.options.routes) {
			if (el.meta && el.meta.openInNewTab) {
				this.routesToBeOpenInTabs[el.name] = {};
			}
		}

		if (localStorage.getItem('tabs')) {
			this.globalTabs = JSON.parse(localStorage.getItem('tabs'));
		}

		EventBus.$on('update-routes', (_) => {
			for (const el of this.getSubModulesRoutes) {
				if (el.meta && el.meta.openInNewTab) {
					this.routesToBeOpenInTabs[el.name] = {};
				}
			}
		});

		EventBus.$on('add-global-tab', (payload) => {
			if (this.routesToBeOpenInTabs[payload.route.name]) {
				if (!this.globalTabs.find((el) => el.fullPath === this.$route.fullPath)) {
					this.globalTabs.push({
						...payload,
						fullPath: this.$route.fullPath,
					});
					localStorage.setItem('tabs', JSON.stringify(this.globalTabs));
					this.activeTab = {
						...payload,
						fullPath: this.$route.fullPath,
					};
				}
			}
		});

		EventBus.$on('replace-global-tab', (payload) => {
			let index = this.globalTabs.findIndex((el) => el.entity.id === payload.entity.id);
			this.globalTabs = [
				...this.globalTabs.slice(0, index),
				payload,
				...this.globalTabs.slice(index + 1),
			];
			localStorage.setItem('tabs', JSON.stringify(this.globalTabs));
			this.activeTab = {
				...payload,
				fullPath: this.$route.fullPath,
			};
		});
	},
	mounted() {
		EventBus.$emit('update-routes', {});
	},
	methods: {
		closeTab(tab, noRedirect) {
			EventBus.$emit('remove-global-tab', tab);
			this.globalTabs = this.globalTabs.filter((el) => {
				return el['fullPath'] !== tab['fullPath'];
			});
			localStorage.setItem('tabs', JSON.stringify(this.globalTabs));

			if (this.newPreviousRoute) {
				if (this.newPreviousRoute === tab.fullPath) {
					// Do nothing. Another tab is closed
				} else if (
					this.routesToBeOpenInTabs[this.$route.name] &&
					tab.fullPath !== this.$route.fullPath
				) {
					// Do nothing. Another tab is closed
				} else {
					this.$router.push(this.newPreviousRoute);
				}
			}

			this.activeTab = null;
		},
		closeAllTabs() {
			this.globalTabs = [];
			localStorage.setItem('tabs', JSON.stringify(this.globalTabs));

			if (!this.routesToBeOpenInTabs[this.$route.name]) {
				// Do nothing. Tabs are closed when we are not on tabs
			} else {
				this.$router.push(this.previousNonTabbedRoute);
			}

			this.activeTab = null;
			this.handleClickOutside();
		},
		insertSpaces(string) {
			return this.$t(`app.dynamic.types.full.${string}`);
		},
		handleTabRightClick(event, id, tab) {
			let element = document.getElementById(id);

			this.rightClickMenuWidth = element.offsetLeft + 224;
			this.rightClickTab = cloneDeep(tab);
			this.rightClickMenuEnabled = true;
		},
		handleCloseOthers() {
			let tabs = this.globalTabs;
			for (let tab of tabs) {
				if (this.rightClickTab && this.rightClickTab.fullPath !== tab.fullPath) {
					this.closeTab(tab);
				}
			}

			this.rightClickMenuEnabled = false;
			this.rightClickTab = null;
		},
		handleClickOutside() {
			this.rightClickMenuEnabled = false;
			this.rightClickTab = null;
		},
		handleSelectTab(tab, toggle) {
			this.activeTab = cloneDeep(tab);
			toggle();
		},
	},
};
</script>

<style scoped>
>>> .tab-chip::before {
	opacity: 0 !important;
}

.global-tab-title {
	font-size: 0.85rem !important;
	line-height: 1.1rem !important;
}

.global-tab-subtitle {
	font-size: 0.75rem !important;
	line-height: 0.85rem !important;
}
</style>
