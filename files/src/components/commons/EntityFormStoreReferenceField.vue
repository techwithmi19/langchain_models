<template>
	<entity-reference-field-autocomplete
		:value="localValue"
		:items="computedItems"
		:label="label"
		:readonly="readonly"
		:disabled="disabled"
		:return-object="formField.returnObject"
		:dense="dense"
		:hide-details="hideDetails"
		:single-line="singleLine"
		:multiple="formField.array || formField.multiple || multiple"
		:error-messages="errors"
		:form-field-details="formField"
		:reference-creation-details="computedReferenceCreation"
		:disable-locked="formField['disabledLocked']"
		:hide-subtitle="formField.hideSubtitle"
		:hide-change-request="formField.hideChangeRequest"
		:background-color="backgroundColor"
		:outlined="outlined"
		:filled="filled"
		:rounded="rounded"
		:clearable="!formField.notClearable"
		:field-length-override="fieldLengthOverride"
		:form-action="formAction"
		:tid="tid"
		:wrap-multiple-input="wrapMultipleInput"
		:enable-search-pop-up="enableSearchPopUp"
		:enable-search-pop-up-internal-search="true"
		@handleEntityReferenceFieldLookup="lookupStoreReferenceData"
		@create-reference-entity="triggerCreateReferenceEntity"
		@input="handleInput"
		@focus="$emit('focus', $event)"
		@blur="$emit('blur', $event)"
	>
		<template v-slot:appendOuter>
			<slot name="appendOuter"></slot>

			<entity-dialog
				v-if="formField.referenceCreation && referenceCreationDialog"
				v-model="referenceCreationDialog"
				action="create"
				:entity-type="formField.referenceCreation.referenceType"
				@close="referenceCreationDialog = false"
			>
				<entity-form
					:details-fields-name="formField.referenceCreation.form"
					:entity-repository-name="formField.referenceCreation.repository"
					:default-values="
						formField.referenceCreation.defaultValues
							? formField.referenceCreation.defaultValues
							: null
					"
					action-override="create"
					:permission-type="formField.referenceCreation.referenceType"
					@entityCreated="handleReferenceCreated"
					@actionDiscardCreateEditEntity="referenceCreationDialog = false"
				/>
			</entity-dialog>
		</template>
	</entity-reference-field-autocomplete>
</template>

<script>
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import StoreReferenceList from '../../utils/mixins/StoreReferenceList';
import ComputedItem from '../../utils/mixins/ComputedItem';
import { mapGetters } from 'vuex';
import { FormConfigurationFilterParser } from '@/utils/FormConfigurationFilterParser';
import EntityDialog from '@/components/commons/EntityDialog';
import isObject from 'lodash-es/isObject';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';

export default {
	name: 'EntityFormStoreReferenceField',
	components: {
		EntityForm: () => import('@/components/commons/EntityForm'),
		EntityDialog,
		EntityReferenceFieldAutocomplete,
	},
	mixins: [StoreReferenceList, ComputedItem],
	props: {
		// eslint-disable-next-line vue/require-prop-types
		value: {},
		label: {
			type: String,
		},
		formField: {
			type: Object,
		},
		readonly: {
			type: Boolean,
			default: false,
		},
		disabled: {
			type: Boolean,
			default: false,
		},
		dense: {
			type: Boolean,
			default: false,
		},
		filled: {
			type: Boolean,
			default: false,
		},
		outlined: {
			type: Boolean,
			default: false,
		},
		rounded: {
			type: Boolean,
			default: false,
		},
		backgroundColor: {
			type: String,
		},
		fieldLengthOverride: {
			type: Number,
		},
		enableReferenceCreation: {
			type: Boolean,
			default: true,
		},
		errors: {
			type: Array,
		},
		formAction: {
			type: String,
		},
		parentId: {
			type: String,
		},
		inputEntity: {
			type: Object,
		},
		parentEntityId: {
			type: String,
		},
		parentEntityIdKey: {
			type: String,
		},
		tid: {
			type: String,
		},
		wrapMultipleInput: {
			type: Boolean,
			default: false,
		},
		hideDetails: {
			type: Boolean,
		},
		singleLine: {
			type: Boolean,
		},
		multiple: {
			type: Boolean,
		},
		enableSearchPopUp: {
			type: Boolean,
		},
	},
	data() {
		return {
			items: [],
			localValue: this.value,
			referenceCreationDialog: false,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		computedValue() {
			return this.value;
		},
		computedReferenceCreation() {
			return this.enableReferenceCreation && this.formField.referenceCreation
				? this.formField.referenceCreation
				: null;
		},
		computedItems() {
			let storeReferenceName = this.formField.storeReferenceName;

			if (this.formField.referenceType) {
				if (TypeMetaFactory.getMeta(this.formField.referenceType)?.stored) {
					storeReferenceName = this.formField.referenceType;
				}
			}

			let result = this.getStoreReferenceList(
				storeReferenceName,
				this.getSelectedChangeRequest,
				this.inputEntity,
				this.parentEntityId,
				this.parentEntityIdKey,
				this.formField.value,
				this.parentId,
				this.formField['storeReferenceChildKey'],
				this.formField['crNotRequired'],
				this.formField['idKey'] ?? 'id'
			);
			return FormConfigurationFilterParser.parseAndCompute(this.formField.filterExpression, result);
		},
	},
	watch: {
		parentId() {
			this.localValue = null;
			this.$emit('input', this.localValue);
			this.$emit('blur', this.localValue);
		},
		value: {
			handler(newValue) {
				this.localValue = newValue;
			},
			deep: true,
		},
	},
	methods: {
		triggerCreateReferenceEntity(event) {
			this.referenceCreationDialog = true;
			this.$emit('create-reference-entity', event);
		},
		lookupStoreReferenceData() {
			if (this.formField.referenceType) {
				if (TypeMetaFactory.getMeta(this.formField.referenceType)?.stored) {
					this.$store.dispatch('catalog/refreshReferenceByType', this.formField.referenceType);
					return;
				}
			} else {
				this.$store.dispatch('catalog/refreshRef', this.formField.storeReferenceName);
			}
		},
		handleInput(event) {
			this.$emit('input', event);
			let enrichedEvent;
			if (event) {
				if (isObject(event)) {
					enrichedEvent = event;
				} else {
					enrichedEvent = this.items?.find((el) => el.id === event);
				}
			}
			this.$emit('inputEnriched', enrichedEvent);
		},
		handleReferenceCreated(event) {
			if (this.formField.type === 'reference') {
				if (this.formField.referenceType) {
					if (TypeMetaFactory.getMeta(this.formField.referenceType)?.stored) {
						this.$store.dispatch('catalog/refreshReferenceByType', this.formField.referenceType);
					}
				}
			} else {
				this.$store.dispatch('catalog/refreshRef', this.formField.storeReferenceName);
			}

			if (event.id) {
				this.$emit('input', event.id);
				this.$emit('blur');
			}
			this.referenceCreationDialog = false;
			this.$emit('reference-updated', {
				entity: event,
				referenceType: this.formField.referenceCreation.referenceType,
				field: this.formField.value,
			});
		},
	},
};
</script>

<style scoped></style>
