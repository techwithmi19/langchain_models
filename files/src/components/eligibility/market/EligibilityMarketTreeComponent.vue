<template>
	<v-card elevation="1" class="pb-2">
		<eligibility-criteria-tree-component
			criteria-type="Market"
			parent-id-key="parentMarketId"
			:criteria-icon="globalIcons.eligibility.market.field"
			:root-criteria-icon="globalIcons.eligibility.market.node"
		/>
	</v-card>
</template>

<script>
import EligibilityCriteriaTreeComponent from '@/components/eligibility/EligibilityCriteriaTreeComponent';

export default {
	name: 'EligibilityMarketTreeComponent',
	components: {
		EligibilityCriteriaTreeComponent,
	},
};
</script>

<style scoped></style>
