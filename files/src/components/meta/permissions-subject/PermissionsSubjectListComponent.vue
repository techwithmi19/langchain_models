<template>
	<v-container fluid>
		<v-row justify="space-between" align="center">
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
			:items="computedSubjects"
			:items-per-page="15"
			:search="search"
			item-key="text"
			class="data-table-font mt-7"
			sort-by="text"
		/>
	</v-container>
</template>

<script>
import PermissionsListHelper from '@/utils/mixins/PermissionsListHelper';

export default {
	name: 'PermissionsSubjectListComponent',
	components: {},
	mixins: [PermissionsListHelper],
	data() {
		return {
			search: null,
			dialog: true,
			references: [],
			headers: [
				{
					value: 'text',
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
			types: ['additional', 'entityType', 'route'],
		};
	},
	computed: {
		computedSubjects() {
			if (!this.filter) {
				return this.getPermissionsList();
			} else {
				return this.getPermissionsList().filter((el) => {
					return el.type === this.filter;
				});
			}
		},
	},
};
</script>

<style scoped></style>
