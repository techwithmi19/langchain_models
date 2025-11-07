<template>
	<entity-data-table
		entity-headers-name="headersBranchDistributionStatus"
		item-no-edit
		fetch-references
		sorted-by="createdTimestamp"
		sorted-desc
		:search="search"
		:entities="entities"
		non-version-actions
		:auto-inject-actions="false"
		:auto-inject-common-fields="false"
		:loading="loading"
		@refreshDataTableData="fetch"
		@searchInput="search = $event"
	>
		<template v-slot:search-chips-prepend>
			<tooltip-button-wrapper :message="$t('app.label.SWITCH_AUTO_REFRESH')">
				<entity-data-table-search-chip
					:icon="globalIcons.autoRefresh"
					:active="refreshToggle"
					@click="refreshToggle = !refreshToggle"
				/>
			</tooltip-button-wrapper>
		</template>

		<template v-slot:custom.status="{ entity }">
			<status-render-chip :result="resolveStatus(entity)" small />
		</template>
	</entity-data-table>
</template>

<script>
import { and, comparison, eq } from 'rsql-builder';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import EntityDataTable from '@/components/commons/EntityDataTable';
import { EventBus } from '@/plugins/event-bus';
import StatusRenderChip from '@/components/commons/StatusRenderChip';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper';
import EntityDataTableSearchChip from '@/components/commons/EntityDataTableSearchChip';

export default {
	name: 'BranchDistributionStatusListComponent',
	components: {
		EntityDataTableSearchChip,
		TooltipButtonWrapper,
		StatusRenderChip,
		EntityDataTable,
	},
	mixins: [globalFetchMixin],
	props: {
		branchId: {
			type: String,
		},
		environmentName: {
			type: String,
		},
	},
	data: () => ({
		search: null,
		entities: [],
		timer: null,
		refreshToggle: false,
		loading: false,
	}),
	computed: {
		computedQuery() {
			if (this.branchId) {
				return and(comparison('branchId', eq(this.branchId)));
			}
			return and(comparison('envName', eq(this.environmentName)));
		},
	},
	watch: {
		refreshToggle: {
			handler(newValue) {
				if (newValue) this.timer = setInterval(this.fetch, 5000);
				else clearInterval(this.timer);
			},
			deep: true,
			immediate: false,
		},
	},
	mounted() {
		this.fetch();
	},
	beforeDestroy() {
		clearInterval(this.timer);
	},
	deactivated() {
		clearInterval(this.timer);
	},
	activated() {
		if (this.refreshToggle) this.timer = setInterval(this.fetch, 5000);
		else clearInterval(this.timer);
	},
	methods: {
		fetch() {
			this.loading = true;
			let promise;
			if (this.branchId) {
				promise = RepositoryFactory.get('repoDistributionStatus').getByBranch({
					branchId: this.branchId,
				});
			} else {
				promise = RepositoryFactory.get('repoDistributionStatus').getByEnv({
					envName: this.environmentName,
				});
			}
			promise
				.then((response) => {
					this.entities = response.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.loading = false;
				});
		},
		resolveStatus(entity) {
			if (entity.status === 'COMPLETED') {
				return 'success';
			}
			if (entity.status === 'IN_PROGRESS') {
				return 'in_progress';
			}
			if (entity.status === 'ERROR') {
				return 'failed';
			}
			return entity.status;
		},
	},
};
</script>
