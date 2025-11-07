<script>
import { HorizontalBar, mixins } from 'vue-chartjs';

const { reactiveProp } = mixins;

export default {
	name: 'StatisticsBarChartComponent',
	extends: HorizontalBar,
	mixins: [reactiveProp],
	props: {
		// chartData: {
		// 	type: [Object, Array],
		// },
		options: {
			type: [Object, Array],
		},
	},
	mounted() {
		this.renderChart(this.chartData, this.options);
	},
};
</script>

<style scoped></style>
