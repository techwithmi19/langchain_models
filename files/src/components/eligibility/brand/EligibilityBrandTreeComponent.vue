<template>
	<v-card elevation="1" class="pb-2">
		<eligibility-criteria-tree-component
			criteria-type="Brand"
			:root-criteria-icon="globalIcons.eligibility.brand.field"
		/>
	</v-card>
</template>

<script>
import EligibilityCriteriaTreeComponent from '@/components/eligibility/EligibilityCriteriaTreeComponent';

export default {
	name: 'EligibilityBrandTreeComponent',
	components: {
		EligibilityCriteriaTreeComponent,
	},
};
</script>

<style scoped></style>
