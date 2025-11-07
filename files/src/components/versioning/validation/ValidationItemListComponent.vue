<template>
	<entity-data-table
		entity-headers-name="headersCatalogValidationStatus"
		:entities="items"
		:search="search"
		item-no-delete
		item-no-edit
		:auto-inject-actions="false"
		no-padding
		:loading="loading"
		@refreshDataTableData="refreshDataTableData"
		@searchInput="search = $event"
	>
		<template v-slot:custom.messageFormatted="{ entity }">
			<ul>
				<li v-for="message in entity.message" :key="message.code">
					{{
						message.message
							? $t('app.label.VALIDATION_ERROR_MESSAGE', {
									code: message.messageCode,
									message: message.message,
							  })
							: entity.message.error
					}}
				</li>
			</ul>
		</template>

		<template v-slot:custom.status="{ entity }">
			<v-chip small dark label :color="getValidationStatusColor(entity['status'])">
				{{ entity.status }}
			</v-chip>
		</template>
	</entity-data-table>
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import EntityDataTable from '../../commons/EntityDataTable';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

export default {
	name: 'ValidationItemListComponent',
	components: {
		EntityDataTable,
	},
	props: {
		branchId: {
			type: [String],
			required: true,
		},
		refreshTrigger: {
			type: Boolean,
		},
	},
	data() {
		return {
			search: '',
			items: [],
			dictionaryItems: [],
			loading: false,
		};
	},
	computed: {},
	watch: {
		refreshTrigger: {
			handler() {
				this.fetchItems();
			},
		},
	},
	mounted() {
		this.fetchItems();
	},
	methods: {
		fetchItems() {
			this.loading = true;

			let catalogValidationStatusItems = RepositoryFactory.get(
				'repoCatalogValidation'
			).catalogValidationStatusItems({ branchId: this.branchId });
			let catalogValidationAllItems = RepositoryFactory.get('repoCatalogValidation').getAll();

			Promise.allSettled([catalogValidationStatusItems, catalogValidationAllItems])
				.then((results) => {
					const catalogValidationStatusItems = results[0];
					const catalogValidationAllItems = results[1];

					if (
						catalogValidationStatusItems.status === 'fulfilled' &&
						catalogValidationStatusItems.value &&
						catalogValidationStatusItems.value.data &&
						catalogValidationAllItems.status === 'fulfilled' &&
						catalogValidationAllItems.value &&
						catalogValidationAllItems.value.data
					) {
						this.items = results[0].value.data.sort((value1, value2) => {
							let status1 = value1.status;
							let status2 = value2.status;
							let a = 0,
								b = 0;

							if (status1 === 'ERROR') a = 1;
							if (status1 === 'WARNING') a = 2;
							if (status1 === 'OK') a = 3;
							if (status2 === 'ERROR') b = 1;
							if (status2 === 'WARNING') b = 2;
							if (status2 === 'OK') b = 3;

							return a - b;
						});
						this.dictionaryItems = results[1].value.data;

						this.items.forEach((item) => {
							let resultItem = this.dictionaryItems.find((dictionaryItem) => {
								return dictionaryItem.name === item.validationName;
							});
							item.description = resultItem.description;
						});
					}

					results.forEach((el) => {
						if (el.status === 'rejected') EventBus.$emit('global-error', el.reason);
					});
				})
				.finally(() => {
					this.loading = false;
				});
		},
		refreshDataTableData() {
			this.fetchItems();
		},
		getValidationStatusColor(status) {
			switch (status) {
				case 'OK':
					return 'green';
				case 'IN_PROGRESS':
					return 'orange darken-1';
				case 'WARNING':
					return 'orange darken-1';
				case 'ERROR':
					return 'red';
				default:
					return 'gray';
			}
		},
	},
};
</script>

<style scoped></style>
