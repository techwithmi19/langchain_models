<template>
	<v-chip-group :value="internalValue" :class="computedChipGroupClass" :mandatory="mandatory">
		<v-chip
			v-for="item of items"
			:key="item.value"
			:value="item.value"
			label
			:disabled="disabled || item.disabled"
			:class="value === item.value ? `${computedChipClass} toggle-chip__active` : computedChipClass"
			:style="block ? `width: ${computedChipWidth}%!important; text-align: center!important` : ''"
			@click="select(item.value)"
		>
			{{ item.text }}
		</v-chip>
	</v-chip-group>
</template>

<script>
export default {
	name: 'Toggle',
	props: {
		// eslint-disable-next-line vue/require-prop-types
		value: {},
		items: {
			type: Array,
		},
		large: {
			type: Boolean,
			default: false,
		},
		small: {
			type: Boolean,
			default: false,
		},
		mandatory: {
			type: Boolean,
			default: false,
		},
		disabled: {
			type: Boolean,
			default: false,
		},
		block: {
			type: Boolean,
		},
	},
	data() {
		return {
			internalValue: null,
		};
	},
	computed: {
		computedChipGroupClass() {
			let result = 'toggle-chip-group';

			if (this.large) {
				result = result + ' toggle-chip-group__large';
			} else if (this.small) {
				result = result + ' toggle-chip-group__small';
			} else {
				result = result + ' toggle-chip-group__common';
			}

			return result;
		},
		computedChipClass() {
			let result = 'toggle-chip';

			if (this.large) {
				result = result + ' toggle-chip__large';
			} else if (this.small) {
				result = result + ' toggle-chip__small';
			} else {
				result = result + ' toggle-chip__common';
			}

			return result;
		},
		computedChipWidth() {
			return 100 / (this.items?.length ? this.items.length : 1);
		},
	},
	watch: {
		value: {
			handler(val) {
				this.internalValue = val;
			},
		},
	},
	mounted() {
		if (this.value) {
			this.internalValue = this.value;
		} else if (this.mandatory) {
			if (this.items?.[0]?.value) {
				this.internalValue = this.items[0].value;
			}
		}
	},
	methods: {
		select(event) {
			this.internalValue = event;
			this.$emit('click', event);
			this.$emit('change', event);
			this.$emit('input', event);
		},
	},
};
</script>

<style scoped>
.toggle-chip-group {
	background-color: rgba(242, 243, 245, 1) !important;
	border-radius: 5px !important;
	padding: 0 !important;
}

.toggle-chip-group__common {
}

.toggle-chip-group__large {
}

.toggle-chip-group__small {
}

.toggle-chip {
	margin: 4px 4px !important;
	background-color: rgba(242, 243, 245, 1) !important;
	font-size: 0.9285rem !important;
	display: block;
}

.toggle-chip__common {
	height: 36px !important;
}

.toggle-chip__large {
	height: 42px !important;
}

.toggle-chip__small {
	height: 24px !important;
}

.toggle-chip__active.v-chip--active::before {
	background-color: transparent !important;
	opacity: 1;
}

.toggle-chip__active.v-chip--active {
	background-color: white !important;
	border-radius: 5px !important;
	/*border: 1px solid #d5dce3 !important;*/
	box-shadow: 0px 1px 1px rgba(4, 10, 21, 0.04), 0px 3px 14px rgba(4, 12, 29, 0.09),
		0px 0px 1px rgba(7, 13, 26, 0.27);
	color: rgba(0, 0, 0, 0.87);
}

>>> .v-slide-group__content {
	padding: 0 !important;
	margin: 0 !important;
}

>>> .v-chip__content {
	text-align: center !important;
	flex-grow: 1 !important;
}
</style>
