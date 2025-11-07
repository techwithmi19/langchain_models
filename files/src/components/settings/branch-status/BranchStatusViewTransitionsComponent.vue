<template>
	<div class="d-flex flex-column pa-2">
		<entity-data-table
			entity-headers-name="headersBranchStatusTransitionStatusParent"
			:entities="computedCurrentBranchStatusTransitions"
			:search="search"
			permission-type="BranchStatusTransition"
			:non-version-actions="true"
			:disable-router-link="true"
			item-no-delete
			no-padding
			:loading="loading"
			@initEditingOfEntity="initEditingOfEntity"
			@refreshDataTableData="lookupTransitions"
			@searchInput="search = $event"
		>
			<template v-slot:tableHeader>
				<entity-creation-button
					permission-type="BranchStatusTransition"
					actions-no-disable
					@create="initCreation"
				/>
			</template>
			<template v-slot:custom.transitionType="{ entity }">
				<span>{{ resolveTransitionTypes(entity) }}</span>
			</template>
			<template v-slot:custom.transitionStatus="{ entity }">
				<entity-router-link
					:entity="getBranchStatus(entity)"
					:title="getBranchStatus(entity).displayName"
				/>
			</template>
		</entity-data-table>
		<entity-dialog
			v-model="dialog"
			details-fields-name="formBranchStatusTransitionBranchStatusParent"
			:width="400"
			:title="formTitle"
			@close="actionDiscardCreateEditEntity"
		>
			<entity-form
				v-if="dialog"
				details-fields-name="formBranchStatusTransitionBranchStatusParent"
				:action-override="actionOverride"
				permission-type="BranchStatusTransition"
				:input-entity="tempEntity"
				:actions-no-disable="true"
				@entityCreationDelegate="createTransition"
				@entitySavingDelegate="saveTransition"
				@actionDiscardCreateEditEntity="actionDiscardCreateEditEntity"
			>
				<template
					v-slot:custom.transitionType="{
						entity,
						label,
						errors,
						disabled,
						readonly,
						dense,
						outlined,
						filled,
						rounded,
						backgroundColor,
						fieldBlur,
					}"
				>
					<entity-list-field
						v-model="entity.transitionType"
						:items="transitionTypes"
						:label="label"
						:error-messages="errors"
						:disabled="disabled"
						:readonly="readonly"
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:background-color="backgroundColor"
						@blur="fieldBlur"
					/>
				</template>
				<template
					v-slot:custom.transitionStatus="{
						entity,
						label,
						errors,
						disabled,
						readonly,
						dense,
						outlined,
						filled,
						rounded,
						backgroundColor,
						fieldBlur,
					}"
				>
					<entity-reference-field-autocomplete
						v-model="entity.transitionStatus"
						:items="getAvailableBranchStatuses(entity.transitionType)"
						item-value="name"
						item-text="displayName"
						:label="label"
						:error-messages="errors"
						:disabled="disabled || !entity.transitionType"
						:readonly="readonly"
						:dense="dense"
						:outlined="outlined"
						:filled="filled"
						:rounded="rounded"
						:background-color="backgroundColor"
						@handleEntityReferenceFieldLookup="refreshStore"
						@blur="fieldBlur"
					/>
				</template>
			</entity-form>
		</entity-dialog>
	</div>
</template>
<script>
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

import EntityForm from '@/components/commons/EntityForm';
import EntityDataTable from '@/components/commons/EntityDataTable';
import EntityListField from '@/components/commons/EntityListField';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import EntityCreationButton from '@/components/commons/EntityCreationButton';

