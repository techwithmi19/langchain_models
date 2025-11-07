<template>
	<div class="py-1">
		<div style="padding: 5px 0">{{ label }}</div>
		<toggle
			:value="value"
			:disabled="disabled"
			:items="items"
			large
			mandatory
			@click="$emit('click', $event)"
		/>
	</div>
</template>

<script>
import Toggle from '@/components/commons/utils/Toggle';

export default {
	name: 'EntityFormToggleField',
	components: { Toggle },
	props: {
		// eslint-disable-next-line vue/require-prop-types
		value: {},
		items: {
			type: Array,
		},
		label: {
			type: String,
		},
		disabled: {
			type: Boolean,
		},
	},
};
</script>

<style scoped></style>
