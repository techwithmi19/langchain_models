<template>
	<v-autocomplete
		v-model="dataValue"
		:name="computedAutocompleteId"
		:label="label"
		:items="computedItems"
		:item-text="getDictionaryListValueLocalizedText"
		item-value="dictionaryValue"
		:search-input.sync="searchInput"
		:dense="dense"
		:multiple="multiple"
		:readonly="readonly"
		:disabled="disabled"
		:return-object="returnObject"
		:error-messages="errorMessages"
		:clearable="!readonly && !disabled && clearable"
		:outlined="outlined"
		:background-color="backgroundColor"
		:filled="filled"
		:rounded="rounded"
		:hide-details="hideDetails"
		:single-line="singleLine"
		:small-chips="smallChips"
		:placeholder="placeholder"
		append-icon="mdi-chevron-down"
		class="localized-input"
		@change="handleChange"
		@input="handleInput"
		@focus="$emit('focus', $event)"
		@blur="$emit('blur', $event)"
	>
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
			<v-icon class="mr-3" size="10" :color="item['isEnabled'] ? 'green' : 'red'">
				{{ globalIcons.label.circle }}
			</v-icon>
			<v-list-item-content>
				<v-list-item-title class="d-flex flex-row align-center">
					<entity-truncated-field
						:field-text="item[computedItemText]"
						:max-length-override="computedItemTextLength"
					/>
				</v-list-item-title>
				<v-list-item-subtitle>
					{{ `Value: ${item.value}` }}
					<div>{{ item.description }}</div>
				</v-list-item-subtitle>
			</v-list-item-content>
		</template>

		<template v-slot:prepend-inner>
			{{ selectedLocale }}
		</template>
	</v-autocomplete>
</template>

<script>
import { mapGetters } from 'vuex';
import EntityTruncatedField from './EntityTruncatedField';
import round from 'lodash-es/round';

export default {
	name: 'EntityLocalizedListField',
	components: { EntityTruncatedField },
	props: {
		selectedLocale: {
			type: String,
			required: true,
		},
		listName: {
			type: String,
			required: true,
		},
		// eslint-disable-next-line vue/require-prop-types
		value: {},
		label: {
			type: String,
			required: true,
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
		errorMessages: {
			type: Array,
		},
		clearable: {
			type: Boolean,
			default: true,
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
		backgroundColor: {
			type: String,
		},
		fieldLengthOverride: {
			type: Number,
		},
		placeholder: {
			type: String,
		},
		multiple: {
			type: Boolean,
		},
		smallChips: {
			type: Boolean,
			default: false,
		},
		selectAllAction: {
			type: Boolean,
		},
	},
	data() {
		return {
			dataValue: this.value,
			searchInput: '',
		};
	},
	computed: {
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
			getDictionaryListValueText: 'getDictionaryListValueText',
		}),
		...mapGetters('config', {
			getLocaleConfiguration: 'getLocaleConfiguration',
			getLocaleConfigurationArray: 'getLocaleConfigurationArray',
			getPrimaryLocale: 'getPrimaryLocale',
		}),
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
		computedItems() {
			return this.getDictionaryListValues(this.listName);
		},
		computedItemText() {
			if (this.selectedLocale === this.getPrimaryLocale) {
				return 'displayName';
			} else if (this.selectedLocale === this.getLocaleConfiguration.isoCode1) {
				return 'displayName1';
			} else if (this.selectedLocale === this.getLocaleConfiguration.isoCode2) {
				return 'displayName2';
			}
			return 'displayName';
		},
	},
	watch: {
		value: {
			handler: function (newValue) {
				this.dataValue = newValue;
			},
		},
		selectedLocale: {
			handler: function () {
				if (!this.dataValue) return;
				let itemObj = this.computedItems.find((el) => {
					return el.dictionaryValue === this.dataValue;
				});
				this.searchInput = itemObj[this.computedItemText];
			},
		},
	},
	methods: {
		getDictionaryListValueLocalizedText(event) {
			if (this.selectedLocale === this.getPrimaryLocale) {
				return event.displayName;
			} else if (this.selectedLocale === this.getLocaleConfiguration.isoCode1) {
				return event.displayName1;
			} else if (this.selectedLocale === this.getLocaleConfiguration.isoCode2) {
				return event.displayName2;
			}
		},
		handleChange(value) {
			this.$emit('change', value);
		},
		handleInput(value) {
			this.$emit('input', value);
		},
		selectAll() {},
	},
};
</script>

<style scoped></style>
