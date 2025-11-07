<template>
	<div v-if="enrichmentComponentSpecAttribute" :style="computedIsLocalized ? '' : ''" class="">
		<template v-if="enrichmentComponentSpecAttribute['enrichmentAttrSpec'] === 'IMAGE'">
			<entity-form-image-selection-field
				:key="renderingKey"
				:value="computedValue"
				:field="computedDefinition"
				:disabled="disabled"
				:action-override="actionOverride"
				class="pb-7"
				localized
				:selected-locale="selectedLocale"
				@input="$emit('input', $event)"
			/>
		</template>
		<entity-form-field
			v-else
			:key="renderingKey"
			:value="computedValue"
			:form-field="computedDefinition"
			:selected-locale="selectedLocale"
			:disabled="disabled"
			:action="actionOverride"
			filled
			rounded
			background-color="cloud"
			localized
			@input="$emit('input', $event)"
		/>
	</div>
</template>

<script>
import EntityFormField from '@/components/commons/EntityFormField';
import {
	mapEnrichmentComponentSpecAttributeToFormField,
	MarketingEnrichmentLocalizedTypes,
} from '@/components/marketing-catalog/MarketingEnrichmentUtils';
import get from 'lodash-es/get';
import EntityFormImageSelectionField from '@/components/commons/EntityFormImageSelectionField';
import langs from 'langs';

export default {
	name: 'MarketingEnrichmentWrapperNewAttribute',
	components: { EntityFormImageSelectionField, EntityFormField },
	props: {
		value: {
			type: Object,
		},
		enrichmentComponentSpecAttribute: {
			type: Object,
		},
		selectedLocale: {
			type: String,
		},
		disabled: {
			type: Boolean,
		},
		actionOverride: {
			type: String,
		},
	},
	data() {
		return {
			renderingKey: '1234',
		};
	},
	computed: {
		computedDefinition() {
			return mapEnrichmentComponentSpecAttributeToFormField(this.enrichmentComponentSpecAttribute);
		},
		computedIsLocalized() {
			return MarketingEnrichmentLocalizedTypes.includes(
				this.enrichmentComponentSpecAttribute['enrichmentAttrSpec']
			);
		},
		computedValue() {
			if (this.value) {
				if (
					MarketingEnrichmentLocalizedTypes.includes(
						this.enrichmentComponentSpecAttribute['enrichmentAttrSpec']
					)
				) {
					let result = get(this.value, `localizedValues.${this.selectedLocale}`);
					return result;
				} else {
					return get(this.value, 'value');
				}
			} else {
				return null;
			}
		},
	},
};
</script>

<style scoped></style>
