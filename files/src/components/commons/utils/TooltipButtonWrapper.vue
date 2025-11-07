<template>
	<v-tooltip
		:bottom="position === 'bottom'"
		:top="position === 'top'"
		:left="position === 'left'"
		:right="position === 'right'"
		:value="value"
		:disabled="disabled"
	>
		<template v-slot:activator="{ on }">
			<div :class="contentClass" v-on="on">
				<slot></slot>
			</div>
		</template>
		<span>{{ message }}</span>
	</v-tooltip>
</template>

<script>
export default {
	name: 'TooltipButtonWrapper',
	props: {
		// eslint-disable-next-line vue/require-prop-types
		value: {},
		position: {
			type: String,
			default: 'bottom',
		},
		message: {
			type: String,
			required: true,
		},
		contentClass: {
			type: String,
			default: '',
		},
		disabled: {
			type: Boolean,
		},
	},
};
</script>
