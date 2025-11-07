<template>
	<div>
		<template v-for="attr of enrichmentComponentSpec[attributesKey]">
			<marketing-enrichment-wrapper-new-attribute
				:key="attr.id"
				:value="inputAttributeSet ? inputAttributeSet[attr.id] : null"
				:enrichment-component-spec-attribute="attr"
				:selected-locale="selectedLocale"
				:disabled="disabled"
				:action-override="actionOverride"
				@input="
					$emit('input', {
						attribute: attr,
						value: $event,
					})
				"
			/>
		</template>
	</div>
</template>

<script>
import MarketingEnrichmentWrapperNewAttribute from '@/components/marketing-catalog/MarketingEnrichmentWrapperNewAttribute';

export default {
	name: 'MarketingEnrichmentWrapperNewAttributeSet',
	components: { MarketingEnrichmentWrapperNewAttribute },
	props: {
		enrichmentComponentSpec: {
			type: Object,
		},
		selectedLocale: {
			type: String,
		},
		group: {
			type: Boolean,
			default: false,
		},
		inputAttributeSet: {
			type: Object,
		},
		disabled: {
			type: Boolean,
		},
		actionOverride: {
			type: String,
		},
	},
	computed: {
		attributesKey() {
			return this.group ? 'groupAttrUse' : 'attrUse';
		},
	},
};
</script>

<style scoped></style>
