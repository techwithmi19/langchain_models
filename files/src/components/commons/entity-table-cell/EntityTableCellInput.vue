<template>
	<v-text-field
		v-if="type === 'text'"
		v-model="inputValue"
		class="entity-table-cell-input"
		:label="label"
		:prefix="inputPrefix"
		:suffix="inputSuffix"
		:error="error"
		:filled="filled"
		:disabled="disabled"
		hide-details
		dense
		@input="triggerValidation"
		@blur="emitSubmitEvent"
		@keyup.enter="emitSubmitEvent"
	>
		<template v-if="error" v-slot:append
			><entity-table-cell-error
				:validation-error-messages="errorMessages"
			></entity-table-cell-error>
		</template>
	</v-text-field>
	<v-text-field
		v-else-if="type === 'money-input'"
		v-model="inputValue"
		class="entity-table-cell-input"
		:label="label"
		:prefix="inputPrefix"
		:suffix="inputSuffix"
		:error="error"
		:filled="filled"
		:disabled="disabled"
		type="number"
		hide-details
		dense
		@input="triggerValidation"
		@blur="emitSubmitEvent"
		@keyup.enter="emitSubmitEvent"
		@keydown="validateInputMoney"
	>
		<template v-slot:append>
			<v-icon>mdi-power-on</v-icon>
			<v-icon>mdi-currency-usd</v-icon>
			<entity-table-cell-error v-if="error" :validation-error-messages="errorMessages" />
		</template>
	</v-text-field>
	<v-text-field
		v-else-if="type === 'percent-input'"
		v-model="inputValue"
		class="entity-table-cell-input"
		:label="label"
		:prefix="inputPrefix"
		:suffix="inputSuffix"
		:error="error"
		:filled="filled"
		:disabled="disabled"
		type="number"
		hide-details
		dense
		@input="triggerValidation"
		@blur="emitSubmitEvent"
		@keyup.enter="emitSubmitEvent"
		@keydown="validateInputMoney"
		>'
		<template v-slot:append>
			<v-icon>mdi-power-on</v-icon>
			<v-icon>mdi-percent</v-icon>
			<entity-table-cell-error v-if="error" :validation-error-messages="errorMessages" />
		</template>
	</v-text-field>
	<v-text-field
		v-else
		v-model="inputValue"
		class="entity-table-cell-input"
		:label="label"
		:prefix="inputPrefix"
		:suffix="inputSuffix"
		:error="error"
		:filled="filled"
		:disabled="disabled"
		type="number"
		hide-details
		dense
		@input="triggerValidation"
		@blur="emitSubmitEvent"
		@keyup.enter="emitSubmitEvent"
		@keydown="validateInputNumber"
	>
		<template v-if="error" v-slot:append
			><entity-table-cell-error
				:validation-error-messages="errorMessages"
			></entity-table-cell-error>
		</template>
	</v-text-field>
</template>

<script>
import EntityTableCellError from './EntityTableCellError';

export default {
	name: 'EntityTableCellInput',
	components: {
		EntityTableCellError,
	},
	props: {
		entity: {
			type: Object,
		},
		entityId: {
			type: String,
		},
		label: {
			type: String,
		},
		inputPrefix: {
			type: String,
		},
		inputSuffix: {
			type: String,
		},
		background: {
			type: String,
		},
		filled: {
			type: Boolean,
		},
		error: {
			type: Boolean,
		},
		errorMessages: {
			type: Array,
		},
		disabled: {
			type: Boolean,
			default: () => false,
		},
		type: {
			type: String,
			default: 'text',
		},
	},
	data() {
		return {
			inputValue: null,
		};
	},
	watch: {
		entity: {
			immediate: true,
			deep: true,
			handler() {
				this.inputValue = this.entity[this.entityId];
			},
		},
	},
	methods: {
		validateInputNumber(event) {
			if (['-', '+', 'e', 'E', '.'].includes(event.key)) event.preventDefault();
		},
		validateInputMoney(event) {
			if (['-', '+', 'e', 'E'].includes(event.key)) event.preventDefault();
		},
		emitSubmitEvent() {
			let tempVal;
			if (this.type === 'number-input') {
				tempVal =
					this.inputValue !== null && this.inputValue !== undefined && this.inputValue !== ''
						? Number(this.inputValue)
						: null;
			} else {
				tempVal = this.inputValue;
			}
			this.$emit('valueChanged', tempVal || null);
			this.$emit('valueSubmitted');
		},
		triggerValidation() {
			this.$emit('input', this.inputValue);
		},
	},
};
</script>

<style lang="scss">
.entity-table-cell-input {
	width: 80px;
	input {
		margin-top: 16px !important;
	}
	.v-label {
		top: 13px !important;
	}
}
</style>
