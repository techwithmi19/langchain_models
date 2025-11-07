<template>
	<v-expansion-panels v-model="panels" multiple>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.CHANGE_REQUESTS_LABEL') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<change-request-list-component />
			</v-expansion-panel-content>
		</v-expansion-panel>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.BRANCHES') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<branch-list-component />
			</v-expansion-panel-content>
		</v-expansion-panel>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.MASTER') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<master-revision-list-component />
			</v-expansion-panel-content>
		</v-expansion-panel>
	</v-expansion-panels>
</template>
<script>
import BranchListComponent from '../../components/versioning/BranchListComponent';
import ChangeRequestListComponent from '../../components/versioning/ChangeRequestListComponent';
import MasterRevisionListComponent from '../../components/versioning/MasterRevisionListComponent';

export default {
	name: 'VersioningView',
	components: {
		MasterRevisionListComponent,
		ChangeRequestListComponent,
		BranchListComponent,
	},
	data() {
		return {
			panels: [0, 1, 2],
		};
	},
};
</script>

<style scoped></style>
