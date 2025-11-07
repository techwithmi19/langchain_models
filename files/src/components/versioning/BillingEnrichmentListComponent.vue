<template>
	<div class="d-flex flex-column">
		<entity-data-table
			entity-headers-name="headersBillingEnrichment"
			:entities="billingEnrichments"
			:search="search"
			permission-type="Branch"
			item-no-delete
			item-no-edit
			:auto-inject-actions="false"
			no-padding
			:loading="loading"
			@refreshDataTableData="fetch"
			@searchInput="search = $event"
		>
			<template v-slot:custom.entityName="{ entity }">
				<entity-value-render
					:entity="entity"
					:definition="{
						value: 'entityId',
						type: 'reference',
						referenceRepositoryName: 'repoEntity',
						link: true,
						linkTypeOverride: entity.entityType,
					}"
					fetch-reference
				/>
			</template>
		</entity-data-table>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import EntityDataTable from '../commons/EntityDataTable';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityValueRender from '@/components/commons/EntityValueRender';

export default {
	name: 'BillingEnrichmentListComponent',
	components: {
		EntityDataTable,
		EntityValueRender,
	},
	props: {
		branchId: {
			type: String,
			required: true,
		},
	},
	data() {
		return {
			search: '',
			billingEnrichments: [],
			loading: false,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getChangeRequests: 'getChangeRequests',
			getBranches: 'getBranches',
			getBranchById: 'getBranchById',
		}),
		...mapGetters('catalog', {
			getFetchModeList: 'getFetchModeList',
		}),
		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
		}),
		computedChangeRequests() {
			if (this.branchId) {
				return this.getChangeRequests.filter((cr) => cr.branchId === this.branchId);
			} else {
				return this.getChangeRequests;
			}
		},
	},
	watch: {
		branchId() {
			this.fetch();
		},
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			this.loading = true;
			RepositoryFactory.get('repoBillingEnrichment')
				.get(this.branchId)
				.then((response) => {
					this.billingEnrichments = response.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.loading = false;
				});
		},
	},
};
</script>

<style scoped></style>
