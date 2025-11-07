<template>
	<div
		v-if="entity.variableType === 'PRODUCT_OFFERING_CHARACTERISTIC'"
		class="d-flex flex-row align-center"
	>
		<template v-for="def of computedEntityValueRenderDefinitionCharacteristic">
			<entity-value-render :key="def.value" :entity="entity" :definition="def" fetch-reference />
			<span v-if="def.value === 'value.valueFrom'" :key="`dash_${def.value}`" class="mx-1">
				{{ ` - ` }}
			</span>
		</template>
	</div>
	<div v-else class="d-flex flex-row align-center">
		<template v-for="def of computedEntityValueRenderDefinition">
			<entity-value-render :key="def.value" :entity="entity" :definition="def" fetch-reference />
			<span v-if="def.value === 'value.valueFrom'" :key="`dash_${def.value}`" class="mx-1">
				{{ ` - ` }}
			</span>
		</template>
	</div>
</template>

<script>
import EntityValueRender from '@/components/commons/EntityValueRender';
import {
	productOfferingCharacteristicValueTypeToFieldType,
	productOfferingCharacteristicValueTypeToFieldTypeMultiple,
	valueListLocal,
	variableTypesListLocal,
} from '@/components/business-rule/business-policy-statement/BusinessRuleStatementUtils';
import { mapGetters } from 'vuex';
export default {
	name: 'BusinessRuleStatementValueRender',
	components: { EntityValueRender },
	props: {
		entity: {
			type: Object,
		},
		definition: {
			type: Object,
		},
	},
	computed: {
		...mapGetters('catalog', {
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
		computedEntityValueRenderDefinition() {
			let result = [];

			if (this.entity?.variableType && this.entity?.operator) {
				if (
					variableTypesListLocal?.[this.entity.variableType]?.type === 'reference' &&
					valueListLocal?.[variableTypesListLocal[this.entity.variableType].type]?.[
						this.entity.operator
					]
				) {
					for (let field of valueListLocal[variableTypesListLocal[this.entity.variableType].type][
						this.entity.operator
					]) {
						result.push({
							...field,
							...variableTypesListLocal[this.entity.variableType].valueFormField,
							vee: 'required',
							link: true,
						});
					}
				} else if (
					variableTypesListLocal?.[this.entity.variableType]?.type === 'keyValue' &&
					valueListLocal?.[variableTypesListLocal[this.entity.variableType].type]?.[
						this.entity.operator
					]
				) {
					for (let field of valueListLocal[variableTypesListLocal[this.entity.variableType].type][
						this.entity.operator
					]) {
						result.push({
							...field,
							vee: 'required',
						});
					}
				}
			}

			return result;
		},
		computedCharacteristic() {
			return (
				this.getStoreReferenceValue('ProductOfferingCharacteristic', this.entity.variableRef) ||
				null
			);
		},
		computedEntityValueRenderDefinitionCharacteristic() {
			let result = [];

			if (this.entity?.variableType && this.entity?.operator && this.computedCharacteristic) {
				if (this.computedCharacteristic.isList === true) {
					for (let field of valueListLocal['keyValueList'][this.entity.operator]) {
						result.push({
							...field,
							...variableTypesListLocal.PRODUCT_OFFERING_CHARACTERISTIC.valueFormField,
							vee: 'required',
							link: true,
						});
					}
				} else {
					for (let field of valueListLocal['keyValue'][this.entity.operator]) {
						if (['in', 'notIn'].includes(this.entity.operator)) {
							result.push({
								...field,
								type: productOfferingCharacteristicValueTypeToFieldTypeMultiple[
									this.computedCharacteristic.valueType
								],
								vee: 'required',
							});
						} else {
							result.push({
								...field,
								type: productOfferingCharacteristicValueTypeToFieldType[
									this.computedCharacteristic.valueType
								],
								vee: 'required',
							});
						}
					}
				}
			}

			return result;
		},
	},
};
</script>

<style scoped></style>
