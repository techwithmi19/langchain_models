<template>
	<v-btn
		:value="value"
		class="white-button-style"
		outlined
		:ripple="false"
		:disabled="disabled"
		:small="small"
		:icon="icon"
		:style="styleOverride"
		:name="buttonName"
		:aria-label="buttonName"
		@click="$emit('click', $event)"
	>
		<slot></slot>
	</v-btn>
</template>

<script>
export default {
	name: 'SecondaryButton',
	props: {
		// eslint-disable-next-line vue/require-prop-types
		value: {},
		buttonName: {
			type: String,
		},
		disabled: {
			type: Boolean,
		},
		small: {
			type: Boolean,
		},
		icon: {
			type: Boolean,
		},
		styleOverride: {
			type: String,
		},
	},
};
</script>

<style scoped>
.white-button-style {
	background-color: white !important;
	border: 1px solid #d5dce3 !important;
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05) !important;
	color: #353c4e !important; /* magnet */
}
.white-button-style:hover {
	background-color: #f0f8fc !important;
}
.white-button-style:active {
	background-color: #edf1f5 !important;
	box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.08) !important;
}
.white-button-style:focus {
	background-color: #edf1f5 !important;
	box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.08) !important;
}
.white-button-style::before {
	background-color: #edf1f5 !important;
	box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.08) !important;
}
</style>
