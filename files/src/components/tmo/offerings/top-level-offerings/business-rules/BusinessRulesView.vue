<template>
	<v-card class="pa-2">
		<entity-data-table
			entity-headers-name="headersChangeRequestBusinessRules"
			:entities="entityList"
			:search="search"
			:customFuseOptions="customFuseOptions"
			:loading="loading"
			@searchInput="handleSearchInput"
			@refreshDataTableData="getDataBusiness"
		>
		</entity-data-table>
	</v-card>
</template>

<script>
import EntityDataTable from '@/components/commons/EntityDataTable';

import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
export default {
	name: 'BusinessRulesView',
	components: {
		EntityDataTable,
	},
	props: {
		parentId: {
			type: String,
		},
		sloList: {
			type: Array,
			default: () => [],
		},
	},
	data() {
		return {
			search: null,
			customFuseOptions: {
				threshold: 0,
			},
			loading: false,
			entityList: [],
		};
	},

	async mounted() {
		this.getDataBusiness();
	},
	methods: {
		handleSearchInput(searchString) {
			this.search = searchString;
		},
		async getDataBusiness() {
			const ids = this.sloList.map((el) => el.childProductOfferingId);
			if (ids.length) {
				this.loading = true;
				await RepositoryFactory.get('repoTopLevelOfferingTemplate')
					.listBusinessList(ids)
					.then(async ({ data: rules }) => {
						this.entityList = rules.map((el) => ({ ...el, slo: el.slo.map((slo) => slo.name) }));
						this.loading = false;
					});
			}
		},
	},
};
</script>

<style scoped></style>
