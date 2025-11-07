<template>
	<v-dialog v-model="dialog" :max-width="maxWidth">
		<template v-slot:activator="{ on }">
			<v-text-field
				:class="inputClass"
				:value="computedDateForTextRepresentation"
				:label="label"
				readonly
				:dense="dense"
				:error-messages="errorMessages"
				:disabled="disabled"
				:outlined="outlined"
				:background-color="backgroundColor"
				:filled="filled"
				:rounded="rounded"
				v-on="on"
				@input="inputValue"
				@change="changeValue"
				@focus="$emit('focus', $event)"
				@blur="$emit('blur', $event)"
			>
				<template v-slot:append>
					<v-icon @click="on.click"> {{ 'mdi-calendar' }} </v-icon>
				</template>
				<template v-slot:append-outer>
					<slot name="appendOuter"></slot>
				</template>
			</v-text-field>
		</template>
		<v-date-picker
			:value="inputDate"
			:dense="dense"
			:readonly="readonly"
			:disabled="disabled"
			:locale="$i18n.locale"
			:allowed-dates="allowedDates"
			v-bind="$attrs"
			:min="minDate"
			:max="maxDate"
			v-on="$listeners"
			@input="inputValue"
			@change="changeValue"
		>
			<v-spacer />
			<v-btn text color="grey" @click="clear">
				{{ $t('app.label.CLEAR') }}
			</v-btn>
			<v-btn text color="primary" @click="okHandler">
				{{ $t('app.label.OK') }}
			</v-btn>
		</v-date-picker>
	</v-dialog>
</template>

<script>
import Formatters from '@/utils/Formatters';

const DEFAULT_DATE_FORMAT = Formatters.DATE_FORMAT_VIEWONLY;
const INPUT_DATE_PICKER_FORMAT = Formatters.DATE_FORMAT;

export default {
	name: 'EntityDatePicker',
	props: {
		// eslint-disable-next-line vue/require-prop-types
		value: {},
		disabled: {
			type: Boolean,
		},
		readonly: {
			type: Boolean,
		},
		dense: {
			type: Boolean,
		},
		label: {
			type: String,
			required: true,
		},
		errorMessages: {
			type: Array,
		},
		maxWidth: {
			type: String,
			default: '290px',
		},
		outlined: {
			type: Boolean,
			default: false,
		},
		backgroundColor: {
			type: String,
		},
		filled: {
			type: Boolean,
		},
		rounded: {
			type: Boolean,
		},
		dateFormat: {
			type: String,
			default: DEFAULT_DATE_FORMAT,
		},
		inputClass: {
			type: String,
		},
		allowedDates: {
			type: Function,
		},
		minDate: {
			type: String,
			default: '1971-01-01',
		},
		maxDate: {
			type: String,
		},
	},
	data: () => ({
		dialog: false,
		dataValue: null,
	}),
	computed: {
		inputDate() {
			return this.dataValue ? this.$moment(this.dataValue).format(INPUT_DATE_PICKER_FORMAT) : null;
		},
		computedDateForTextRepresentation() {
			return this.dataValue ? this.$moment(this.dataValue).format(this.dateFormat) : '';
		},
	},
	watch: {
		value: {
			handler: function (newValue) {
				this.dataValue = newValue;
			},
		},
	},
	mounted() {
		this.dataValue = this.value;
	},
	methods: {
		inputValue(value) {
			this.$emit('input', value);
		},
		changeValue(value) {
			this.dataValue = value;
			this.$emit('change', value);
		},
		okHandler() {
			this.dialog = false;
			this.inputValue(this.dataValue);
			this.changeValue(this.dataValue);
		},
		clear() {
			if (!this.disabled) {
				this.dataValue = null;
				this.inputValue(this.dataValue);
				this.changeValue(this.dataValue);
			}
			this.dialog = false;
		},
	},
};
</script>

<style scoped></style>
