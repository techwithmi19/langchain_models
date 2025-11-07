<template>
	<div class="d-flex">
		<slot name="prepend"></slot>

		<cancel-action-button
			v-if="showResetButton && action === 'create'"
			class="mr-2"
			:small="smallButtons"
			:button-name="$t('app.label.RESET_CHANGES')"
			@cancelAction="$emit('actionResetEntity')"
		/>

		<cancel-action-button
			v-if="!showEditButton && !hideCancelButton"
			class="mr-2"
			:small="smallButtons"
			:button-name="cancelButtonName"
			@cancelAction="$emit('actionDiscardCreateEditEntity')"
		/>

		<entity-secure-button
			v-if="showEditButton"
			action="update"
			:permission-type="permissionType ? permissionType : entity.type"
			color="primary"
			:small="smallButtons ? smallButtons : false"
			:disabled="!entityManageable"
			:disabled-message="message"
			:loading="loading"
			@click="handleEditEntity"
		>
			<template v-slot:buttonLabel>
				<span>
					{{
						editButtonName
							? $t(`app.dynamic.buttonNames.${editButtonName}`)
							: $t('app.label.EDIT_ACTION')
					}}
				</span>
				<!--				<span v-if="computedParallelModification" class="ml-2">-->
				<!--					<v-icon size="20">{{ globalIcons.label.alert }}</v-icon>-->
				<!--				</span>-->
			</template>
		</entity-secure-button>

		<entity-secure-button
			v-if="!showEditButton && isCreate"
			action="create"
			:permission-type="permissionType"
			color="primary"
			:label="
				createButtonName
					? $t(`app.dynamic.buttonNames.${createButtonName}`)
					: $t('app.label.CREATE_ACTION')
			"
			:small="smallButtons ? smallButtons : false"
			:disabled="!entityManageable || actionProgress"
			:disabled-message="message"
			:loading="loading"
			@click="$emit('actionCreateEntity')"
		/>

		<entity-secure-button
			v-else-if="!showEditButton"
			action="update"
			:permission-type="permissionType ? permissionType : entity.type"
			color="primary"
			:label="
				saveButtonName
					? $t(`app.dynamic.buttonNames.${saveButtonName}`)
					: $t('app.label.SAVE_ACTION')
			"
			:small="smallButtons ? smallButtons : false"
			:disabled="!entityManageable || saveButtonDisabled || actionProgress"
			:disabled-message="message"
			:loading="loading"
			@click="$emit('actionSaveEntity')"
		>
			<template v-slot:progress>
				<v-progress-circular
					v-if="actionProgress"
					indeterminate
					color="white"
					class="ml-2"
					size="25"
					width="2"
				/>
			</template>
		</entity-secure-button>
		<slot name="append"></slot>
	</div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';
import EntitySecureButton from './security/access-control/EntitySecureButton';
import CancelActionButton from '@/components/commons/utils/CancelActionButton';
import { ManageableEntityChecker } from '@/utils/ManageableEntityChecker';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'EntityFormActions',
	components: { CancelActionButton, EntitySecureButton },
	props: {
		changeRequestId: {
			type: String,
		},
		action: {
			type: String,
		},
		actionProgress: {
			type: Boolean,
		},
		createButtonName: {
			type: String,
		},
		saveButtonName: {
			type: String,
		},
		cancelButtonName: {
			type: String,
		},
		editButtonName: {
			type: String,
		},
		saveButtonDisabled: {
			type: Boolean,
			default: false,
		},
		smallButtons: {
			type: Boolean,
		},
		actionsNoDisable: {
			type: Boolean,
		},
		entity: {
			type: Object,
		},
		formValid: {
			type: Boolean,
		},
		temporalCustomEntityEditing: {
			type: Boolean,
		},
		permissionType: {
			type: String,
		},
		customDisableRules: {
			type: Array,
		},
		hideCancelButton: {
			type: Boolean,
			default: false,
		},
		loading: {
			type: Boolean,
			default: false,
		},
		showResetButton: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			message: null,
			entityManageable: false,
		};
	},
	computed: {
		...mapState('versioning', ['selectedChangeRequest']),
		...mapGetters('versioning', {
			getBranchStatus: 'getBranchStatus',
			getChangeRequestById: 'getChangeRequestById',
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
		computedChangeRequest() {
			return this.getChangeRequestById(this.entity.changeRequestId);
		},
		isCreate() {
			return this.action === 'create';
		},
		showEditButton() {
			return this.action === 'view';
		},
		computedMappedFormAction() {
			if (this.action === 'edit') {
				return 'update';
			} else if (this.action === 'view') {
				return 'read';
			} else {
				return this.action;
			}
		},
		computedParallelModification() {
			return (
				this?.entity?.['lockedByChangeRequestId'] &&
				this.getSelectedChangeRequestId !== this?.entity?.['lockedByChangeRequestId']
			);
		},
	},
	watch: {
		entity: {
			handler() {
				this.entityManageable = this.computedEntityManageable();
			},
		},
		action: {
			handler() {
				this.entityManageable = this.computedEntityManageable();
			},
		},
		selectedChangeRequest: {
			handler() {
				this.entityManageable = this.computedEntityManageable();
			},
		},
		saveButtonDisabled: {
			handler() {
				this.entityManageable = this.computedEntityManageable();
			},
		},
		customDisableRules: {
			handler() {
				this.entityManageable = this.computedEntityManageable();
			},
			deep: true,
		},
	},
	mounted() {
		this.entityManageable = this.computedEntityManageable();
	},
	methods: {
		computedEntityManageable() {
			this.message = '';
			if (this.action === 'edit' && this.saveButtonDisabled) {
				this.message = this.$t('app.error.NOT_CHANGES_TO_BE_SAVED');
				return true;
			}
			if (this.actionsNoDisable) return true;
			if (this.customDisableRules && this.customDisableRules.length) {
				for (let rule of this.customDisableRules) {
					let result = rule(this.entity, this.action);
					if (result) {
						this.message = result;
						return false;
					}
				}
				this.message = '';
				return true;
			}
			let { message, isManageable } = ManageableEntityChecker.checkEntityManageable(
				this.entity,
				this.computedMappedFormAction,
				{ temporalCustomEntityEditing: this.temporalCustomEntityEditing }
			);
			this.message = message;
			return isManageable;
		},
		handleEditEntity() {
			this.notifyLocked();

			this.$emit('actionEditEntity', true);
		},
		notifyLocked() {
			if (
				this.entity['lockedByChangeRequestId'] &&
				this.getSelectedChangeRequestId !== this.entity['lockedByChangeRequestId']
			) {
				EventBus.$emit(
					'global-warning',
					this.$t('app.notification.PARALLEL_MODIFICATION', {
						entityType: this.entity.type,
						entityName: this.entity.name,
						crName: this.getChangeRequestById(this.entity['lockedByChangeRequestId'])?.name,
					})
				);
			}
			// `The Entity [${this.entity.type}: ${
			// 	this.entity.name ? this.entity.name : 'No name'
			// }] is already being modified in Change Request: <a href="/#/versioning/change-request/${
			// 	this.entity['lockedByChangeRequestId']
			// }" style="color: #5bb2ee">${
			// 	this.getChangeRequestById(this.entity['lockedByChangeRequestId'])?.name ?? 'Link'
			// }</a>`
		},
	},
};
</script>

<style scoped></style>
