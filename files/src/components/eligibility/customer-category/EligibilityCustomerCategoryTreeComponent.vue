<template>
	<v-card elevation="1" class="pb-2">
		<eligibility-criteria-tree-component
			criteria-type="CustomerCategory"
			parent-id-key="parentCustomerCategoryId"
			:criteria-icon="globalIcons.eligibility.customerCategory.field"
			:root-criteria-icon="globalIcons.eligibility.customerCategory.node"
		/>
	</v-card>
</template>

<script>
import EligibilityCriteriaTreeComponent from '@/components/eligibility/EligibilityCriteriaTreeComponent';

export default {
	name: 'EligibilityCustomerCategoryTreeComponent',
	components: {
		EligibilityCriteriaTreeComponent,
	},
};
</script>

<style scoped></style>
