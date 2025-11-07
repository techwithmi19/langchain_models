<template>
	<entity-dialog
		v-model="showDialog"
		:width="600"
		:title="title"
		content-class="tmo-entity-simple-dialog__content"
		@close="onCancel"
	>
		<div>
			<div class="tmo-entity-simple-dialog__message body-1">{{ message }}</div>

			<div>
				<v-btn :color="buttonType" class="mr-2" @click="onOk">
					{{ buttonName }}
				</v-btn>

				<cancel-action-button @cancelAction="onCancel" />
			</div>
		</div>
	</entity-dialog>
</template>

<script>
import EntityDialog from '../EntityDialog';
import CancelActionButton from '../utils/CancelActionButton';

export default {
	name: 'TmoEntitySimpleDialog',
	components: { EntityDialog, CancelActionButton },
	props: {
		showDialog: {
			type: Boolean,
		},
		title: {
			type: String,
		},
		message: {
			type: String,
		},
		buttonName: {
			type: String,
		},
		buttonType: {
			type: String,
			default: 'primary',
		},
	},
	methods: {
		onOk() {
			this.$emit('onOk');
		},
		onCancel() {
			this.$emit('onCancel');
		},
	},
};
</script>

<style scoped lang="scss">
.tmo-entity-simple-dialog {
	&__message {
		margin-bottom: 24px;
		white-space: pre-line;
	}
}
</style>
