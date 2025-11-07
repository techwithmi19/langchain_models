<template>
	<v-expansion-panel>
		<v-expansion-panel-header>
			{{
				$t('app.label.DUPLICATES_COUNT', {
					count: loading ? $t('app.label.LOADING') : duplicatesCount,
				})
			}}
		</v-expansion-panel-header>
		<v-expansion-panel-content>
			<entity-data-table
				:entities="duplicates"
				:entity-headers-override="headers"
				item-no-delete
				item-no-edit
				@refreshDataTableData="listDuplicates"
			>
				<template v-slot:entityManagementActionsAppend="{ entity }">
					<v-tooltip bottom nudge-bottom="7">
						<template v-slot:activator="{ on }">
							<span v-on="on">
								<v-btn icon class="mr-2" @click="initShowDiff(entity)">
									<v-icon>
										{{ globalIcons.label.duplicate }}
									</v-icon>
								</v-btn>
							</span>
						</template>
						<span>
							{{ $t('app.label.DUPLICATE_DIFF_AND_REMOVAL') }}
						</span>
					</v-tooltip>
				</template>

				<template v-slot:custom.entities="{ entity }">
					<v-row
						v-for="item of entity['entities']"
						:key="`${item.id}__${item.changeRequestId}`"
						class="pa-1 ma-0"
					>
						<v-col class="pa-1 ma-0 justify-end d-flex">
							<entity-router-link :entity="item" />
						</v-col>
						<v-col class="pa-0 ma-0">
							<versioning-change-request-chips
								:entity="item"
								:change-request-id="item.changeRequestId"
								:display-branch="false"
								:display-change-request="true"
								content-class="justify-start"
							/>
						</v-col>
					</v-row>
				</template>

				<template v-slot:entityDataTableAppend>
					<entity-dialog
						v-if="tempDuplicate"
						v-model="diffDialog"
						title="Technical Diff"
						@close="discardShowDiff"
					>
						<branch-duplicates-technical-diff-component
							:duplicate="tempDuplicate"
							@duplicateRemoved="listDuplicates"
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
import EntityDialog from '../../commons/EntityDialog';
import cloneDeep from 'lodash-es/cloneDeep';
import BranchDuplicatesTechnicalDiffComponent from '@/components/versioning/branch/BranchDuplicatesTechnicalDiffComponent';
import VersioningChangeRequestChips from '@/components/commons/VersioningChangeRequestChips';
import EntityRouterLink from '@/components/commons/EntityRouterLink';

export default {
	name: 'BranchDuplicatesListComponent',
	components: {
		EntityRouterLink,
		VersioningChangeRequestChips,
		BranchDuplicatesTechnicalDiffComponent,
		EntityDialog,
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
			duplicates: [],
			duplicatesCount: null,
			diffDialog: false,
			duplicateDialog: false,
			tempDuplicate: null,
			headers: [
				{
					value: 'entityId',
					text: 'Entity Id',
					display: true,
					type: 'id',
				},
				{
					value: 'entityType',
					text: 'Entity Type',
					display: true,
				},
				{
					value: 'entities',
					text: 'Entities',
					type: 'custom',
					display: true,
				},
			],
		};
	},
	watch: {
		refreshTrigger: {
			handler() {
				this.listDuplicates();
			},
		},
	},
	created() {},
	mounted() {
		this.listDuplicates();
	},
	methods: {
		listDuplicates() {
			this.loading = true;
			RepositoryFactory.get('repoRebase')
				.listDuplicates({ branchId: this.branchId })
				.then((response) => {
					this.duplicates = response.data['duplicates'] ? response.data['duplicates'] : [];
					this.duplicatesCount = response.data['duplicatesCount']
						? response.data['duplicatesCount']
						: 0;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.loading = false;
				});
		},
		initShowDiff(duplicate) {
			this.diffDialog = false;
			this.tempDuplicate = cloneDeep(null);
			this.$nextTick(() => {
				this.tempDuplicate = cloneDeep(duplicate);
				this.diffDialog = true;
			});
		},
		discardShowDiff() {
			this.diffDialog = false;
			this.tempDuplicate = cloneDeep(null);
		},
		initResolveConflict(conflict) {
			this.duplicateDialog = false;
			this.tempDuplicate = cloneDeep(null);
			this.$nextTick(() => {
				this.tempDuplicate = cloneDeep(conflict);
				this.duplicateDialog = true;
			});
		},
		discardResolveConflict() {
			this.duplicateDialog = false;
			this.tempDuplicate = cloneDeep(null);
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
