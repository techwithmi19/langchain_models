<template>
	<div>
		<entity-form
			v-if="computedForm"
			ref="formValue"
			:details-fields-override="computedForm"
			:action-override="actionOverride"
			:input-entity="actionOverride !== 'create' ? inputEntity : null"
			disable-controls
			:default-values="computedFormDefaultValues"
			@entity-updated-with-validators="handleUpdate"
			@entity-updated-delta="$emit('update-delta', $event)"
		/>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import cloneDeep from 'lodash-es/cloneDeep';
import EntityForm from '@/components/commons/EntityForm';
import {
	variableTypesListLocal,
	valueListLocal,
	formTemplate,
	productOfferingCharacteristicValueTypeToFieldType,
	productOfferingCharacteristicValueTypeToFieldTypeMultiple,
} from '@/components/business-rule/business-policy-statement/BusinessRuleStatementUtils';

export default {
	name: 'BusinessRuleCharacteristicStatementManagementComponent',
	components: { EntityForm },
	props: {
		productOfferingCharacteristicId: {
			type: String,
		},
		operator: {
			type: String,
		},
		actionOverride: {
			type: String,
			default: 'create',
		},
		inputEntity: {
			type: Object,
		},
	},
	computed: {
		...mapGetters('catalog', {
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
		computedCharacteristic() {
			return (
				this.getStoreReferenceValue(
					'ProductOfferingCharacteristic',
					this.productOfferingCharacteristicId
				) || null
			);
		},
		computedCharacteristicValues() {
			return this.computedCharacteristic?.['characteristicValues'] || null;
		},
		computedCharacteristicIsList() {
			return !!this.computedCharacteristic?.isList;
		},
		computedCharacteristicValueType() {
			return this.computedCharacteristic?.valueType || null;
		},
		computedForm() {
			let form = cloneDeep(formTemplate);
			if (this.computedCharacteristicIsList !== null && this.operator) {
				let result = [];
				if (this.computedCharacteristicIsList === true) {
					for (let field of valueListLocal['keyValueList'][this.operator]) {
						if (field.__disableEnrichment) {
							result.push({
								...field,
								vee: 'required',
							});
						} else {
							result.push({
								...field,
								...variableTypesListLocal.PRODUCT_OFFERING_CHARACTERISTIC.valueFormField,
								vee: 'required',
							});
						}
					}
				} else {
					for (let field of valueListLocal['keyValue'][this.operator]) {
						if (['in', 'notIn'].includes(this.operator)) {
							result.push({
								...field,
								type: productOfferingCharacteristicValueTypeToFieldTypeMultiple[
									this.computedCharacteristicValueType
								],
								vee:
									this.computedCharacteristicValueType === this.enums.VALUE_TYPE.NUMBER
										? 'required|integer'
										: 'required',
							});
						} else {
							result.push({
								...field,
								type: productOfferingCharacteristicValueTypeToFieldType[
									this.computedCharacteristicValueType
								],
								vee:
									this.computedCharacteristicValueType === this.enums.VALUE_TYPE.NUMBER
										? 'required|integer'
										: 'required',
							});
						}
					}
				}
				form.formRows[0].formRowCols[0].formFields.push(...result, {
					value: 'variableRef',
					type: 'text-input',
					text: 'Variable',
					notEditable: true,
					hidden: true,
					link: true,
				});
				return form;
			}
			return null;
		},
		computedFormDefaultValues() {
			return {
				variableRef: this.productOfferingCharacteristicId,
			};
		},
	},
	methods: {
		handleUpdate(event) {
			this.$emit('update', event);
		},
		validate() {
			this.$refs.formValue.handleEntityChange();
		},
	},
};
</script>

<style scoped></style>
