<template>
	<div>
		<v-container fluid>
			<!--			<v-row>-->
			<!--				<v-col>-->
			<!--					-->
			<!--				</v-col>-->
			<!--			</v-row>-->

			<v-row>
				<v-col v-for="item of computedItems" :key="item.order" xl="4" lg="4" md="4" sm="6">
					<v-card dark :class="item.class" :to="item.to">
						<v-card-title>{{ item.title }}</v-card-title>
						<v-card-subtitle>
							{{ item.subTitle }}
						</v-card-subtitle>
					</v-card>
				</v-col>
			</v-row>
		</v-container>

		<!--<home-statistics-component />-->

		<user-interface-debug>
			<!-- eslint-disable-next-line -->
			<div>Config: homeDashboard</div>
		</user-interface-debug>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import {
	resolveRouteActionAccess,
	resolveRouteRegistered,
	resolveRouteShowByName,
} from '@/plugins/casl/route-access-resolver';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
//import HomeStatisticsComponent from '@/components/stats/HomeStatisticsComponent';
import cloneDeep from 'lodash-es/cloneDeep';
import UserInterfaceDebug from '@/components/commons/utils/UserInterfaceDebug';
export default {
	name: 'Home',
	components: {
		UserInterfaceDebug,
		//HomeStatisticsComponent,
	},
	data: () => ({
		cardsInRow: 2,
	}),
	computed: {
		...mapGetters('applicationState', {
			getSubModule: 'getSubModule',
		}),
		...mapGetters('config', {
			getUiDebugMode: 'getUiDebugMode',
		}),
		computedItems() {
			let dash = cloneDeep(ConfigurationFactory.get('homeDashboard', 'ui'));
			dash = dash
				.filter((el) => {
					return (el.to && this.checkRouteShow(el)) || !el.to;
				})
				.filter((el) => {
					return el.subModuleName ? this.checkSubModule(el.subModuleName) : true;
				});
			dash.forEach((el) => {
				if (el.titleLocalizationKey && !el.title) {
					el.title = this.$t(el.titleLocalizationKey);
				}
				if (el.subTitleLocalizationKey && !el.subTitle) {
					el.subTitle = this.$t(el.subTitleLocalizationKey);
				}
			});
			return dash.sort((a, b) => {
				return a.order - b.order;
			});
		},
	},
	methods: {
		checkSubModule(subModuleName) {
			return this.getSubModule(subModuleName);
		},
		checkRouteShow(routeEl) {
			return (
				resolveRouteRegistered(routeEl.to) &&
				resolveRouteShowByName(routeEl.name) &&
				resolveRouteActionAccess({ name: routeEl.name }, null, 'show')
			);
		},
	},
};
</script>
