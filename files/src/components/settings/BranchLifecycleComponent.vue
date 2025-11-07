<template>
	<v-expansion-panels v-model="panels" multiple>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.GRAPH') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<branch-status-graph-component />
			</v-expansion-panel-content>
		</v-expansion-panel>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.BRANCH_STATUSES') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					permission-type="BranchStatus"
					entity-name="Branch Status"
					item-no-delete
					non-version-actions
					:card-wrapper="false"
					entity-id-key="name"
					disable-auto-routing-on-create
					disable-fetch-mode-monitoring
					@entityCreated="updateGraph"
					@entityUpdated="updateGraph"
					@entityDeleted="updateGraph"
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.BRANCH_STATUS_TRANSITIONS') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					permission-type="BranchStatusTransition"
					entity-name="Branch Status Transition"
					:card-wrapper="false"
					item-no-delete
					non-version-actions
					disable-auto-routing-on-create
					disable-fetch-mode-monitoring
					@entityCreated="updateGraph"
					@entityUpdated="updateGraph"
					@entityDeleted="updateGraph"
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>
	</v-expansion-panels>
</template>

<script>
import BranchStatusGraphComponent from '@/components/settings/branch-status/BranchStatusGraphComponent';
import EntityList from '@/components/commons/EntityList';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'BranchLifecycleComponent',
	components: {
		EntityList,
		BranchStatusGraphComponent,
	},
	data: () => ({
		panels: [0, 1, 2],
	}),
	methods: {
		updateGraph() {
			EventBus.$emit('refreshBranchStatusGraph');
		},
	},
};
</script>

<style scoped></style>
