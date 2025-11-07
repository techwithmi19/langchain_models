<template>
	<div v-if="loading" class="d-flex flex-row justify-center">
		<v-progress-circular
			color="primary"
			indeterminate
			:size="customSize ?? (bigger ? '100' : '32')"
		/>
	</div>
</template>

<script>
export default {
	name: 'TmoLoader',
	props: {
		loading: {
			type: Boolean,
		},
		bigger: {
			type: Boolean,
			default: false,
		},
		customSize: {
			type: String,
		},
	},
};
</script>
