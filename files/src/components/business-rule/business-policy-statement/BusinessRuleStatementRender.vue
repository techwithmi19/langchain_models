<template>
	<v-chip
		v-if="computedStatementForRendering"
		label
		:color="color"
		:dark="dark"
		:close="close"
		:disabled="disabled"
		class="elevation-1 py-2"
		style="height: auto !important"
		@click="$emit('click')"
		@click:close="$emit('close')"
	>
		<div class="d-flex body-2">
			<business-rule-statement-variable-render
				:entity="computedStatementForRendering"
				class="mx-1"
			/>
			<div class="mr-2">{{ computedStatementForRendering.operator }}</div>
			<business-rule-statement-value-render :entity="computedStatementForRendering" class="mr-2" />
		</div>
	</v-chip>
	<div v-else>{{ $t('app.label.RENDERING_ERROR') }} {{ statement }}</div>
</template>

<script>
import BusinessRuleStatementValueRender from '@/components/business-rule/business-policy-statement/list-utils/BusinessRuleStatementValueRender';
import BusinessRuleStatementVariableRender from '@/components/business-rule/business-policy-statement/list-utils/BusinessRuleStatementVariableRender';
export default {
	name: 'BusinessRuleStatementRender',
	components: { BusinessRuleStatementVariableRender, BusinessRuleStatementValueRender },
	props: {
		statement: {
			type: Object,
		},
		color: {
			type: String,
			default: 'white',
		},
		dark: {
			type: Boolean,
			default: false,
		},
		close: {
			type: Boolean,
			default: false,
		},
		disabled: {
			type: Boolean,
		},
	},
	computed: {
		computedType() {
			return this.statement.type === 'BusinessPolicyStatement'
				? 'business'
				: this.statement.type === 'ProdOfferingPricePolicyStatement'
				? 'price'
				: 'UNKNOWN';
		},
		computedStatementForRendering() {
			if (this.computedType === 'price') {
				return {
					...this.statement,
					variableType: 'PRODUCT_OFFERING_CHARACTERISTIC',
					variableRef: this.statement['variableProdOfferingCharacteristicId'],
				};
			} else if (this.computedType === 'business') {
				return this.statement;
			} else {
				return null;
			}
		},
	},
};
</script>

<style scoped></style>
