<script>
import { Doughnut } from 'vue-chartjs';

export default {
	name: 'ChangeRequestItemsChart',
	extends: Doughnut,
	props: {
		chartData: {
			type: [Object, Array],
		},
	},
	data() {
		return {
			htmlLegend: null,
			options: {
				legend: false,
				legendCallback: (chart) => {
					return this.makeHtmlLegend(chart);
				},
				responsive: true,
				maintainAspectRatio: false,
			},
		};
	},
	watch: {
		chartData: {
			handler() {
				this.renderChart(this.chartData, this.options);
				this.$emit('chart-generated', this.generateLegend());
			},
			deep: true,
		},
	},
	mounted() {
		this.renderChart(this.chartData, this.options);
		this.$emit('chart-generated', this.generateLegend());

		this.addPlugin({
			id: 'total-plugin',
			beforeDraw: (chart) => {
				let ctx = chart.chart.ctx;
				ctx.restore();
				let width = chart.chart.width;
				let height = chart.chart.height;

				let total = this.chartData.datasets[0].data.reduce((n, x) => n + x);
				let text = `${total}`;
				// let fontSize = (height / 114).toFixed(2);
				ctx.font = `2rem sans-serif`;
				ctx.textBaseline = 'middle';
				let textX = Math.round((width - ctx.measureText(text).width) / 2);
				let textY = height / 2;

				ctx.fillText(text, textX, textY);
				ctx.save();
			},
		});
	},
	methods: {
		makeHtmlLegend(chart) {
			let result = [];

			result.push(
				`<div class="${chart.id}-chart d-flex flex-column flex-wrap" style="max-height: 400px!important;">`
			);
			for (let i = 0; i < chart.data.datasets[0].data.length; i++) {
				result.push(
					`<div class="d-flex flex-row align-center px-1">
<div class="mr-1" style="background-color: ${
						chart.data.datasets[0].backgroundColor[i]
					}!important; width: 20px!important; height: 10px!important;"></div>
<div>${chart.data.labels[i].replace(/([A-Z])/g, ' $1')}</div>
</div>`
				);
			}
			result.push(`</div>`);

			return result.join('');
		},
	},
};
</script>

<style scoped></style>
