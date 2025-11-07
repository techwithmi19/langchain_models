<template>
	<span v-if="text" class="font-weight-medium text-no-wrap" :class="computedClass">
		{{ message }}
	</span>
	<v-chip v-else :color="computedColor" dark small class="font-weight-bold" label>
		{{ message }}
	</v-chip>
</template>

<script>
import lowerCase from 'lodash-es/lowerCase';

export default {
	name: 'BranchValidationStatusRenderComponent',
	props: {
		text: {
			type: Boolean,
			default: false,
		},
		message: {
			type: String,
		},
		type: {
			type: String,
		},
	},
	computed: {
		computedClass() {
			switch (lowerCase(this.type)) {
				case 'info':
					return 'primary--text';
				case 'warning':
					return 'orange--text text--darken-3';
				case 'error':
					return 'red--text text-darken-1';
				case 'success':
				case 'ok':
					return 'green--text text--darken-2';
				case 'in_progress':
				default:
					return null;
			}
		},
		computedColor() {
			switch (lowerCase(this.type)) {
				case 'info':
					return 'primary';
				case 'warning':
					return 'orange darken-1';
				case 'error':
					return 'red';
				case 'success':
				case 'ok':
					return 'green';
				case 'in_progress':
				default:
					return null;
			}
		},
	},
};
</script>

<style scoped></style>
