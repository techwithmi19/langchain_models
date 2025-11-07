<template>
	<entity-form
		ref="form"
		details-fields-name="formProdOfferingCharInvolvementOverride"
		entity-repository-name="repoProdOfferingCharInvolvementOverride"
		:action-override="actionOverride"
		:input-entity="inputEntity"
		:default-values="computedDefaultValues"
		:default-values-locked="false"
		:parent-entity-id="productOffering.id"
		parent-entity-id-key="productOfferingId"
		permission-type="ProdOfferingCharInvolvementOverride"
		@entityCreated="entityCreated"
		@entitySaved="entitySaved"
		@actionDiscardCreateEditEntity="actionDiscardCreateEditEntity"
	>
		<template
			v-slot:custom.productOfferingCharacteristicInvolvementId="{
				entity,
				errors,
				label,
				disabled,
				readonly,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				setter,
				fieldBlur,
			}"
		>
			<entity-reference-field-autocomplete
				:value="entity['productOfferingCharacteristicInvolvementId']"
				:items="involvements"
				:label="label"
				:readonly="readonly"
				:disabled="disabled"
				:error-messages="errors"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@input="setter({ value: 'productOfferingCharacteristicInvolvementId' }, $event)"
				@handleEntityReferenceFieldChange="handleChangeInvolvement"
				@handleEntityReferenceFieldLookup="fetchInvolvements"
				@blur="fieldBlur($event)"
			/>
		</template>

		<template
			v-slot:custom.defaultValueText="{
				entity,
				errors,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				setter,
				fieldBlur,
			}"
		>
			<v-text-field
				v-show="!isListCharacteristic && !computedIsReferenceCharacteristic"
				:value="entity['defaultValueText']"
				:type="computedCharacteristicValueTypeNumber ? 'number' : 'text'"
				:label="$t('app.label.DEFAULT_VALUE')"
				:error-messages="errors"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@input="setter({ value: 'defaultValueText' }, $event)"
				@blur="fieldBlur($event)"
			/>
		</template>

		<template
			v-slot:custom.availableValueIds="{
				entity,
				errors,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				setter,
				fieldBlur,
			}"
		>
			<entity-reference-field-autocomplete
				v-if="charValues && isListCharacteristic"
				:value="entity['availableValueIds']"
				:label="$t('app.label.AVAILABLE_VALUES')"
				:items="charValues"
				multiple
				small-chips
				select-all-action
				select-box
				:error-messages="errors"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@input="setter({ value: 'availableValueIds' }, $event)"
				@blur="fieldBlur($event)"
			/>
		</template>

		<template
			v-slot:custom.defaultValueId="{
				entity,
				errors,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				setter,
				fieldBlur,
			}"
		>
			<entity-reference-field-autocomplete
				v-if="isListCharacteristic"
				v-model="entity['defaultValueId']"
				:label="$t('app.label.DEFAULT_VALUE')"
				:items="getAvailableValues(entity)"
				small-chips
				deletable-chips
				:error-messages="errors"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@input="setter({ value: 'defaultValueId' }, $event)"
				@blur="fieldBlur($event)"
			/>
		</template>
		<template v-slot:custom.info>
			<v-alert type="info" class="body-2 inner-card-shadow mt-2" colored-border border="left">
				{{ $t('app.notification.INVOLVEMENT_OVERRIDE_AVAILABLE_DEFAULT_VALUED_PROPAGATION') }}
			</v-alert>
		</template>
		<template
			v-slot:custom.minValue="{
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
				setter,
				fieldBlur,
			}"
		>
			<v-text-field
				v-model="entity['minValue']"
				type="number"
				:label="label"
				:error-messages="errors"
				:disabled="disabled || !computedNumericCharacteristic"
				:readonly="readonly"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@input="setter({ value: 'minValue' }, $event)"
				@blur="fieldBlur($event)"
			/>
			<v-slide-y-transition>
				<v-alert
					v-show="!computedNumericCharacteristic"
					type="info"
					class="body-2 inner-card-shadow"
					colored-border
					border="left"
				>
					{{ $t('app.notification.CHARACTERISTIC_IS_NOT_NUMERIC') }}
				</v-alert>
			</v-slide-y-transition>
		</template>
		<template
			v-slot:custom.maxValue="{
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
				setter,
				fieldBlur,
			}"
		>
			<v-text-field
				v-model="entity['maxValue']"
				type="number"
				:label="label"
				:error-messages="errors"
				:disabled="disabled || !computedNumericCharacteristic"
				:readonly="readonly"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@input="setter({ value: 'maxValue' }, $event)"
				@blur="fieldBlur($event)"
			/>
		</template>
	</entity-form>
</template>
<script>
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import { mapGetters, mapState } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';

import EntityForm from '@/components/commons/EntityForm';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';

