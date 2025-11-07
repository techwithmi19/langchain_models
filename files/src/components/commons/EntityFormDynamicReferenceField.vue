<template>
	<div :key="renderingKey">
		<div class="body-1 pl-1 pb-1">{{ $t(`app.dynamic.fields.${formField.text}`) }}</div>
		<template v-if="referenceTypeValuesCount > 5">
			<entity-reference-field-autocomplete
				:items="referenceTypeValues"
				:value="getReferenceTypeValue()"
				:label="referenceTypeLabel"
				item-text="text"
				item-value="value"
				:disabled="disabled"
				filled
				rounded
				@input="handleReferenceTypeChange"
			/>
		</template>
		<template v-else>
			<toggle
				:items="referenceTypeValues"
				:value="getReferenceTypeValue()"
				:disabled="disabled"
				large
				@change="handleReferenceTypeChange"
			/>
		</template>
		<template v-if="errors">
			<div class="px-3 py-2" style="color: #ff5260; line-height: 12px; font-size: 12px">
				{{ errors[0] }}
			</div>
		</template>
		<template v-if="getReferenceTypeValue() !== '__NO_REFERENCE__'">
			<entity-form-reference-field
				:value="getReferenceValue()"
				class="mt-3"
				:form-field="getReferenceConfig()"
				:label="getReferenceLabel()"
				:errors="errors"
				filled
				rounded
				:disabled="disabled"
				@input="handleReferenceChange"
			/>
		</template>
	</div>
</template>

<script>
import Toggle from '@/components/commons/utils/Toggle';
import EntityFormReferenceField from '@/components/commons/EntityFormReferenceField';
import get from 'lodash-es/get';
import { v4 as uuidv4 } from 'uuid';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';

export default {
	name: 'EntityFormDynamicReferenceField',
	components: { EntityReferenceFieldAutocomplete, EntityFormReferenceField, Toggle },
	props: {
		// eslint-disable-next-line vue/require-prop-types
		value: {},
		formField: {
			type: Object,
		},
		selectedLocale: {
			type: String,
		},
		actionOverride: {
			type: String,
		},
		disabled: {
			type: Boolean,
		},
		entity: {
			type: Object,
		},
		errors: {
			type: Array,
		},
	},
	data() {
		return {
			renderingKey: '12345',
		};
	},
	computed: {
		referenceTypeValuesCount() {
			return this?.formField?.values?.length;
		},
		referenceTypeValues() {
			let items = this?.formField?.values ? this.formField.values : [];
			if (this.formField?.vee?.includes('required')) {
				return items;
			}
			return [
				{
					value: '__NO_REFERENCE__',
					text: this.$t('app.label.NO_REFERENCE'),
				},
				...items,
			];
		},
		referenceTypeLabel() {
			return this.$t(`app.dynamic.fields.${this.formField.text}`);
		},
	},
	methods: {
		handleReferenceTypeChange(event) {
			this.$emit('set', {
				path: this.formField.referenceTypeFieldValue,
				value: event === '__NO_REFERENCE__' ? null : event,
			});
			this.$emit('change', null);

			this.renderingKey = uuidv4();
		},
		handleReferenceChange(event) {
			this.$emit('change', event);
		},
		getReferenceTypeValue() {
			let value = get(this.entity, this.formField.referenceTypeFieldValue);
			return value === null || value === undefined ? '__NO_REFERENCE__' : value;
		},
		getReferenceConfig() {
			return {
				type: 'reference',
				referenceRepositoryName: TypeMetaFactory.getRepoName(this.getReferenceTypeValue()),
				text: this.formField.values?.find((el) => el.value === this.getReferenceTypeValue())?.text,
			};
		},
		getReferenceLabel() {
			let text = this.formField.values?.find(
				(el) => el.value === this.getReferenceTypeValue()
			)?.text;
			return this.$t(`app.dynamic.fields.${text}`);
		},
		getReferenceValue() {
			return get(this.entity, this.formField.value);
		},
	},
};
</script>

<style scoped></style>
