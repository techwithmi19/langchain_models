<template>
	<v-tabs v-model="internalValue" class="inner-tabs">
		<v-tab v-for="item of items" :key="item.value" class="inner-tab">
			{{ $t(`app.label.${item.text}`) }}
		</v-tab>

		<slot></slot>
	</v-tabs>
</template>

<script>
import findIndex from 'lodash-es/findIndex';

export default {
	name: 'InnerTabsHeader',
	props: {
		// eslint-disable-next-line vue/require-prop-types
		value: {},
		items: {
			type: Array,
		},
	},
	data() {
		return {
			internalValue: null,
		};
	},
	watch: {
		internalValue() {
			if (this.items?.length && this.internalValue !== null && this.internalValue !== undefined) {
				this.$emit('input', this.items[this.internalValue].value);
				this.$emit('change', this.items[this.internalValue].value);
			}
		},
	},
	mounted() {
		if (this.value) {
			this.internalValue = findIndex(this.items, ['value', this.value]);
		}
	},
};
</script>

<style scoped>
.inner-tabs {
	box-shadow: 0 -1px 0 rgba(98, 109, 130, 0.15) inset;
}
.inner-tab {
	text-transform: none !important;
	letter-spacing: 0.008em;
}
</style>
