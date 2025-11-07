<template>
	<div class="entity-table-cell d-flex">
		<template v-if="readonly">
			<span>{{ entity[entityId] }}</span>
		</template>
		<div v-else v-click-outside="outsideClick" class="entity-table-cell__edit">
			<validation-provider
				v-slot="{ errors, validate }"
				:ref="entityId"
				:vid="`${entityId}_${entity.id}`"
				:rules="disabled ? '' : vee"
				:skip-if-empty="!cellData.validateIfEmpty"
			>
				<template
					v-if="['text', 'money-input', 'number-input', 'percent-input'].includes(inputType)"
				>
					<entity-table-cell-input
						:key="entityId + 'text'"
						class="entity-table-cell__edit-text"
						:entity="entity"
						:entity-id="entityId"
						:label="entityName"
						:input-prefix="computedPrefix"
						:input-suffix="computedSuffix"
						:error="!!errors.length || hasCustomError"
						:filled="filled"
						:disabled="disabled"
						:type="inputType"
						:error-messages="computedErrors(errors)"
						@valueChanged="updateValue($event, validate)"
						@valueSubmitted="switchEditMode(false)"
					></entity-table-cell-input>
					<template v-if="cellData && cellData.tooltipMessageCode">
						<entity-form-field-hint :form-field="cellData" />
					</template>
				</template>
			</validation-provider>
		</div>
	</div>
</template>

<script>
import EntityTableCellInput from '@/components/commons/entity-table-cell/EntityTableCellInput';
import { extend, ValidationProvider } from 'vee-validate';
import EntityFormFieldHint from '@/components/commons/EntityFormFieldHint';
import { isEmpty } from 'lodash-es';

export default {
	name: 'EntityTableFormCell',
	components: {
		EntityTableCellInput,
		ValidationProvider,
		EntityFormFieldHint,
	},
	props: {
		inputType: {
			type: String,
			required: true,
		},
		entity: {
			type: Object,
			required: true,
		},
		entityId: {
			type: String,
			required: true,
		},
		entityName: {
			type: String,
			default: '',
		},
		disabled: {
			type: Boolean,
			default: () => false,
		},
		storeReferenceName: {
			type: String,
		},
		itemValue: {
			type: String,
		},
		filled: {
			type: Boolean,
		},
		prefixStoreGetter: {
			type: String,
		},
		suffixStoreGetter: {
			type: String,
		},
		vee: {
			type: String,
		},
		inputPrefix: {
			type: String,
		},
		inputSuffix: {
			type: String,
		},
		referenceRepositoryName: {
			type: String,
		},
		referenceQueryFilter: {
			type: String,
		},
		cellData: {
			type: Object,
		},
		customItemsList: {
			type: Array,
		},
		readonly: {
			type: Boolean,
		},
		customError: {
			type: Array,
		},
	},
	data() {
		return {
			editingEnabled: false,
			isEditModeLocked: false,
			validationErrorMessages: [],
			veeRules: null,
		};
	},
	computed: {
		computedUniqueIdentifier() {
			return this.entity?.id ?? this.entity?.name;
		},
		computedPrefix() {
			if (this.inputPrefix) {
				return this.inputPrefix;
			} else if (this.prefixStoreGetter) {
				return this.$store.getters[this.prefixStoreGetter];
			}
			return null;
		},
		computedSuffix() {
			if (this.inputSuffix) {
				return this.inputSuffix;
			} else if (this.suffixStoreGetter) {
				return this.$store.getters[this.suffixStoreGetter];
			}
			return null;
		},
		hasCustomError() {
			return !isEmpty(this.customError);
		},
		computedErrors() {
			if (this.hasCustomError) {
				return () => {
					return this.customError;
				};
			}

			return (errors) => {
				return errors.length
					? errors?.map((error) => error.replace('{field}', this.entityName))
					: null;
			};
		},
	},
	created() {
		extend('endDateToValidation', {
			params: ['dateForm'],
			validate: (value, { dateForm }) => {
				if (dateForm) {
					return Date.parse(value) > Date.parse(dateForm);
				} else {
					return false;
				}
			},
			// eslint-disable-next-line @intlify/vue-i18n/no-missing-keys
			message: this.$t('rating_catalog.messages.EndDateIsEarlierThanStartDate'), // todo
			hasTarget: true,
		});
	},
	methods: {
		lockEditMode(value) {
			this.isEditModeLocked = value;
		},
		switchEditMode(value) {
			if (!this.disabled) {
				this.editingEnabled = value;
			}
		},
		outsideClick(event) {
			if (event.target.className !== 'entity-table-cell__edit' && !this.isEditModeLocked) {
				this.switchEditMode(false);
			}
		},
		updateDropdownValue(value, validateFn) {
			this.updateValue(value, validateFn);
			this.switchEditMode(false);
		},
		updateDateTimeValue(timeValue, validateFn) {
			this.lockEditMode(false);
			this.updateValue(timeValue, validateFn);
			this.switchEditMode(false);
		},
		updateValue(value, validateFn) {
			this.$emit('value-changed', {
				parameter: this.entityId,
				entity: this.entity,
				value,
			});
		},
	},
};
</script>

<style lang="scss">
.entity-table-cell {
	&__edit {
		flex-grow: 1;
		position: relative;
		align-items: center;

		&-text,
		&-date,
		&-dropdown {
			.v-input__slot {
				background: #f2f3f5 !important;
				border-radius: 6px;
				min-height: 42px !important;
			}
		}
		&-reference {
			align-items: center;

			.v-input__slot {
				background: #f2f3f5 !important;
				border-radius: 6px;
				min-height: 42px !important;
			}
			.v-input__append-outer {
				margin: 0 !important;
			}
			.v-select__slot {
				.v-label {
					top: 13px !important;
				}
			}
			.v-select__slot > input {
				margin-top: 16px !important;
			}
		}

		.v-input__slot::before {
			border-style: none !important;
		}

		span {
			display: flex;
		}

		&-date {
			width: 170px;
			.v-text-field--filled:not(.v-text-field--single-line) input {
				margin-top: 16px !important;
			}
			.v-text-field--filled.v-input--dense .v-label {
				top: 13px !important;
			}
			.v-icon__component {
				height: 17px;
				width: 16px;
			}
		}

		.v-text-field--filled.v-input--dense > .v-input__control > .v-input__slot {
			background: #f2f3f5 !important;
			border-radius: 6px;
			min-height: 42px !important;
			input {
				margin-top: 16px !important;
			}
			.v-label {
				top: 13px !important;
			}
		}
	}

	&__view-mode {
		cursor: text;
		font-size: 12px;
		white-space: nowrap;
		display: flex;
		align-items: center;
		position: relative;
		width: fit-content;

		&._disabled {
			cursor: not-allowed;
			border-bottom: 1px dashed #9e9e9e;
			color: #9e9e9e;
		}

		&-action {
			display: none;
			position: absolute;
			right: -20px;
		}

		&:hover &-action,
		&-action._no-value {
			display: block;
		}

		&-prefix {
			margin-right: 3px;
		}

		&-suffix {
			margin-left: 3px;
		}

		&-prefix,
		&-suffix {
			color: #6d6f70;
		}

		&-value.error {
			color: #eb5757;
		}
	}
}
</style>
