<template>
	<entity-form
		ref="form"
		details-fields-name="formChangeRequest"
		permission-type="ChangeRequest"
		:action-override="actionOverride"
		:input-entity="inputEntity"
		actions-no-disable
		:parent-entity-id="branchId"
		:default-values="computedDefaultValues"
		:default-values-locked="false"
		parent-entity-id-key="branchId"
		@entityCreationDelegate="entityCreationDelegate"
		@entitySavingDelegate="entitySavingDelegate"
		@actionDiscardCreateEditEntity="actionDiscardCreateEditEntity"
	>
		<template
			v-slot:custom.status="{
				entity,
				errors,
				disabled,
				readonly,
				label,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				fieldBlur,
				simpleSetter,
			}"
		>
			<entity-list-field
				v-model="entity.status"
				:items="computedStatusesList"
				:label="label"
				:disabled="disabled"
				:readonly="readonly"
				:error-messages="errors"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@blur="fieldBlur($event)"
				@input="simpleSetter('status', $event)"
			/>
			<v-alert v-if="entity['status'] === 'Rejected'" color="info" dark dismissible class="body-2">
				{{
					$t('app.notification.MOVING_TO_REJECTED', {
						type: 'Change Request',
					})
				}}
			</v-alert>
		</template>
		<template
			v-slot:custom.branchId="{
				entity,
				errors,
				label,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				fieldBlur,
				simpleSetter,
			}"
		>
			<entity-reference-field-autocomplete
				v-model="entity['branchId']"
				:items="computeBranchList(entity)"
				item-value="id"
				item-text="name"
				:label="label"
				:disabled="isBranchFieldDisabled(entity)"
				:error-messages="errors"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				hide-refresh
				@blur="fieldBlur($event)"
				@input="simpleSetter('branchId', $event)"
			/>
		</template>
	</entity-form>
</template>
<script>
import EntityForm from '@/components/commons/EntityForm';
import EntityListField from '@/components/commons/EntityListField';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'ChangeRequestFormComponent',
	components: {
		EntityForm,
		EntityListField,
		EntityReferenceFieldAutocomplete,
	},
	props: {
		branchId: {
			type: String,
		},
		inputEntity: {
			type: Object,
		},
		actionOverride: {
			type: String,
			required: true,
		},
	},
	data: () => ({
		excludedStatusesForCreation: ['Developed', 'Rejected'],
	}),
	computed: {
		...mapGetters('versioning', {
			getBranches: 'getBranches',
			getBranchById: 'getBranchById',
		}),
		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
		}),
		computedChangeRequestStatuses() {
			if (this.actionOverride === 'create') {
				return this.getDictionaryListValues('changeRequestStatus', true);
			} else {
				return this.getDictionaryListValues('changeRequestStatus');
			}
		},
		computedStatusesList() {
			if (this.actionOverride === 'create') {
				return this.computedChangeRequestStatuses.filter((status) =>
					this.excludedStatusesForCreation.every(
						(excludedStatus) => excludedStatus !== status.value
					)
				);
			} else {
				return this.computedChangeRequestStatuses;
			}
		},
		computedDefaultValues() {
			return this.actionOverride === 'create'
				? {
						status: 'Open',
				  }
				: null;
		},
	},
	methods: {
		computeBranchList(entity) {
			if (this.isBranchFieldDisabled(entity)) {
				return this.getBranches;
			}
			return this.getBranches.filter((el) => {
				return !el['isActive'] && el['status'] !== 'Rejected';
			});
		},
		isBranchFieldDisabled(entity) {
			if (this.actionOverride === 'create' && this.branchId) {
				return true;
			}
			if (!this.branchId) {
				return false;
			}
			let branch = this.getBranchById(entity.branchId);
			return branch.isActive || branch.status === 'Rejected';
		},
		entityCreationDelegate(entity) {
			this.$store
				.dispatch('versioning/createChangeRequest', entity)
				.then((_) => {
					this.$emit('entityCreated');
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		entitySavingDelegate(entity) {
			this.$store
				.dispatch('versioning/updateChangeRequest', entity)
				.then((_) => {
					this.$emit('entitySaved');
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		actionDiscardCreateEditEntity() {
			this.$emit('actionDiscardCreateEditEntity');
		},
	},
};
</script>

<style scoped></style>
