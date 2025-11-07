<template>
	<v-autocomplete
		v-model="dataValue"
		:name="computedAutocompleteId"
		:label="label"
		:items="items"
		:item-text="itemText"
		:item-value="itemValue"
		:dense="dense"
		:multiple="multiple"
		:readonly="readonly"
		:disabled="disabled"
		:return-object="returnObject"
		:error-messages="errorMessages"
		:error="isError"
		:clearable="!readonly && !disabled && clearable"
		:outlined="outlined"
		:background-color="backgroundColor"
		:filled="filled"
		:rounded="rounded"
		:hide-details="hideDetails"
		:single-line="singleLine"
		:small-chips="smallChips"
		:placeholder="placeholder"
		@change="handleChange"
		@input="handleInput"
		@focus="$emit('focus', $event)"
		@blur="$emit('blur', $event)"
	>
		<!--		append-icon="mdi-chevron-down"-->
		<template v-slot:append>
			<v-icon>{{ globalIcons.actions.search }}</v-icon>
		</template>

		<template v-slot:prepend-item>
			<template v-if="multiple && selectAllAction">
				<v-list-item class="px-3" ripple @click="selectAll">
					<v-list-item-action class="mr-3">
						<v-icon :color="computedSelectionColor">{{ computedSelectIcon }}</v-icon>
					</v-list-item-action>
					<v-list-item-content>
						<v-list-item-title>{{ $t('app.label.SELECT_ALL') }}</v-list-item-title>
					</v-list-item-content>
				</v-list-item>
				<v-divider class="mt-2"></v-divider>
			</template>
		</template>

		<template v-slot:item="{ item }">
			<!--			<v-icon class="mr-3" size="10" :color="item['isEnabled'] ? 'green' : 'red'">-->
			<!--				{{ globalIcons.label.circle }}-->
			<!--			</v-icon>-->
			<v-list-item-content>
				<v-list-item-title class="d-flex flex-row align-center">
					<entity-truncated-field
						:field-text="item[itemText]"
						:max-length-override="computedItemTextLength"
					/>
				</v-list-item-title>
				<!--				<v-list-item-subtitle>-->
				<!--					{{ `Value: ${item.value}` }}-->
				<!--					<div>{{ item.description }}</div>-->
				<!--				</v-list-item-subtitle>-->
			</v-list-item-content>
		</template>

		<template v-slot:append-outer>
			<slot name="appendOuter"></slot>
		</template>
	</v-autocomplete>
</template>

<script>
import { mapGetters } from 'vuex';
import EntityTruncatedField from './EntityTruncatedField';
import round from 'lodash-es/round';

export default {
	name: 'EntityListField',
	components: { EntityTruncatedField },
	props: {
		items: {
			type: Array,
			required: true,
		},
		// eslint-disable-next-line vue/require-prop-types
		value: {},
		label: {
			type: String,
			required: true,
		},
		itemText: {
			type: String,
			default: 'text',
		},
		itemValue: {
			type: String,
			default: 'value',
		},
		readonly: {
			type: Boolean,
		},
		disabled: {
			type: Boolean,
		},
		returnObject: {
			type: Boolean,
		},
		dense: {
			type: Boolean,
		},
		multiple: {
			type: Boolean,
		},
		errorMessages: {
			type: Array,
		},
		isError: {
			type: Boolean,
		},
		clearable: {
			type: Boolean,
			default: true,
		},
		selectAllAction: {
			type: Boolean,
		},
		outlined: {
			type: Boolean,
			default: false,
		},
		filled: {
			type: Boolean,
		},
		rounded: {
			type: Boolean,
		},
		singleLine: {
			type: Boolean,
			default: false,
		},
		hideDetails: {
			type: Boolean,
			default: false,
		},
		smallChips: {
			type: Boolean,
			default: false,
		},
		backgroundColor: {
			type: String,
		},
		fieldLengthOverride: {
			type: Number,
		},
		placeholder: {
			type: String,
		},
	},
	data() {
		return {
			dataValue: this.value,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
		computedSelectIcon() {
			if (!this.dataValue || this.dataValue.length === 0) return 'mdi-checkbox-blank-outline';
			if (this.dataValue && this.dataValue.length === this.items.length)
				return 'mdi-checkbox-marked';
			return 'mdi-minus-box';
		},
		computedSelectionColor() {
			if (!this.dataValue || this.dataValue.length === 0) return '';
			if (this.dataValue && this.dataValue.length === this.items.length) return 'primary';
			return '';
		},
		computedAutocompleteId() {
			return `autocompleteArea_${this.label}`;
		},
		computedItemTextLength() {
			// let bp = this.$vuetify.breakpoint.width;
			if (this.fieldLengthOverride) {
				return this.fieldLengthOverride;
			}
			return round(
				(document.getElementsByName(this.computedAutocompleteId)[0].clientWidth - 20) / 5
			);
		},
	},
	watch: {
		value: {
			handler: function (newValue) {
				this.dataValue = newValue;
			},
		},
	},
	methods: {
		handleChange(value) {
			this.$emit('change', value);
		},
		handleInput(value) {
			this.$emit('input', value);
		},
		selectAll() {
			if (this.dataValue && this.dataValue.length === this.items.length) {
				this.dataValue = [];
			} else {
				this.dataValue = this.items.map((value) => value.value);
			}
			this.handleInput(this.dataValue);
		},
	},
};
</script>

<style scoped></style>
