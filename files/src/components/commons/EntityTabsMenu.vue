<template>
	<v-tabs
		v-model="tab"
		show-arrows
		class="elevation-0"
		color="primary"
		:style="`max-width: ${computedMaxWidth}%`"
	>
		<v-tabs-slider color="primary"></v-tabs-slider>

		<v-tab v-for="tabItem in tabs" :key="tabItem.id">
			{{ `${tabItem.text} ${tabItem.advanced ? ' (Advanced)' : ''}` }}
			<v-icon
				v-if="tabItem.beta"
				size="20"
				color="red"
				style="position: absolute; bottom: 2px; right: 1px"
			>
				{{ globalIcons.label.beta }}
			</v-icon>
			<!--			<div v-if="getUiDebugMode">{{ ` _debug tabValue- ${tabItem.value}` }}</div>-->
		</v-tab>
	</v-tabs>
</template>

<script>
export default {
	name: 'EntityTabsMenu',
	props: {
		tabs: {
			type: Array,
			required: true,
		},
		// eslint-disable-next-line vue/require-prop-types
		value: {},
	},
	data: () => ({
		tab: 0,
	}),
	computed: {
		// ...mapGetters('config', {
		// 	getUiDebugMode: 'getUiDebugMode',
		// }),
		computedMaxWidth() {
			if (this.tabs.length <= 5) {
				return 100;
			} else {
				return 95;
			}
		},
	},
	watch: {
		value() {
			this.tab = this.value;
		},
		tab() {
			this.$emit('input', this.tab);
		},
		tabs() {
			this.init();
		},
	},
	mounted() {
		this.init();
	},
	methods: {
		init() {},
	},
};
</script>

<style scoped></style>
