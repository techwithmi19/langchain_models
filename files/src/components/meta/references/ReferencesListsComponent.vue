<template>
	<v-container fluid>
		<v-row justify="space-between" align="center" class="mb-3">
			<v-col cols="1">
				<span class="text-h6"> </span>
			</v-col>
			<v-spacer />
			<v-col cols="3">
				<v-select
					v-model="filter"
					:items="types"
					label="Filter By Type"
					hide-details
					clearable
					filled
					rounded
				/>
			</v-col>
			<v-col cols="5">
				<v-text-field
					v-model="search"
					:append-icon="globalIcons.actions.magnify"
					:label="$t('app.label.SEARCH')"
					single-line
					hide-details
					clearable
					filled
					rounded
				/>
			</v-col>
		</v-row>
		<v-data-table
			:headers="headers"
			:items="computedReferences"
			:search="search"
			:items-per-page="15"
			item-key="name"
			class="data-table-font"
			sort-by="name"
		/>
	</v-container>
</template>

<script>
import { mapState } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

export default {
	name: 'ReferencesListsComponent',
	data() {
		return {
			search: null,
			dialog: true,
			references: [],
			headers: [
				{
					value: 'name',
					text: 'Name',
					align: 'left',
					display: true,
				},
				{
					value: 'type',
					text: 'Type',
					align: 'left',
					display: true,
				},
			],
			filter: null,
			types: ['Reference Repository', 'Store Reference', 'Dictionary'],
		};
	},
	computed: {
		...mapState('dictionary', {
			dictionary: 'lists',
			staticDictionary: 'staticLists',
		}),
		...mapState('catalog', {
			storeReferences: 'references',
		}),
		computedReferences() {
			if (!this.filter) {
				return this.references;
			}
			return this.references.filter((ref) => ref.type === this.filter);
		},
	},
	created() {
		this.references.push(
			...Object.keys(RepositoryFactory.getAll()).map((key) => ({
				name: key,
				type: this.types[0],
			})),
			...Object.keys(this.storeReferences).map((key) => ({
				name: key,
				type: this.types[1],
			})),
			...Object.keys(this.dictionary).map((key) => ({
				name: key,
				type: this.types[2],
			})),
			...Object.keys(this.staticDictionary).map((key) => ({
				name: key,
				type: this.types[2],
			}))
		);
		this.references.sort((value1, value2) => {
			let nameValue1 = value1.name.toLowerCase();
			let nameValue2 = value2.name.toLowerCase();
			if (nameValue1 < nameValue2) {
				return -1;
			} else if (nameValue1 > nameValue2) {
				return 1;
			}
			return 0;
		});
	},
};
</script>

<style scoped></style>
