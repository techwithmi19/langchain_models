<template>
	<v-card elevation="1" class="pb-2">
		<eligibility-criteria-tree-component
			criteria-type="DistributionChannel"
			parent-id-key="parentDistributionChannelId"
			:criteria-icon="globalIcons.eligibility.distributionChannel.field"
			:root-criteria-icon="globalIcons.eligibility.distributionChannel.node"
		/>
	</v-card>
</template>

<script>
import EligibilityCriteriaTreeComponent from '@/components/eligibility/EligibilityCriteriaTreeComponent';

export default {
	name: 'EligibilityDistributionChannelTreeComponent',
	components: {
		EligibilityCriteriaTreeComponent,
	},
};
</script>

<style scoped></style>
