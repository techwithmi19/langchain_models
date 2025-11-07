<template>
	<div v-if="entity" :class="listItems ? '' : 'd-flex flex-row align-center'">
		<slot name="prependActions"></slot>
		<slot
			name="actions"
			:entityManageableFn="computedEntityManageable"
			:disabledFn="computeDisable"
		>
			<slot name="entityManagementActionsPrepend" :entity="entity"></slot>
			<entity-secure-button
				v-for="(entityAction, index) of computedInRangeActions"
				:key="index"
				:action="entityAction.action"
				:permission-type="computedPermissionType"
				:name="getButtonName(entityAction)"
				:icon="entityAction.icon"
				:icon-small="!iconSize"
				:color="color"
				:iconTooltipText="entityAction.iconTooltipText"
				:disabled="computeDisable(entityAction)"
				:tab-restriction="tabRestriction"
				:disabled-message="messages[entityAction.type]"
				:content-class="buttonClass"
				:icon-only="iconOnly"
				:icon-size="iconSize"
				:list-item="listItems"
				:label="listItems ? `${entityAction.label}` : ''"
				:permission-key="entityAction.permissionKey"
				:scenario="entityAction.scenario"
				@click="entityAction.actionFunction(entity)"
			/>
			<slot name="entityManagementActionsAppend" :entity="entity"></slot>
			<v-menu v-if="computedOutOfRangeActions.length" offset-y bottom right>
				<template v-slot:activator="{ on, attrs }">
					<v-btn
						small
						icon
						:color="color"
						v-bind="attrs"
						name="entity-management-actions-more"
						aria-label="entity-management-actions-more"
						v-on="on"
					>
						<v-icon :size="iconSize">{{ globalIcons.actions.more }}</v-icon>
					</v-btn>
				</template>
				<v-list>
					<entity-secure-button
						v-for="(entityAction, index) of computedOutOfRangeActions"
						:key="index"
						:action="entityAction.action"
						:permission-type="computedPermissionType"
						:name="getButtonName(entityAction)"
						:tab-restriction="tabRestriction"
						:icon="entityAction.icon"
						icon-small
						:color="color"
						:disabled="computeDisable(entityAction)"
						:disabled-message="messages[entityAction.type]"
						:label="entityAction['label']"
						list-item
						:icon-only="iconOnly"
						:permission-key="entityAction.permissionKey"
						@click="entityAction.actionFunction(entity)"
					/>
				</v-list>
			</v-menu>
		</slot>
	</div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';
