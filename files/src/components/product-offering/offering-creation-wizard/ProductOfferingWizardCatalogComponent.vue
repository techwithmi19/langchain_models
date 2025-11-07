<template>
	<entity-data-table
		entity-headers-name="headersProductCatalogOfferingWizard"
		:entities="productCatalogs"
		:selected-items="inputSelectedCatalogs"
		show-select
		:auto-inject-actions="false"
		:search="search"
		@entityDataTableRowSelected="updateSelected"
		@searchInput="search = $event"
	/>
</template>

<script>
import { mapState } from 'vuex';
import StoreReferenceList from '../../../utils/mixins/StoreReferenceList';
import EntityDataTable from '../../commons/EntityDataTable';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'ProductOfferingWizardCatalogComponent',
	components: { EntityDataTable },
	mixins: [StoreReferenceList],
	props: {
		inputSelectedCatalogs: {
			type: Array,
			default: null,
		},
	},
	data() {
		return {
			selected: [],
			search: null,
			loading: false,
			productCatalogs: [],
		};
	},
	computed: {
		...mapState('versioning', ['selectedChangeRequest']),
	},
	watch: {
		selected: {
			handler(value) {
				this.$emit('input', value);
			},
			deep: true,
		},
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			this.loading = true;
			RepositoryFactory.get(TypeMetaFactory.getRepoName('ProductCatalog'))
				.list({
					fetchMode: 'mergedChangeRequest',
					changeRequestId: this.selectedChangeRequest?.id,
				})
				.then((response) => {
					this.productCatalogs = response.data?.filter((el) => !el['isForBundleOnly']) ?? [];
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.loading = false;
				});
		},
		updateSelected(value) {
			this.selected = value.map((elem) => {
				return elem.id;
			});
		},
	},
};
</script>
