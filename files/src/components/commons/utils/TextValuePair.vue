<template>
	<v-row class="text-value-row" :class="highlighted ? 'highlighted' : ''" :align="align">
		<v-col
			v-if="!hideTextName"
			class="blue-grey--text text--darken-1 body-2 d-flex"
			:class="
				(highlighted ? 'highlighted-label' : '') + (isFixed ? ' text-col-fixed' : ' text-col')
			"
		>
			<slot name="text"></slot>
			<entity-form-field-hint v-if="formField" :formField="formField"></entity-form-field-hint>
		</v-col>
		<v-col
			:class="
				(alignValueRight ? 'text-right' : '') +
				(isDescription ? ' value-col-description' : ' value-col')
			"
		>
			<slot name="value"></slot>
		</v-col>
	</v-row>
</template>

<script>
import EntityFormFieldHint from '@/components/commons/EntityFormFieldHint';

export default {
	name: 'TextValuePair',
	components: {
		EntityFormFieldHint,
	},
	props: {
		highlighted: {
			type: Boolean,
		},
		alignValueRight: {
			type: Boolean,
		},
		hideTextName: {
			type: Boolean,
			default: false,
		},
		align: {
			type: String,
			default: 'center',
		},
		isDescription: {
			type: Boolean,
			default: false,
		},
		isFixed: {
			type: Boolean,
			default: false,
		},
		formField: {
			type: Object,
		},
	},
};
</script>

<style scoped lang="scss">
.text-value-row {
	min-height: 28px !important;
	padding: 3px 0 !important;
	/*Remove 3px for better alignment? */
	margin: 0 0 !important;
}

.text-value-row > .text-col {
	width: 250px !important;
}

.text-col {
	width: 40% !important;
	min-width: 40% !important;
	max-width: 40% !important;
	padding: 0 5px 0 0 !important;
	margin: 0 0 !important;

	&-fixed {
		width: 160px !important;
		min-width: 160px !important;
		max-width: 160px !important;
		padding: 0 5px 0 0 !important;
		margin: 0 0 !important;
	}
}

.value-col {
	width: 60% !important;
	min-width: 60% !important;
	max-width: 60% !important;
	padding: 0 5px !important;
	margin: 0 0 !important;
	word-break: break-word;

	&-description {
		width: 85% !important;
		min-width: 85% !important;
		max-width: 85% !important;
		padding: 0 5px !important;
		margin: 0 0 !important;
		word-break: break-word;
	}
}

.highlighted {
	background-color: #bbffbb !important;
	font-weight: bold !important;
}

.highlighted-label {
	font-weight: bold !important;
}
</style>