import EntitySecureButton from './security/access-control/EntitySecureButton';
import IconsConfiguration from '@/utils/mixins/icons/icons-configuration';
import { ManageableEntityChecker } from '@/utils/ManageableEntityChecker';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'EntityManagementActions',
	components: { EntitySecureButton },
	mixins: [IconsConfiguration],
	props: {
		entity: {
			type: Object,
			required: true,
		},
		noEdit: {
			type: Boolean,
		},
		noDelete: {
			type: Boolean,
		},
		localization: {
			type: Boolean,
		},
		temporalCustomEntityEditing: {
			type: Boolean,
		},
		temporalEntityAllowDeleteOnlyFirstVersion: {
			type: Boolean,
		},
		permissionType: {
			type: String,
		},
		nonVersionActions: {
			type: Boolean,
		},
		showExtendedParams: {
			type: Boolean,
		},
		maxVisibleActions: {
			type: Number,
			default: 3,
		},
		customActions: {
			type: Array,
		},
		color: {
			type: String,
		},
		customDisableRules: {
			type: Object,
		},
		iconOnly: {
			type: Boolean,
		},
		tabRestriction: {
			type: String,
		},
		editIcon: {
			type: String,
		},
		iconSize: {
			type: String,
		},
		showPrintAction: {
			type: Boolean,
			default: false,
		},
		hideModifyActions: {
			type: Boolean,
			default: false,
		},
		buttonClass: {
			type: String,
			default: 'mr-2',
		},
		listItems: {
			type: Boolean,
		},
		deletePermissionKey: {
			type: String,
		},
		editPermissionKey: {
			type: String,
		},
		deleteScenarioKeys: {
			type: Array,
		},
		editScenarioKeys: {
			type: Array,
		},
		permissionPrint: {
			type: String,
		},
		rollbackPermissionKey: {
			type: String,
		},
		disableEdit: {
			type: Boolean,
		},
	},
	data: () => ({
		messages: {},
	}),
	computed: {
		...mapState('versioning', ['selectedChangeRequest']),
		...mapGetters('versioning', [
			'getBranchStatus',
			'getChangeRequestById',
			'getSelectedChangeRequestId',
		]),
		...mapGetters('config', ['getLocalizationState']),
		computedChangeRequest() {
			return this.getChangeRequestById(this.entity.changeRequestId);
		},
		computedEntityAlreadyDeleted() {
			if (this.nonVersionActions) {
				return false;
			}
			return this.entity['deletedTimestamp'];
		},
		computedPermissionType() {
			if (this.permissionType) return this.permissionType;
			if (typeof this.entity.type == 'string') return this.entity.type;
			return null;
		},
		computedActions() {
			let result = [
				{
					type: 'rollback',
					action: 'rollback',
					visible: !this.entity?.hideRollbackBtn && (this.entity.deleted || this.entity.edited),
					icon: this.globalIcons.actions.refresh,
					iconTooltipText: this.$t('app.label.DISCARD_CHANGES'),
					disable: false,
					label: this.$t('app.label.tmo.ROLLBACK'),
					scenario: this.editScenarioKeys,
					permissionKey: this.rollbackPermissionKey,
					actionFunction: () => this.rollbackEntity(),
				},
				{
					type: 'edit',
					action: 'update',
					visible:
						!this.noEdit &&
						!this.hideModifyActions &&
						!this.computedEntityAlreadyDeleted &&
						!this.entity.deleted &&
						!this.entity.hideEditBtn,
					icon: this.editIcon ? this.editIcon : this.globalIcons.actions.edit,
					label: this.$t('app.label.EDIT_ACTION'),
					iconTooltipText: this.$t('app.label.EDIT_ACTION'),
					disable: false,
					disableEdit: this.disableEdit || this.entity.disableEdit,
					permissionKey: this.editPermissionKey,
					scenario: this.editScenarioKeys,
					actionFunction: () => this.editEntity(),
				},
				{
					type: 'localization',
					action: 'update',
					visible: !this.nonVersionActions && this.localization && this.getLocalizationState,
					icon: this.globalIcons.actions.localize,
					disable: false,
					label: this.$t('app.label.LOCALIZE_ACTION'),
					actionFunction: () => this.localizeEntity(),
				},
				{
					type: 'delete',
					action: 'delete',
					visible:
						!this.noDelete &&
						!this.hideModifyActions &&
						!this.computedEntityAlreadyDeleted &&
						!this.entity.deleted &&
						!this.entity.hideDeleteBtn,
					icon: this.globalIcons.actions.delete,
					disable: false,
					iconTooltipText: this.$t('app.buttonNames.Remove'),
					label: this.$t('app.label.DELETE_ACTION'),
					permissionKey: this.deletePermissionKey,
					scenario: this.deleteScenarioKeys,
					actionFunction: () => this.deleteEntity(),
				},
				{
					type: 'extended',
					action: 'read',
					visible: this.showExtendedParams,
					icon: this.globalIcons.actions.extended,
					disable: false,
					label: this.$t('app.label.EXTENDED_PARAMS_ACTION'),
					actionFunction: () => this.openExtendedParams(),
				},
				{
					type: 'print',
					action: 'print',
					visible: this.showPrintAction,
					icon: this.globalIcons.actions.print,
					label: this.$t('app.label.PRINT'),
					iconTooltipText: this.$t('app.label.PRINT'),
					disable: false,
					permissionKey: this.permissionPrint,
					actionFunction: () => this.printEntity(),
				},
			];
			if (this.customActions && this.customActions.length) {
				result.push(...this.customActions);
			}
			return result;
		},
		computedVisibleActions() {
			return this.computedActions.filter((action) => action.visible);
		},
		computedInRangeActions() {
			if (this.listItems) {
				return this.computedVisibleActions;
			}
			const numberOfVisible = this.computedOutOfRangeActions.length
				? this.maxVisibleActions - 1
				: this.maxVisibleActions;

			return this.computedVisibleActions.slice(0, numberOfVisible);
		},
		computedOutOfRangeActions() {
			const actions = this.computedVisibleActions.slice(this.maxVisibleActions - 1);

			if (actions.length < 2) return [];
			return actions;
		},
	},
	methods: {
		getButtonName(entityAction) {
			return entityAction.type + this.computedPermissionType;
		},
		computeDisable(action) {
			if (action.disableEdit) {
				return true;
			}
			if (!action.disable) {
				return false;
			}
			if (action.disableFunction) {
				this.messages[action.type] = action.disableFunction(this.entity);
				return !!this.messages[action.type];
			}
			return !this.computedEntityManageable(action);
		},
		computedEntityManageable(actionType) {
			if (this.customDisableRules && this.customDisableRules[actionType.type]) {
				for (let rule of this.customDisableRules[actionType.type]) {
					let result = rule(this.entity);
					if (result) {
						this.messages[actionType.type] = result;
						return false;
					}
				}
			}
			if (this.nonVersionActions) {
				return true;
			}
			let { message, isManageable } = ManageableEntityChecker.checkEntityManageable(
				this.entity,
				actionType.type,
				{
					temporalCustomEntityEditing: this.temporalCustomEntityEditing,
					temporalEntityAllowDeleteOnlyFirstVersion: this.temporalEntityAllowDeleteOnlyFirstVersion,
				}
			);
			this.messages[actionType.type] = message;
			return isManageable;
		},
		rollbackEntity() {
			this.notifyLocked();
			this.$emit('rollbackDataTableItem', this.entity);
		},
		printEntity() {
			this.notifyLocked();
			this.$emit('printDataTableItem', this.entity);
		},
		editEntity() {
			this.notifyLocked();
			this.$emit('editDataTableItem', this.entity);
			this.$emit('editManagedEntity', this.entity);
		},
		deleteEntity() {
			this.notifyLocked();
			this.$emit('deleteDataTableItem', this.entity);
			this.$emit('deleteManagedEntity', this.entity);
		},
		localizeEntity() {
			this.notifyLocked();
			this.$emit('localizeDataTableItem', this.entity);
			this.$emit('localizeManagedEntity', this.entity);
		},
		openExtendedParams() {
			this.notifyLocked();
			this.$emit('openExtendedParams', this.entity);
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
		},
	},
};
</script>

<style scoped></style>
