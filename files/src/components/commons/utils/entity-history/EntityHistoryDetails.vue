<template>
	<div class="pa-2 bg" style="border-radius: 4px">
		<v-slide-group :show-arrows="true" class="mx-auto">
			<v-slide-item
				v-for="[idx, historyItem] of computedDetailedHistory.entries()"
				:key="historyItem.version"
			>
				<v-card max-width="300" class="mx-3 my-5 pa-2" elevation="1">
					<div class="pb-3">
						<div class="d-flex flex-row justify-space-between align-center">
							<div class="pigeon--text">{{ $t('app.label.VERSION') }}</div>
							<div>{{ historyItem.version }}</div>
						</div>
						<div class="d-flex flex-row justify-space-between align-center">
							<div class="pigeon--text">{{ $t('app.label.CREATED') }}</div>
							<entity-timestamp-field :field="historyItem['createdTimestamp']" />
						</div>
						<div class="d-flex flex-row justify-space-between align-center">
							<div class="pigeon--text">{{ $t('app.label.CREATED_BY') }}</div>
							<div>{{ historyItem['createdUser'] }}</div>
						</div>
						<div class="d-flex flex-row justify-space-between align-center">
							<div class="pigeon--text">{{ $t('app.label.ACTIVATED_AT') }}</div>
							<div>
								<promise-renderer-with-cache
									repository-name="repoChangeRequest"
									:entity-id="historyItem.changeRequestId"
								>
									<template v-slot:result="{ value }">
										<template v-if="value['activatedTimestamp']">
											<entity-timestamp-field :field="value['activatedTimestamp']" />
										</template>
									</template>
								</promise-renderer-with-cache>
							</div>
						</div>
						<div class="d-flex flex-row justify-space-between align-center">
							<div class="pigeon--text">{{ $t('app.label.SUPERSEDED_AT') }}</div>
							<div>
								<promise-renderer-with-cache
									v-if="
										computedDetailedHistory[idx + 1] &&
										computedDetailedHistory[idx + 1].changeRequestId
									"
									repository-name="repoChangeRequest"
									:entity-id="computedDetailedHistory[idx + 1].changeRequestId"
								>
									<template v-slot:result="{ value }">
										<template v-if="value['activatedTimestamp']">
											<entity-timestamp-field :field="value['activatedTimestamp']" />
										</template>
									</template>
								</promise-renderer-with-cache>
							</div>
						</div>
					</div>
					<v-divider class="pb-3" />
					<entity-flat-list-header
						v-if="idx > 0"
						:headers-name="computedViewConfigName"
						:entity="historyItem"
						single-column
						ignore-display-prop
						class="body-2"
						:highlight-fields="getDiffByIndex(idx - 1, idx)"
					/>
					<entity-flat-list-header
						v-else
						:headers-name="computedViewConfigName"
						:entity="historyItem"
						single-column
						ignore-display-prop
						class="body-2"
					/>
				</v-card>
			</v-slide-item>
		</v-slide-group>
	</div>
</template>

<script>
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { mapGetters } from 'vuex';
import EntityTimestampField from '@/components/commons/EntityTimestampField';
import EntityFlatListHeader from '@/components/commons/EntityFlatListHeader';
import { diff } from 'jsondiffpatch';
import PromiseRendererWithCache from '@/components/commons/utils/PromiseRendererWithCache';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import cloneDeep from 'lodash-es/cloneDeep';
import set from 'lodash-es/set';
import get from 'lodash-es/get';
import isArray from 'lodash-es/isArray';

export default {
	name: 'EntityHistoryDetails',
	components: {
		PromiseRendererWithCache,
		EntityFlatListHeader,
		EntityTimestampField,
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
			history: [],
			transposedHeaders: [],
			transposedData: [],
		};
	},
	computed: {
		computedDetailedHistory() {
			return this.history
				.filter((el) => true)
				.sort((a, b) => {
					return this.$moment(a['createdTimestamp']).unix() >
						this.$moment(b['createdTimestamp']).unix()
						? 1
						: -1;
				});
		},
		computedViewConfigName() {
			let confName = TypeMetaFactory.getTableConfigName(this.entity.type);
			let conf = ConfigurationFactory.get(confName, 'ui');
			if (!conf && this.entity?.systemType === 'ExtendedEntity')
				confName = TypeMetaFactory.getTableConfigName(this.entity.systemType);
			return confName;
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
						this.transposeData(response.data);
					});
			}
		},
		getDiffByIndex(historyItemIndex1, historyItemIndex2) {
			let tempDiff = diff(
				this.computedDetailedHistory[historyItemIndex1],
				this.computedDetailedHistory[historyItemIndex2]
			);
			return Object.keys(tempDiff);
		},
		transposeData(data) {
			this.transposedData = cloneDeep([]);
			let headersData = [
				{
					value: 'name',
					text: 'Field Name',
					type: 'text',
				},
			];
			for (let item of data) {
				headersData.push({
					value: `valueV${item.version}`,
					version: item.version,
					text: `Value Version ${item.version}`,
					display: true,
				});
			}

			this.transposedHeaders = headersData;

			let tempMap = {};
			for (let item of data) {
				let tableHeaders = ConfigurationFactory.get(this.computedViewConfigName, 'ui');
				if (!isArray(tableHeaders)) {
					tableHeaders = tableHeaders.headers;
				}
				for (let header of tableHeaders) {
					set(tempMap, `${header.value}.valueV${item.version}`, get(item, header.value));
				}
			}

			this.transposedData = Object.keys(tempMap).map((el) => {
				return {
					name: el,
					...tempMap[el],
				};
			});
		},
	},
};
</script>

<style scoped></style>
