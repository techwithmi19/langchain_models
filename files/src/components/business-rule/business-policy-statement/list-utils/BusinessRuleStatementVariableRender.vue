<template>
	<entity-value-render
		v-if="computedEntityValueRenderDefinition"
		:entity="entity"
		:definition="computedEntityValueRenderDefinition"
		fetch-reference
		request-navigation-confirmation
	/>
</template>

<script>
import { variableTypesListLocal } from '@/components/business-rule/business-policy-statement/BusinessRuleStatementUtils';
import EntityValueRender from '@/components/commons/EntityValueRender';

export default {
	name: 'BusinessRuleStatementVariableRender',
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
		computedEntityValueRenderDefinition() {
			if (this.entity?.variableType) {
				if (
					variableTypesListLocal?.[this.entity.variableType] &&
					variableTypesListLocal?.[this.entity.variableType]?.variableFormField
				) {
					return {
						value: 'variableRef',
						vee: 'required',
						...variableTypesListLocal[this.entity.variableType].variableFormField,
						notEditable: true,
					};
				}
			}

			return null;
		},
	},
};
</script>

<style scoped></style>
