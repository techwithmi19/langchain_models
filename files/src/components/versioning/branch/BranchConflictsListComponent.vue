<template>
	<v-expansion-panel>
		<v-expansion-panel-header>
			{{
				$t('app.label.CONFLICTS_COUNT', {
					count: loading ? $t('app.label.LOADING') : conflictsCount,
				})
			}}
		</v-expansion-panel-header>
		<v-expansion-panel-content>
			<entity-data-table
				:search="search"
				:entities="conflicts"
				:entity-headers-override="headers"
				item-no-delete
				item-no-edit
				:loading="loading"
				@refreshDataTableData="listConflicts"
				@searchInput="search = $event"
			>
				<template v-slot:entityManagementActionsAppend="{ entity }">
					<v-tooltip bottom nudge-bottom="7">
						<template v-slot:activator="{ on }">
							<span v-on="on">
								<v-btn icon class="mr-2" @click="initShowDiff(entity)">
									<v-icon>
										{{ globalIcons.label.diff }}
									</v-icon>
								</v-btn>
							</span>
						</template>
						<span>
							{{ $t('app.label.TECHNICAL_DIFF') }}
						</span>
					</v-tooltip>

					<entity-secure-button
						icon="mdi-call-merge"
						class="mr-2"
						:icon-tooltip-text="$t('app.label.CONFLICT_RESOLUTION')"
						:permission-type="entity['masterEntity']['type']"
						action="read"
						@click="initResolveConflict(entity)"
					/>
				</template>

				<template v-slot:entityDataTableAppend>
					<entity-dialog
						v-if="tempConflict"
						v-model="diffDialog"
						title="Technical Diff"
						@close="discardShowDiff"
					>
						<branch-conflicts-technical-diff-component :conflict="tempConflict" />
					</entity-dialog>

					<entity-dialog
						v-model="conflictDialog"
						title="Conflict Resolution"
						fullscreen-override
						persistent
						@close="discardResolveConflict"
					>
						<branch-conflicts-resolution-component
							v-if="tempConflict"
							:conflict="tempConflict"
							@conflictResolved="handleConflictResolved"
						/>
					</entity-dialog>
				</template>
			</entity-data-table>
		</v-expansion-panel-content>
	</v-expansion-panel>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import EntityDataTable from '../../commons/EntityDataTable';
import EntitySecureButton from '../../commons/security/access-control/EntitySecureButton';
import EntityDialog from '../../commons/EntityDialog';
import BranchConflictsResolutionComponent from './BranchConflictsResolutionComponent';
import BranchConflictsTechnicalDiffComponent from '@/components/versioning/branch/BranchConflictsTechnicalDiffComponent';
import cloneDeep from 'lodash-es/cloneDeep';

export default {
	name: 'BranchConflictsListComponent',
	components: {
		BranchConflictsTechnicalDiffComponent,
		BranchConflictsResolutionComponent,
		EntityDialog,
		EntitySecureButton,
		EntityDataTable,
	},
	props: {
		branchId: {
			type: String,
		},
		refreshTrigger: {
			type: Boolean,
		},
	},
	data() {
		return {
			loading: false,
			search: null,
			conflicts: [],
			conflictsCount: null,
			diffDialog: false,
			conflictDialog: false,
			tempConflict: null,
			headers: [
				{
					value: 'masterEntity.id',
					text: 'Id',
					display: true,
				},
				{
					value: 'masterEntity.name',
					text: 'Name (Master)',
					display: true,
				},
				{
					value: 'masterEntity.type',
					text: 'Type',
					display: true,
				},
				{
					value: 'masterEntity',
					text: 'Master',
					type: 'json',
					display: true,
				},
				{
					value: 'masterEntity.version',
					text: 'Master Version',
					type: 'text',
					display: true,
				},
				{
					value: 'masterEntity.deletedTimestamp',
					text: 'Master Deleted',
					type: 'date',
					display: true,
				},
				{
					value: 'branchEntity',
					text: 'Branch',
					type: 'json',
					display: true,
				},
				{
					value: 'branchEntity.version',
					text: 'Branch Version',
					type: 'text',
					display: true,
				},
				{
					value: 'branchEntity.deletedTimestamp',
					text: 'Branch Deleted',
					type: 'date',
					display: true,
				},
			],
		};
	},
	watch: {
		refreshTrigger: {
			handler() {
				this.listConflicts();
			},
		},
	},
	created() {},
	mounted() {
		this.listConflicts();
	},
	methods: {
		listConflicts() {
			this.loading = true;
			RepositoryFactory.get('repoRebase')
				.listConflicts({ branchId: this.branchId })
				.then((response) => {
					this.conflicts = response.data['conflicts'] ? response.data['conflicts'] : [];
					this.conflictsCount = response.data['conflictCount'] ? response.data['conflictCount'] : 0;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.loading = false;
				});
		},
		initShowDiff(conflict) {
			this.diffDialog = false;
			this.tempConflict = cloneDeep(null);
			this.$nextTick(() => {
				this.tempConflict = cloneDeep(conflict);
				this.diffDialog = true;
			});
		},
		discardShowDiff() {
			this.diffDialog = false;
			this.tempConflict = cloneDeep(null);
		},
		initResolveConflict(conflict) {
			this.conflictDialog = false;
			this.tempConflict = cloneDeep(null);
			this.$nextTick(() => {
				this.tempConflict = cloneDeep(conflict);
				this.conflictDialog = true;
			});
		},
		discardResolveConflict() {
			this.conflictDialog = false;
			this.tempConflict = cloneDeep(null);
		},
		handleConflictResolved() {
			this.discardResolveConflict();
			this.listConflicts();
		},
		computedDeleteOps(conflict) {
			if (
				conflict['masterEntity']['deletedTimestamp'] ||
				conflict['branchEntity']['deletedTimestamp']
			) {
				return true;
			} else {
				return false;
			}
		},
	},
};
</script>

<style scoped>
@import '../../../../node_modules/vue-json-editor/assets/jsoneditor.css';
@import '../../../../node_modules/jsondiffpatch/dist/formatters-styles/html.css';
@import '../../../../node_modules/jsondiffpatch/dist/formatters-styles/annotated.css';

>>> .diff-style .jsondiffpatch-delta {
	font-family: 'Noto Sans', sans-serif !important;
	font-size: 12px !important;
}

>>> .diff-style {
	font-size: 12px !important;
}
</style>
