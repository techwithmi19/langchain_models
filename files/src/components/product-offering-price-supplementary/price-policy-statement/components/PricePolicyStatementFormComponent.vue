<template>
	<entity-form
		ref="form"
		details-fields-name="formProdOfferingPricePolicyStatement"
		entity-repository-name="repoProdOfferingPricePolicyStatement"
		permission-type="ProdOfferingPricePolicyStatement"
		:action-override="actionOverride"
		:default-values="defaultValues"
		:default-values-locked="false"
		:disable-controls="disableControls"
		:entity-name-generation-fn="generateName"
		@entityCreated="entityCreated"
		@entitySaved="entitySaved"
		@entity-updated-with-validators="handleVariableCharacteristicUpdate"
		@actionDiscardCreateEditEntity="discard"
	>
		<template
			v-slot:custom.variableProdOfferingCharacteristicId="{
				entity,
				errors,
				label,
				disabled,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				simpleSetter,
				simpleGetter,
				fieldBlur,
			}"
		>
			<entity-reference-field-autocomplete
				:value="simpleGetter('variableProdOfferingCharacteristicId')"
				:items="computedCharacteristics"
				:label="label"
				:error-messages="errors"
				:disabled="disabled"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@handleEntityReferenceFieldLookup="loadCharacteristics"
				@input="changeCharacteristic($event, entity, simpleSetter)"
				@click:clear="clearName"
				@blur="fieldBlur($event)"
			/>
		</template>
		<template
			v-slot:custom.operator="{
				entity,
				disabled,
				readonly,
				label,
				errors,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				simpleSetter,
				simpleGetter,
				fieldBlur,
			}"
		>
			<entity-list-field
				v-if="variableTypeIsText"
				:value="simpleGetter('operator')"
				:items="operators"
				:label="label"
				:readonly="readonly"
				:disabled="disabled"
				:error-messages="errors"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@input="inputOperator($event, entity, simpleSetter)"
				@blur="fieldBlur($event)"
			/>
			<entity-list-field
				v-else
				:value="simpleGetter('operator')"
				:items="computedOperators"
				:label="label"
				:readonly="readonly"
				:disabled="disabled"
				:error-messages="errors"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@input="inputOperator($event, entity, simpleSetter)"
				@blur="fieldBlur($event)"
			/>
		</template>

		<template v-slot:custom.value="{ entity, simpleSetter }">
			<template
				v-if="
					entity['variableProdOfferingCharacteristicId'] &&
					entity['operator'] &&
					entity['operator'] !== 'empty' &&
					entity['operator'] !== 'notEmpty'
				"
			>
				<business-rule-characteristic-statement-management-component
					ref="formValueChar"
					:key="valueFormRenderingKey"
					:product-offering-characteristic-id="entity['variableProdOfferingCharacteristicId']"
					:operator="entity['operator']"
					:action-override="actionOverride"
					:input-entity="actionOverride !== 'create' ? entity : null"
					@update="handleValueUpdate($event, entity, simpleSetter)"
				/>
			</template>
		</template>
	</entity-form>
</template>
<script>
import { mapGetters } from 'vuex';
import StoreReferenceList from '@/utils/mixins/StoreReferenceList';
import EntityForm from '../../../commons/EntityForm';
import EntityReferenceFieldAutocomplete from '../../../commons/EntityReferenceFieldAutocomplete';
import EntityListField from '@/components/commons/EntityListField';
import BusinessRuleCharacteristicStatementManagementComponent from '@/components/business-rule/business-policy-statement/BusinessRuleCharacteristicStatementManagementComponent';
import cloneDeep from 'lodash-es/cloneDeep';
import { v4 as uuidv4 } from 'uuid';

