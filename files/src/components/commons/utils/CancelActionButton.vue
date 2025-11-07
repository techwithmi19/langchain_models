<template>
	<secondary-button
		:disabled="disabled"
		:small="small"
		name="cancel-action-button"
		aria-label="cancel-action-button"
		@click="cancelAction"
	>
		{{ buttonName ? $t(`app.dynamic.buttonNames.${buttonName}`) : $t('app.label.CANCEL_ACTION') }}
	</secondary-button>
</template>

<script>
import SecondaryButton from '@/components/commons/utils/SecondaryButton';

export default {
	name: 'CancelActionButton',
	components: { SecondaryButton },
	props: {
		small: {
			type: Boolean,
		},
		buttonName: {
			type: String,
		},
		disabled: {
			type: Boolean,
			default: false,
		},
	},
	methods: {
		cancelAction() {
			this.$emit('cancelAction');
			this.$emit('click');
		},
	},
};
</script>

<style scoped></style>
