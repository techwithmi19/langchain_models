<template>
	<div>
		<v-simple-table>
			<thead>
				<tr>
					<th v-for="header of historyHeaders" :key="header.value" class="text-left">
						{{ $t(`app.dynamic.fields.${header.text}`) }}
					</th>
				</tr>
			</thead>
			<tbody>
				<tr
					v-for="[idx, historyItem] of computedInactiveHistory.entries()"
					:key="`${historyItem['version']}__${historyItem['changeRequestId']}`"
				>
					<td v-for="header of historyHeaders" :key="header.value">
						<entity-history-record
							:history-item="historyItem"
							:history-item-navigateable="0"
							:entity="entity"
							:header="header"
						/>
					</td>
				</tr>
				<tr
					v-for="[idx, historyItem] of computedActiveHistory.entries()"
					:key="`${historyItem['version']}__${historyItem['changeRequestId']}`"
				>
					<td v-for="header of historyHeaders" :key="header.value">
						<entity-history-record
							:history-item="historyItem"
							:history-item-navigateable="idx"
							:entity="entity"
							:header="header"
						/>
					</td>
				</tr>
			</tbody>
		</v-simple-table>
		<div class="d-flex flex-row justify-space-between">
			<div></div>
			<div>
				<v-btn color="pigeon" text @click="$emit('showDetailedHistory')">
					{{ $t('app.label.DETAILED_HISTORY') }}
				</v-btn>
			</div>
		</div>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EntityRouteResolver } from '@/utils/TypeRouteList';
import EntityHistoryRecord from '@/components/commons/utils/entity-history/EntityHistoryRecord';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';

export default {
	// Todo: Localize simple table headers?
	name: 'EntityHistory',
	components: {
		EntityHistoryRecord,
	},
	props: {
		entity: {
			type: Object,
			required: true,
		},
		historyRepositoryName: {
			type: String,
		},
	},
	data() {
		return {
			detailedHistoryDialog: false,
			history: [],
			historyHeaders: [
				{
					value: 'version',
					text: 'Version',
				},
				{
					value: 'changeRequestId',
					text: 'Status',
				},
				{
					value: 'createdTimestamp',
					text: 'Created',
					type: 'dateTime',
				},
				{
					value: 'createdUser',
					text: 'Created By',
				},
				{
					value: 'updatedTimestamp',
					text: 'Updated',
					type: 'dateTime',
				},
				{
					value: 'updatedUser',
					text: 'Updated By',
				},
			],
		};
	},
	computed: {
		computedActiveHistory() {
			return this.history
				.filter((el) => {
					return this.getChangeRequestById(el.changeRequestId).branch.isActive;
				})
				.filter((el) => el.version > 0)
				.sort((a, b) => b['version'] - a['version']);
		},
		computedInactiveHistory() {
			return this.history
				.filter((el) => el.version > 0)
				.filter((el) => {
					return !this.getChangeRequestById(el.changeRequestId).branch.isActive;
				});
		},

		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
	},
	mounted() {
		this.fetchHistory();
	},
	methods: {
		fetchHistory() {
			let repoName;
			if (this.historyRepositoryName) {
				repoName = this.historyRepositoryName;
			} else if (this.entity && this.entity.type && this.entity.version) {
				repoName = TypeMetaFactory.getRepoName(this.entity.type);
			}
			if (repoName) {
				RepositoryFactory.get(repoName)
					.getWithOpts({
						id: this.entity.id,
						changeRequestId: null,
						master: false,
					})
					.then((response) => {
						this.history = response.data.sort((a, b) => b['version'] - a['version']);
					});
			}
		},
		navigate(historyItem) {},
		getHistoryRoute(historyItem) {
			return EntityRouteResolver.resolveRouteForEntity(historyItem);
		},
	},
};
</script>

<style scoped></style>