export default {
	name: 'PricePolicyStatementFormComponent',
	components: {
		EntityListField,
		EntityForm,
		EntityReferenceFieldAutocomplete,
		BusinessRuleCharacteristicStatementManagementComponent,
	},
	mixins: [StoreReferenceList],
	props: {
		overrideProductOfferingCharacteristicList: {
			type: Boolean,
		},
		productOfferingCharacteristics: {
			type: Array,
		},
		disableControls: {
			type: Boolean,
		},
	},
	data() {
		return {
			actionOverride: 'create',
			changeCharacteristicValues: [],
			operators: null,
			variableTypeIsText: false,
			defaultValues: {
				value: {
					valueIds: [],
					value: null,
					valueId: null,
				},
			},
			valueFormRenderingKey: 'def_0000',
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
			getDictionaryListValue: 'getDictionaryListValue',
		}),
		computedCharacteristics() {
			if (this.overrideProductOfferingCharacteristicList) {
				return (
					this.productOfferingCharacteristics.filter(
						(item) => item.valueType !== this.enums.VALUE_TYPE.REFERENCE
					) || []
				);
			} else {
				let characteristics = this.getStoreReferenceList(
					'ProductOfferingCharacteristic',
					this.getSelectedChangeRequest
				);
				return characteristics.filter((item) => item.valueType !== this.enums.VALUE_TYPE.REFERENCE);
			}
		},
		computedOperators() {
			return this.getDictionaryListValues('policyStatementOperator', true);
		},
	},
	methods: {
		handleVariableCharacteristicUpdate(event) {
			this.$emit('entity-updated-with-validators', event);
			let id = event.entity['variableProdOfferingCharacteristicId'];
			if (
				this.computedCharacteristics.find((characteristic) => characteristic.id === id)?.[
					'valueType'
				] === 'TEXT'
			) {
				this.variableTypeIsText = true;
				this.operators = this.getDictionaryListValues('policyStatementOperator', true).filter(
					(operator) => operator.value !== 'notWithin' && operator.value !== 'within'
				);
			} else this.variableTypeIsText = false;
		},
		changeCharacteristic(id, entity, simpleSetter) {
			simpleSetter('variableProdOfferingCharacteristicId', id);
			let characteristicId = id;
			if (characteristicId) {
				this.loadCharacteristicValues(characteristicId);
			} else {
				this.changeCharacteristicValues = [];
			}
		},
		loadCharacteristics() {
			this.$store.dispatch('catalog/refreshReferenceByType', 'ProductOfferingCharacteristic');
			this.$store.dispatch('catalog/refreshReferenceByType', 'ProductOfferingCharacteristicValue');
		},
		loadCharacteristicValues(characteristicId) {
			let characteristic = this.getCharacteristic(characteristicId);
			if (!characteristic.isList) {
				this.changeCharacteristicValues = [];
				return;
			}
			this.changeCharacteristicValues = this.getStoreReferenceList(
				'ProductOfferingCharacteristicValue',
				this.getSelectedChangeRequest
			).filter((value) => value.productOfferingCharacteristicId === characteristicId);
		},
		isList(entity) {
			let id = entity['variableProdOfferingCharacteristicId'];
			return this.computedCharacteristics.find((characteristic) => characteristic.id === id).isList;
		},
		generateName(entity) {
			let name = null;
			if (
				entity['value'] &&
				(entity['value'].value ||
					entity['value'].valueId ||
					entity['value'].valueIds ||
					entity['value'].valueFrom ||
					entity['value'].valueTo ||
					entity['value'].values)
			) {
				let characteristic = this.getCharacteristic(entity['variableProdOfferingCharacteristicId']);
				if (entity['operator'] === 'equals' || entity['operator'] === 'notEquals') {
					if (characteristic.isList && entity?.['value']?.valueId) {
						name = `[${characteristic.name}] [${
							this.getDictionaryListValue('policyStatementOperator', entity['operator']).text
						}] [${this.getCharacteristicValueName(entity['value'].valueId)}]`;
					} else if (!characteristic.isList && entity['value'].value) {
						if (characteristic?.['valueType'] === this.enums.VALUE_TYPE.DATE_TIME) {
							name = `[${characteristic.name}] [${
								this.getDictionaryListValue('policyStatementOperator', entity['operator']).text
							}] [${this.$moment(entity['value'].value).format('DD-mm-yyyy hh:mm')}]`;
						} else if (characteristic?.['valueType'] === this.enums.VALUE_TYPE.DATE) {
							name = `[${characteristic.name}] [${
								this.getDictionaryListValue('policyStatementOperator', entity['operator']).text
							}] [${this.$moment(entity['value'].value).format('DD-mm-yyyy')}]`;
						} else {
							name = `[${characteristic.name}] [${
								this.getDictionaryListValue('policyStatementOperator', entity['operator']).text
							}] [${entity['value'].value}]`;
						}
					}
				} else if (entity['operator'] === 'in' || entity['operator'] === 'notIn') {
					if (entity?.['value']?.valueIds && entity['value'].valueIds?.length > 0) {
						let result = `[${characteristic.name}] [${
							this.getDictionaryListValue('policyStatementOperator', entity['operator']).text
						}] [`;

						if (characteristic.isList) {
							entity['value'].valueIds.forEach((el) => {
								result = `${result}${this.getCharacteristicValueName(el)}; `;
							});
						}

						result = result.trim();
						result = result.substring(0, result.length - 1);
						result = `${result}]`;

						name = result;
					} else if (entity?.['value']?.values && entity['value'].values?.length) {
						let result = `[${characteristic.name}] [${
							this.getDictionaryListValue('policyStatementOperator', entity['operator']).text
						}] [`;
						entity['value'].values.forEach((el) => {
							result = `${result}${el}; `;
						});
						result = result.trim();
						result = result.substring(0, result.length - 1);
						result = `${result}]`;

						name = result;
					}
				} else if (
					(entity['operator'] === 'within' || entity['operator'] === 'notWithin') &&
					entity['value']['valueFrom'] !== null &&
					entity['value']['valueFrom'] !== undefined &&
					entity['value']['valueTo'] !== null &&
					entity['value']['valueTo'] !== undefined
				) {
					if (characteristic?.['valueType'] === this.enums.VALUE_TYPE.DATE_TIME) {
						name = `[${characteristic.name}] [${
							this.getDictionaryListValue('policyStatementOperator', entity['operator']).text
						}] [${this.$moment(entity['value']['valueFrom']).format(
							'DD-mm-yyyy hh:mm'
						)} - ${this.$moment(entity['value']['valueTo']).format('DD-mm-yyyy hh:mm')}]`;
					} else if (characteristic?.['valueType'] === this.enums.VALUE_TYPE.DATE) {
						name = `[${characteristic.name}] [${
							this.getDictionaryListValue('policyStatementOperator', entity['operator']).text
						}] [${this.$moment(entity['value']['valueFrom']).format('DD-mm-yyyy')} - ${this.$moment(
							entity['value']['valueTo']
						).format('DD-mm-yyyy')}]`;
					} else if (
						characteristic?.['valueType'] === this.enums.VALUE_TYPE.NUMBER ||
						characteristic?.['valueType'] === this.enums.VALUE_TYPE.DECIMAL ||
						characteristic?.['businessType'] === this.enums.BUSINESS_TYPE.ALLOWANCE ||
						characteristic?.['businessType'] === this.enums.BUSINESS_TYPE.QUANTITY ||
						characteristic?.['businessType'] === this.enums.BUSINESS_TYPE.PHONE_NUMBER
					) {
						name = `[${characteristic.name}] [${
							this.getDictionaryListValue('policyStatementOperator', entity['operator']).text
						}] [${entity['value']['valueFrom']} - ${entity['value']['valueTo']}]`;
					}
				} else if (entity['operator'] === 'empty' || entity['operator'] === 'notEmpty') {
					name = `[${characteristic.name}] [${
						this.getDictionaryListValue('policyStatementOperator', entity['operator']).text
					}]`;
				}
			}
			return name;
		},
		clearName() {
			this.$refs.form.simpleDeleter('name');
		},
		getCharacteristic(id) {
			return this.computedCharacteristics.find((characteristic) => characteristic.id === id);
		},
		getCharacteristicValueName(id) {
			return this.changeCharacteristicValues.find((value) => value.id === id).name;
		},
		entityCreated() {
			this.$emit('entity-created');
		},
		entitySaved() {
			this.$emit('entity-saved');
		},
		discard() {
			this.$emit('discard');
		},
		inputOperator(operator, entity, simpleSetter) {
			this.valueFormRenderingKey = uuidv4();
			simpleSetter('operator', operator);
		},
		handleValueUpdate(event, entity) {
			entity.value = cloneDeep(event?.entity?.value);
		},
	},
};
</script>
