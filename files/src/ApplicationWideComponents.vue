<template>
	<div>
		<entity-dialog
			v-model="distributionDialog"
			:title="$t('app.label.TEST_CHANGE_REQUEST')"
			minimizable
			persistent
			@close="distributionDialog = false"
		>
			<branch-distribution-component
				v-if="distributionDialog"
				:branch-entity="getSelectedChangeRequest.branch"
				pre-select-default-testing-environment
			/>
		</entity-dialog>
	</div>
</template>

<script>
import EntityDialog from '@/components/commons/EntityDialog';
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import BranchDistributionComponent from '@/components/versioning/branch/BranchDistributionComponent';

export default {
	name: 'ApplicationWideComponents',
	components: { BranchDistributionComponent, EntityDialog },
	data() {
		return {
			distributionDialog: false,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
	},
	created() {
		EventBus.$on('testChangeRequest', (changeRequest) => {
			this.distributionDialog = true;
		});
	},
};
</script>

<style scoped></style>