export default {
	name: 'ProductOfferingCharacteristicOverrideMainFormComponent',
	components: {
		EntityForm,
		EntityReferenceFieldAutocomplete,
	},
	mixins: [globalFetchMixin],
	props: {
		productOffering: {
			type: Object,
			required: true,
		},
		inputEntity: {
			type: Object,
		},
		actionOverride: {
			type: String,
			required: true,
		},
		defaultValues: {
			type: Object,
		},
		structureMode: {
			type: Boolean,
			default: false,
		},
	},
	data: () => ({
		charValues: [],
		characteristic: null,
		involvements: [],
		involvement: null,
	}),
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
			getChangeRequestById: 'getChangeRequestById',
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		...mapState('versioning', ['selectedChangeRequest']),
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		isListCharacteristic() {
			return !!this.characteristic && this.characteristic.isList;
		},
		computedCharacteristicValueTypeNumber() {
			return this.characteristic && this.characteristic.valueType === this.enums.VALUE_TYPE.NUMBER;
		},
		computedIsReferenceCharacteristic() {
			return (
				this.characteristic && this.characteristic.valueType === this.enums.VALUE_TYPE.REFERENCE
			);
		},
		computedNumericCharacteristic() {
			return (
				this.characteristic &&
				!this.characteristic.isList &&
				this.characteristic.valueType &&
				(this.characteristic.valueType === this.enums.VALUE_TYPE.NUMBER ||
					this.characteristic.businessType === this.enums.BUSINESS_TYPE.ALLOWANCE ||
					this.characteristic.valueType === this.enums.VALUE_TYPE.DECIMAL ||
					this.characteristic.businessType === this.enums.BUSINESS_TYPE.QUANTITY)
			);
		},
		computedDefaultValues() {
			if (this.actionOverride === 'edit') {
				return {
					productOfferingCharacteristicInvolvementId:
						this.inputEntity?.productOfferingCharacteristicInvolvementId,
				};
			} else if (this.actionOverride === 'create' && this.involvement) {
				return {
					productOfferingCharacteristicInvolvementId: this.involvement.id,
					isModifiable: this.involvement.isModifiable,
					isMandatory: this.involvement.isMandatory,
					isVisible: this.involvement.isVisible,
					isTechnical: this.involvement.isTechnical,
					isPropagateValueToChildren: this.involvement.isPropagateValueToChildren,
					minValue: this.involvement.minValue ? this.involvement.minValue : undefined,
					maxValue: this.involvement.maxValue ? this.involvement.maxValue : undefined,
					defaultDisplayOrder: this.involvement.defaultDisplayOrder,
				};
			}
			return null;
		},
	},
	watch: {
		characteristic: {
			deep: true,
			handler(value, oldValue) {
				if (!value) {
					if (oldValue) {
						this.changeMinMaxFieldsConfiguration(null);
					}
					return;
				}
				if (!value.isList && value.valueType === this.enums.VALUE_TYPE.NUMBER) {
					this.changeMinMaxFieldsConfiguration('integer', 'integer|minMaxValidation:@minValue');
				} else {
					this.changeMinMaxFieldsConfiguration(null, 'minMaxValidation:@minValue');
				}
			},
		},
		inputEntity: {
			handler(value) {
				if (value) {
					this.handleChangeInvolvement(value.productOfferingCharacteristicInvolvementId);
				}
			},
			deep: true,
		},
		'defaultValues.productOfferingCharacteristicInvolvementId': {
			handler(value) {
				this.handleChangeInvolvement(value);
			},
			deep: true,
		},
		computedDefaultValues(value) {
			if (value && this.structureMode) {
				this.changeInvolvementConfiguration(true);
			} else {
				this.changeInvolvementConfiguration(false);
			}
		},
	},
	mounted() {
		if (this.structureMode) {
			this.changeInvolvementConfiguration(true);
		} else {
			this.changeInvolvementConfiguration(false);
		}
		this.fetchInvolvements();
	},
	methods: {
		handleChangeInvolvement(value) {
			if (value) {
				this.involvement = this.involvements.find((el) => value === el.id);
				this.fetchCharParameters();
			}
		},
		changeMinMaxFieldsConfiguration(minValue, maxValue) {
			this.$refs.form.editFieldConfiguration('minValue', 'vee', minValue, false);
			this.$refs.form.editFieldConfiguration('maxValue', 'vee', maxValue, false);
		},
		changeInvolvementConfiguration(value) {
			this.$refs.form.editFieldConfiguration(
				'productOfferingCharacteristicInvolvementId',
				'alwaysDisabled',
				value,
				false
			);
		},
		fetchCharParameters() {
			RepositoryFactory.get('repoProductOfferingCharacteristic')
				.get(this.involvement['prodOfferingCharId'])
				.then((response) => {
					this.characteristic = response.data[0];
					if (this.isListCharacteristic) {
						this.fetchAvailableValues();
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		fetchInvolvements() {
			RepositoryFactory.get('repoProdOfferingCharInvolvement')
				.getMergedByCRId({
					changeRequestId: this.getSelectedChangeRequestId,
					parentId: this.productOffering.productOfferingTemplate.id,
				})
				.then((response) => {
					this.involvements = response.data;
					if (this.actionOverride === 'edit') {
						this.handleChangeInvolvement(
							this.inputEntity.productOfferingCharacteristicInvolvementId
						);
					} else if (this.defaultValues) {
						this.handleChangeInvolvement(
							this.defaultValues.productOfferingCharacteristicInvolvementId
						);
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		fetchAvailableValues() {
			this.globalFetchWrapper('repoProdOfferingCharInvolvementAvailableValue', this.involvement.id)
				.then((response) => {
					this.charValues = response.data.map((availableValue) => availableValue.valueUse);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		getAvailableValues(entity) {
			let availableValues = entity['availableValueIds'];
			if (availableValues) {
				if (availableValues.length) {
					return this.charValues.filter((charValue) => availableValues.includes(charValue.id));
				} else {
					this.$set(entity, 'availableValueIds', null);
					return [];
				}
			} else {
				return this.charValues;
			}
		},
		entityCreated(entity) {
			this.$emit('entityCreated', entity);
		},
		entitySaved(entity) {
			this.$emit('entitySaved', entity);
		},
		actionDiscardCreateEditEntity() {
			this.$emit('actionDiscardCreateEditEntity');
		},
		inputAvailableValues(ids) {
			this.$refs.form.simpleSetter('availableValueIds', ids);
		},
		globalFetchWrapper(repositoryName, parentId) {
			return this.globalFetch(repositoryName, this.getFetchMode, this.getFetchModeId, parentId);
		},
	},
};
</script>

<style scoped></style>
