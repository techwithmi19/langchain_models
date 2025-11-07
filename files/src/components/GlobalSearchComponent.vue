<template>
	<v-container>
		<v-row class="pt-15">
			<v-col>
				<v-text-field
					v-model="search"
					:label="$t('app.label.SEARCH')"
					clearable
					hide-details
					outlined
					background-color="white"
					append-icon="mdi-magnify"
				/>

				<div class="pt-5">
					<v-progress-linear :active="loading" indeterminate color="primary" height="6" rounded />
				</div>
			</v-col>
		</v-row>

		<v-row>
			<v-col class="d-flex flex-row flex-wrap">
				<template v-for="[idx, elem] in computedSearchResultItemTypes.entries()">
					<div
						v-show="idx > 9 ? computedSearchResultItemTypesShow : true"
						:key="elem.text"
						class="body-2 pr-3 py-1"
					>
						<span
							class="count-key"
							:class="typeFilter === elem.type ? 'count-key__active' : ''"
							@click="selectType(elem.type)"
						>
							{{ elem.text }}
						</span>
						<span
							class="count-label"
							:class="typeFilter === elem.type ? 'count-label__active' : ''"
						>
							{{ elem.value }}
						</span>
					</div>
				</template>
				<div v-if="computedSearchResultItemTypes.length > 10">
					<v-btn v-if="!showAllTypes" text small color="primary" @click="showAllTypes = true">
						{{ $t('app.label.SHOW_ALL') }}
					</v-btn>
					<v-btn v-if="showAllTypes" text small color="primary" @click="showAllTypes = false">
						{{ $t('app.label.HIDE_ACTION') }}
					</v-btn>
				</div>
			</v-col>
		</v-row>

		<v-row v-if="(computedSearchResultItems && computedSearchResultItems.length > 0) || typeFilter">
			<v-col>
				<v-card elevation="1">
					<v-card-text>
						<entity-data-table
							v-if="headers"
							:entities="computedSearchResultItems"
							:entity-headers-override="headers"
							no-padding
							:auto-inject-actions="false"
							hide-refresh-button
						>
							<template v-slot:tableHeader>
								<v-switch
									v-model="hideDeletedEntities"
									dense
									color="primary"
									inset
									:label="$t('app.label.HIDE_SHOW_DELETED_ENTITIES')"
									class="ml-2"
								>
								</v-switch>
							</template>

							<template v-slot:custom.technicalData="{ entity }">
								<!--								<a @click="showTechnicalData(entity)">JSON</a>-->
								<promise-renderer-with-cache
									v-if="getEntityRepo(entity)"
									:repository-name="getEntityRepo(entity)"
									:entity-id="entity.id"
									:entity-change-request-id="entity.changeRequestId"
								>
									<template v-slot:result="{ value }">
										<a class="hyperlink" @click="showTechnicalData(value)">
											{{ $t('app.label.JSON') }}
										</a>
									</template>

									<template v-slot:error="{ error }">
										<!--										<v-tooltip bottom max-width="500">-->
										<!--											<template v-slot:activator="{ on }">-->
										<!--												<div v-on="on">-->
										<!--													<v-icon size="20" color="red" class="pr-2">-->
										<!--														{{ globalIcons.label.alert }}-->
										<!--													</v-icon>-->
										<!--													<span>{{ $t('app.label.ERROR') }}</span>-->
										<!--												</div>-->
										<!--											</template>-->
										<!--											<span>{{ error }}</span>-->
										<!--										</v-tooltip>-->
										<tooltip-with-copy :message="error">
											<template v-slot:activator>
												<v-icon size="20" color="red" class="pr-2">
													{{ globalIcons.label.alert }}
												</v-icon>
												<span>{{ $t('app.label.ERROR') }}</span>
											</template>
										</tooltip-with-copy>
									</template>
								</promise-renderer-with-cache>
							</template>
						</entity-data-table>
					</v-card-text>
				</v-card>
			</v-col>
		</v-row>

		<!--		<v-row v-else-if="loading">-->
		<!--			<v-col>-->
		<!--				<div class="d-flex flex-row align-center justify-center pt-10"></div>-->
		<!--			</v-col>-->
		<!--		</v-row>-->

		<entity-dialog
			v-if="tempTechnicalDetails"
			v-model="technicalDetailsDialog"
			title="Technical Data"
			@close="discardTechnicalData"
		>
			<div v-if="tempTechnicalDetails">
				<pre>{{ tempTechnicalDetails }}</pre>
			</div>
		</entity-dialog>
	</v-container>
</template>

<script>
import { mapGetters } from 'vuex';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import { PIM_API } from '@/plugins/axios';
import EntityDataTable from '@/components/commons/EntityDataTable';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import PromiseRendererWithCache from '@/components/commons/utils/PromiseRendererWithCache';
import { DynamicRootEntityRepository } from '@/utils/repository/catalog/common/dynamicRootEntityRepository';
import EntityDialog from '@/components/commons/EntityDialog';
import cloneDeep from 'lodash-es/cloneDeep';
import reduce from 'lodash-es/reduce';
import map from 'lodash-es/map';
import { EventBus } from '@/plugins/event-bus';
import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';
import TooltipWithCopy from '@/components/commons/utils/TooltipWithCopy';

