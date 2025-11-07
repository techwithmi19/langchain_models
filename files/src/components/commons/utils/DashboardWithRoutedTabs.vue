<template>
	<v-container v-if="dashboardTabs" fluid>
		<dashboard-view-header :enable-guide="false" :guide-page="$route.meta.helpPage" />
		<v-tabs :value="activeTab" show-arrows color="primary" optional class="mt-6">
			<v-tabs-slider color="primary"></v-tabs-slider>

			<v-tab
				v-for="tab in computedTabs"
				:key="tab.id"
				:disabled="!tabAccess(tab)"
				:name="`tab-${tab.id}`"
				:aria-label="`tab-${tab.id}`"
				:to="{ name: tab.routeName }"
			>
				{{ $t(tab.localizationKey) }}
				<entity-secure-no-access-icon v-if="!tabAccess(tab)" />

				<v-icon v-if="tab.isBeta" size="20" color="red" class="beta-sign">
					{{ globalIcons.label.beta }}
				</v-icon>
			</v-tab>
			<v-tabs-items>
				<router-view></router-view>
			</v-tabs-items>
		</v-tabs>
	</v-container>
</template>

<script>
import { mapGetters } from 'vuex';
import { resolveRouteShowByName } from '@/plugins/casl/route-access-resolver';
import EntitySecureNoAccessIcon from '../../../components/commons/security/access-control/EntitySecureNoAccessIcon';
import DashboardViewHeader from '@/components/commons/utils/DashboardViewHeader';
import ViewTabBasicFiltering from '../../../utils/mixins/ViewTabBasicFiltering';
import findIndex from 'lodash-es/findIndex';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';

export default {
	name: 'DashboardWithRoutedTabs',
	components: { DashboardViewHeader, EntitySecureNoAccessIcon },
	mixins: [ViewTabBasicFiltering],
	props: {
		tabs: {
			type: Array,
		},
		type: {
			type: String,
		},
		level: {
			type: Number,
			default: null,
		},
		customFilter: {
			type: Function,
		},
	},
	data() {
		return {
			dashboardTabs: [],
			lastActiveTab: 0,
		};
	},
	computed: {
		activeTab: {
			get: function () {
				let activeTab = findIndex(this.computedTabs, (el) => {
					return el.routeName === this.$route.name;
				});

				return activeTab;
			},
			set: function () {},
		},
		...mapGetters('config', {
			getDebugMode: 'getDebugMode',
			getAdvancedMode: 'getAdvancedMode',
		}),
		...mapGetters('applicationState', {
			getPermissionType: 'getPermissionType',
		}),
		computedTabs() {
			if (this.getDebugMode) {
				return this.dashboardTabs
					.filter((tab) => !tab.hidden)
					.filter((tab) => {
						return !this.customFilter || this.customFilter(tab);
					});
			}
			let localTabs = this.basicFilteredViewTabs(this.dashboardTabs);
			localTabs = localTabs
				.filter((tab) => !tab.hidden)
				.filter((tab) => {
					return (
						resolveRouteShowByName(tab.routeName) && (!this.customFilter || this.customFilter(tab))
					);
				});
			return localTabs;
		},
	},
	watch: {
		type() {
			this.init();
		},
		'$i18n.locale': {
			handler(value) {
				this.init();
			},
			deep: true,
		},
	},
	mounted() {
		this.init();
	},
	methods: {
		init() {
			if (this.type) {
				this.dashboardTabs = ConfigurationFactory.get(this.type, 'ui');
			} else {
				this.dashboardTabs = this.tabs;
			}
		},
		tabAccess(tab) {
			return (
				this.$can('read', this.getPermissionType(tab.routeName)) || this.$can('read', tab.routeName)
			);
		},
	},
};
</script>

<style scoped>
.beta-sign {
	position: absolute;
	right: -4px;
	top: 0;
}
.amaranth--text:not(:last-child) {
	right: -10px !important;
}
.amaranth--text ~ .beta-sign {
	right: 0;
}
</style>
