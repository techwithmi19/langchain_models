<template>
	<entity-dialog
		v-model="showDialog"
		:width="580"
		:title="confirmationDialogTitle"
		@close="closePopup"
	>
		<div class="entity-confirmation-dialog__confirm-dialog d-flex">
			<div class="entity-confirmation-dialog__confirm-dialog-content">
				<p
					class="entity-confirmation-dialog__confirm-dialog tmo-typography-13px-regular d-flex align-center"
				>
					{{ confirmationMessage }}
				</p>
				<div
					class="entity-confirmation-dialog__confirm-dialog-actions d-flex justify-space-between"
				>
					<div>
						<v-btn
							class="entity-confirmation-dialog__confirm-dialog mr-2"
							color="primary"
							:disabled="isEditLocked || disableSaveButton"
							@click="saveDraft"
						>
							{{ $t('app.dynamic.buttonNames.SaveDraft') }}
						</v-btn>
					</div>
					<v-btn
						class="entity-confirmation-dialog__confirm-dialog outline"
						color="#353C4E"
						outlined
						@click="closeAnyway"
						>{{ $t('app.dynamic.buttonNames.CloseAnyway') }}</v-btn
					>
				</div>
			</div>
		</div>
	</entity-dialog>
</template>

<script>
import { mapGetters } from 'vuex';
import EntityDialog from '@/components/commons/EntityDialog';

export default {
	name: 'EntityConfirmationDialog',
	components: { EntityDialog },
	props: {
		confirmationDialogTitle: {
			type: String,
			required: true,
		},
		confirmationMessage: {
			type: String,
			required: true,
		},
		showDialog: {
			type: Boolean,
		},
		disableSaveButton: {
			type: Boolean,
		},
	},
	methods: {
		saveDraft() {
			this.$emit('saveDraft');
		},
		closeAnyway() {
			this.$emit('closeAnyway');
		},
		closePopup() {
			this.$emit('closePopup');
		},
	},
	computed: {
		...mapGetters('permission', ['isEditLocked']),
	},
};
</script>

<style scoped lang="scss">
.entity-confirmation-dialog {
	&__confirm-dialog {
		& .outline {
			box-shadow: 0 2px 4px rgb(0 0 0 / 5%) !important;
			border: 1px solid #d5dce3 !important;
		}
	}
}
</style>
