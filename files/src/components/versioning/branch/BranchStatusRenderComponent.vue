<template>
	<entity-router-link
		v-if="computedBranchStatus"
		:entity="computedBranchStatus"
		:title="computedBranchStatus.displayName"
	/>
</template>

<script>
import { mapGetters } from 'vuex';

import EntityRouterLink from '@/components/commons/EntityRouterLink';

export default {
	name: 'BranchStatusRenderComponent',
	components: {
		EntityRouterLink,
	},
	props: {
		branch: {
			type: Object,
			required: true,
		},
	},
	computed: {
		...mapGetters('versioning', {
			getBranchStatus: 'getBranchStatus',
		}),
		computedBranchStatus() {
			return this.getBranchStatus(this.branch.status);
		},
	},
};
</script>