export default {
	name: 'BranchStatusViewTransitionsComponent',
	components: {
		EntityCreationButton,
		EntityForm,
		EntityDialog,
		EntityDataTable,
		EntityListField,
		EntityRouterLink,
		EntityReferenceFieldAutocomplete,
	},
	props: {
		branchStatus: {
			type: Object,
			required: true,
		},
	},
	data: () => ({
		dialog: false,
		search: null,
		tempEntity: null,
		actionOverride: 'create',
		transitionTypes: [
			{ value: 'to', text: 'To', isEnabled: true },
			{ value: 'from', text: 'From', isEnabled: true },
		],
		loading: false,
	}),
	computed: {
		...mapGetters('versioning', {
			getBranchStatuses: 'getBranchStatuses',
			getBranchStatusTransitions: 'getBranchStatusTransitions',
		}),
		...mapGetters('config', {
			getDebugMode: 'getDebugMode',
			getAdvancedMode: 'getAdvancedMode',
		}),
		computedCurrentBranchStatusTransitions() {
			return this.getBranchStatusTransitions.filter(
				(transition) =>
					transition.toStatus === this.branchStatus.name ||
					transition.fromStatus === this.branchStatus.name
			);
		},
		formTitle() {
			return this.actionOverride === 'create'
				? 'New Branch Status Transition'
				: 'Edit Branch Status Transitions';
		},
		computedAdvancedDebugMode() {
			return this.getAdvancedMode || this.getDebugMode;
		},
	},
	deactivated() {
		this.dialog = false;
	},
	methods: {
		getAvailableBranchStatuses(type) {
			let typeFieldName = type === 'to' ? 'toStatus' : type === 'from' ? 'fromStatus' : null;
			if (!typeFieldName) {
				return [];
			}
			let result = this.getBranchStatuses.filter((status) => {
				return this.computedCurrentBranchStatusTransitions.every(
					(el) =>
						el[typeFieldName] !== status.name &&
						(this.computedAdvancedDebugMode || el.isInternalTransition)
				);
			});
			if (this.actionOverride === 'edit') {
				result.push(this.tempEntity[typeFieldName]);
			}
			return result;
		},
		getBranchStatus(entity) {
			let type = this.resolveTransitionTypes(entity);
			if (type === 'From') {
				return this.getBranchStatuses.find((status) => status.name === entity.fromStatus);
			} else if (type === 'To') {
				return this.getBranchStatuses.find((status) => status.name === entity.toStatus);
			}
			return null;
		},
		resolveTransitionTypes(entity) {
			return entity.toStatus === this.branchStatus.name ? 'From' : 'To';
		},
		initCreation() {
			this.actionOverride = 'create';
			this.dialog = true;
		},
		initEditingOfEntity(entity) {
			let transitionStatus = {};
			if (entity.toStatus === this.branchStatus.name) {
				transitionStatus.transitionStatus = entity.fromStatus;
				transitionStatus.transitionType = 'from';
			} else if (entity.fromStatus === this.branchStatus.name) {
				transitionStatus.transitionStatus = entity.toStatus;
				transitionStatus.transitionType = 'to';
			}
			this.tempEntity = Object.assign({}, entity, transitionStatus);
			this.actionOverride = 'edit';
			this.dialog = true;
		},
		lookupBranchStatuses() {
			this.$store.dispatch('versioning/refreshBranchStatuses');
		},
		actionDiscardCreateEditEntity() {
			this.actionOverride = 'create';
			this.tempEntity = null;
			this.dialog = false;
		},
		createTransition(entity) {
			let transitionStatus = {};
			if (entity.transitionType === 'to') {
				transitionStatus.toStatus = entity.transitionStatus;
				transitionStatus.fromStatus = this.branchStatus.name;
			} else if (entity.transitionType === 'from') {
				transitionStatus.toStatus = this.branchStatus.name;
				transitionStatus.fromStatus = entity.transitionStatus;
			}
			let transition = Object.assign({}, entity, transitionStatus);
			delete transition.transitionStatus;
			delete transition.transitionType;
			RepositoryFactory.get('repoBranchStatusTransition')
				.create(transition)
				.then((_) => {
					this.lookupTransitions();
					this.dialog = false;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		saveTransition(entity) {
			delete entity.transitionStatus;
			delete entity.transitionType;
			RepositoryFactory.get('repoBranchStatusTransition')
				.update(entity.id, entity)
				.then((_) => {
					this.lookupTransitions();
					this.dialog = false;
					this.tempEntity = null;
					this.actionOverride = 'create';
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		lookupTransitions() {
			this.loading = true;
			this.$store
				.dispatch('versioning/refreshBranchStatusTransitions')
				.then((value) => {})
				.finally(() => {
					this.loading = false;
				});
		},
		refreshStore() {
			this.$store.dispatch('versioning/refreshBranchStatuses');
		},
	},
};
</script>

<style scoped></style>
