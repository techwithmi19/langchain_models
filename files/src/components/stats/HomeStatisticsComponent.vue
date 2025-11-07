<template>
	<v-container fluid>
		<v-row>
			<v-col>
				<span class="overline">{{ $t('app.label.STATISTICS') }}</span>
				<v-btn icon class="mx-2" @click="refresh">
					<v-icon>{{ globalIcons.refresh }}</v-icon>
				</v-btn>
			</v-col>
		</v-row>
		<v-divider class="py-2" />
		<v-row>
			<v-col md="6" sm="12">
				<v-card elevation="1" class="px-2">
					<statistics-bar-chart-component
						:chart-data="computedMainDataSet"
						:options="horizontalBarOptions"
					/>
				</v-card>
			</v-col>
			<v-col md="6" sm="12">
				<v-card elevation="1" class="px-2">
					<statistics-bar-chart-component
						:chart-data="computedPromoDataSet"
						:options="horizontalBarOptions"
					/>
				</v-card>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import StatisticsBarChartComponent from '@/components/stats/StatisticsBarChartComponent';

const allConfig = { fetchMode: 'all', limit: 1, offset: 0, filter: 'deletedTimestamp==null' };
const masterConfig = { fetchMode: 'master', limit: 1, offset: 0 };
const fetchModeConfig = { limit: 1, offset: 0 };

export default {
	name: 'HomeStatisticsComponent',
	components: { StatisticsBarChartComponent },
	data() {
		return {
			allProductOfferings: 0,
			masterProductOfferings: 0,
			fetchModeProductOfferings: 0,
			allBundles: 0,
			masterBundles: 0,
			fetchModeBundles: 0,
			allPromo: 0,
			masterPromo: 0,
			fetchModePromo: 0,
			horizontalBarOptions: {
				responsive: true,
				maintainAspectRatio: false,
			},
		};
	},
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		computedMainDataSet() {
			return {
				labels: [
					this.$t('app.label.ALL'),
					this.$t('app.label.MASTER'),
					this.$t('app.label.FETCH_MODE'),
				],
				datasets: [
					{
						//	label: 'Product Offerings',
						label: this.$t('app.entity.OFFERINGS'),
						backgroundColor: 'rgba(54, 162, 235, 0.2)',
						borderColor: 'rgb(54, 162, 235)',
						borderWidth: 1,
						data: [
							this.allProductOfferings,
							this.masterProductOfferings,
							this.fetchModeProductOfferings,
						],
					},
					{
						label: this.$t('app.entity.BUNDLES'),
						backgroundColor: 'rgba(255, 205, 86, 0.2)',
						borderColor: 'rgb(255, 205, 86)',
						borderWidth: 1,
						data: [this.allBundles, this.masterBundles, this.fetchModeBundles],
					},
				],
			};
		},
		computedPromoDataSet() {
			return {
				labels: [
					this.$t('app.label.ALL'),
					this.$t('app.label.MASTER'),
					this.$t('app.label.FETCH_MODE'),
				],
				datasets: [
					{
						label: this.$t('app.entity.PROMOTIONS'),
						backgroundColor: 'rgba(75, 192, 192, 0.2)',
						borderColor: 'rgb(75, 192, 192)',
						borderWidth: 1,
						data: [this.allPromo, this.masterPromo, this.fetchModePromo],
					},
				],
			};
		},
		computedFetchModeConfig() {
			return {
				fetchMode: this.getFetchMode,
				branchId: this.getFetchModeId,
				changeRequestId: this.getFetchModeId,
				...fetchModeConfig,
			};
		},
	},
	created() {
		EventBus.$on('set-fetch-mode', (_) => {
			this.fetchCurrentFetchMode();
		});
	},
	mounted() {
		this.fetch();
		this.fetchCurrentFetchMode();
	},
	methods: {
		fetch() {
			RepositoryFactory.get('repoProductOffering')
				.list(allConfig)
				.then((response) => {
					this.allProductOfferings = Number.parseInt(response.headers['x-total-count']);
				});
			RepositoryFactory.get('repoProductOffering')
				.list(masterConfig)
				.then((response) => {
					this.masterProductOfferings = Number.parseInt(response.headers['x-total-count']);
				});
			RepositoryFactory.get('repoSoftBundledOffering')
				.list(allConfig)
				.then((response) => {
					this.allBundles = Number.parseInt(response.headers['x-total-count']);
				});
			RepositoryFactory.get('repoSoftBundledOffering')
				.list(masterConfig)
				.then((response) => {
					this.masterBundles = Number.parseInt(response.headers['x-total-count']);
				});
			RepositoryFactory.get('repoPromotion')
				.list(allConfig)
				.then((response) => {
					this.allPromo = Number.parseInt(response.headers['x-total-count']);
				});
			RepositoryFactory.get('repoPromotion')
				.list(masterConfig)
				.then((response) => {
					this.masterPromo = Number.parseInt(response.headers['x-total-count']);
				});
		},
		fetchCurrentFetchMode() {
			RepositoryFactory.get('repoProductOffering')
				.list(this.computedFetchModeConfig)
				.then((response) => {
					this.fetchModeProductOfferings = Number.parseInt(response.headers['x-total-count']);
				});
			RepositoryFactory.get('repoSoftBundledOffering')
				.list(this.computedFetchModeConfig)
				.then((response) => {
					this.fetchModeBundles = Number.parseInt(response.headers['x-total-count']);
				});
			RepositoryFactory.get('repoPromotion')
				.list(this.computedFetchModeConfig)
				.then((response) => {
					this.fetchModePromo = Number.parseInt(response.headers['x-total-count']);
				});
		},
		refresh() {
			this.allProductOfferings = 0;
			this.masterProductOfferings = 0;
			this.fetchModeProductOfferings = 0;
			this.allBundles = 0;
			this.masterBundles = 0;
			this.fetchModeBundles = 0;
			this.allPromo = 0;
			this.masterPromo = 0;
			this.fetchModePromo = 0;
			this.fetch();
			this.fetchCurrentFetchMode();
		},
	},
};
</script>

<style scoped></style>
