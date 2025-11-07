<template>
	<div v-frag>
		<div class="pb-3 flex-wrap">
			<v-chip
				v-for="item in computedTabs"
				:key="item.id"
				small
				:to="item.route"
				:disabled="!tabAccess(item)"
				active-class="primary--text"
				class="mr-2 mb-2"
				label
				:outlined="selectedItem === item.id"
			>
				{{ $t(item.localizationKey) }}
				<entity-secure-no-access-icon v-if="!tabAccess(item)" />
			</v-chip>
		</div>
		<keep-alive>
			<router-view></router-view>
		</keep-alive>
	</div>
</template>

<script>
import { resolveRouteShowByName } from '@/plugins/casl/route-access-resolver';
import ViewTabBasicFiltering from '@/utils/mixins/ViewTabBasicFiltering';
import EntitySecureNoAccessIcon from '@/components/commons/security/access-control/EntitySecureNoAccessIcon';
import { mapGetters } from 'vuex';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';

export default {
	name: 'EntitySecondLevelMenu',
	components: { EntitySecureNoAccessIcon },
	mixins: [ViewTabBasicFiltering],

	props: {
		type: {
			type: String,
			required: true,
		},
	},
	data: () => ({
		tabs: [],
		selectedItem: null,
	}),
	computed: {
		...mapGetters('applicationState', {
			getPermissionType: 'getPermissionType',
		}),
		computedTabs() {
			let localTabs = this.basicFilteredViewTabs(this.tabs);
			localTabs = localTabs.filter((tab) => {
				return resolveRouteShowByName(tab.routeName);
			});
			return localTabs;
		},
	},
	watch: {
		type() {
			this.init();
		},
	},
	mounted() {
		this.init();
	},
	methods: {
		init() {
			this.tabs = ConfigurationFactory.get(this.type, 'ui');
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
>>> .no-pm-custom .v-slide_group__content {
	padding: 0px !important;
	margin: 0px !important;
}
</style>