export default {
	name: 'GlobalSearchComponent',
	components: {
		TooltipWithCopy,
		EntityDialog,
		PromiseRendererWithCache,
		EntityDataTable,
	},
	props: {
		inputSearch: {
			type: String,
		},
	},
	data() {
		return {
			search: null,
			hideDeletedEntities: true,
			searchSelect: null,
			searchResultItems: [],
			headers: null,
			filterFields: {
				id: 'text',
				name: 'text',
				displayName: 'text',
				displayName1: 'text',
				displayName2: 'text',
				description: 'text',
				description1: 'text',
				description2: 'text',
				externalId: 'text',
				legacyId: 'text',
				tags: 'array',
			},
			technicalDetailsDialog: false,
			tempTechnicalDetails: null,
			loading: false,
			showAllTypes: false,
			typeFilter: null,
		};
	},
	computed: {
		indexedSearchResultItems() {
			return this.searchResultItems
				.filter((el) => {
					return !el['deletedTimestamp'];
				})
				.map((item, index) => {
					let uniqueId = item['version'] !== undefined ? `${item.id}_${item['version']}` : item.id;
					return {
						uniqueId: uniqueId,
						...item,
					};
				});
		},
		computedSearchResultItems() {
			return (
				this.hideDeletedEntities
					? this.searchResultItems.filter((el) => {
							return !el['deletedTimestamp'];
					  })
					: this.searchResultItems
			).filter((el) => {
				if (this.typeFilter) {
					return el.type === this.typeFilter;
				} else {
					return true;
				}
			});
		},
		computedSearchResultItemTypes() {
			return map(
				reduce(
					this.searchResultItems,
					function (result, value) {
						let key = value.type;
						result[key] = (result[key] || 0) + 1;
						return result;
					},
					{}
				),
				(value, key) => {
					return {
						text: this.$t(`app.dynamic.types.short.${key}`),
						value: value,
						type: key,
					};
				}
			).sort((a, b) => (a.text > b.text ? 1 : -1));
		},
		computedSearchResultItemTypesShow() {
			return this.showAllTypes;
		},
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
			getSelectedChangeRequest: 'getSelectedChangeRequest',
		}),
		...mapGetters('applicationState', {
			getLongAPICallTimeout: 'getLongAPICallTimeout',
		}),
	},
	watch: {
		inputSearch: {
			handler(val) {
				this.search = val;
				if (val && val.length >= 3) {
					this.querySearch(val);
				} else {
					this.searchResultItems = [];
				}
			},
			immediate: true,
		},
		search(val) {
			if (val && val.length >= 3) {
				this.querySearch(val);
			} else {
				this.searchResultItems = [];
			}
		},
	},
	mounted() {
		this.init();
	},
	methods: {
		init() {
			this.headers = ConfigurationFactory.get('globalSearchHeaders', 'ui');
		},
		querySearch(val) {
			this.showAllTypes = false;
			this.typeFilter = null;
			this.loading = true;
			this.axios
				.get(`${PIM_API}/search?all=true&query=${encodeURI(val)}`, {
					timeout: this.getLongAPICallTimeout * 1000,
				})
				.then((response) => {
					this.searchResultItems = response.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally((_) => {
					this.loading = false;
				});
		},
		filter(item, queryText, itemText) {
			return Object.keys(item).some((key) => {
				let keyType = this.filterFields[key];
				if (!keyType) {
					return false;
				}
				if (keyType === 'text') {
					return item[key].toLowerCase().includes(queryText.toLowerCase());
				}
				if (keyType === 'array') {
					return item[key].some((element) =>
						element.toLowerCase().includes(queryText.toLowerCase())
					);
				}
			});
		},
		showTechnicalData(entity) {
			this.tempTechnicalDetails = cloneDeep(entity);
			this.technicalDetailsDialog = true;
		},
		discardTechnicalData() {
			this.technicalDetailsDialog = false;
			this.tempTechnicalDetails = cloneDeep(null);
		},
		getEntityRepo(entity) {
			let repoName = TypeMetaFactory.getRepoName(entity.type);

			let repo = RepositoryFactory.get(repoName);
			if (
				DynamicRootEntityRepository.prototype.isPrototypeOf(repo) ||
				DynamicNestedEntityRepository.prototype.isPrototypeOf(repo)
			) {
				return repoName;
			} else {
				return null;
			}
		},
		selectType(type) {
			if (this.typeFilter === type) {
				this.typeFilter = null;
			} else {
				this.typeFilter = type;
			}
		},
	},
};
</script>

<style scoped>
.count-key {
	/*color: black;*/
	cursor: pointer;
}
.count-key__active {
	font-weight: bold;
}
.count-label {
	border: 1px solid #626d82;
	border-radius: 5px;
	font-feature-settings: 'cv05' on, 'cv03' on, 'cv04' on, 'cv09' on, 'cv10' on;
	color: #626d82;
	padding: 2px 5px;
	margin: 0 5px;
	font-weight: 500;
}
.count-label__active {
	background-color: lightgray;
	color: black;
	border-color: lightgrey;
}
</style>
