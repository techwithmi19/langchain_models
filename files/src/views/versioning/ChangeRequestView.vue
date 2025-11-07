<template>
	<v-container v-if="changeRequest" fluid>
		<v-row>
			<v-col class="d-flex flex-row align-center justify-space-between">
				<span class="headline">{{ changeRequest.name }}</span>
				<v-spacer />
				<versioning-change-request-chips
					:change-request-id="id"
					:display-change-request="false"
					:display-baseline="true"
				/>
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>

					<v-tab-item>
						<entity-dialog
							v-model="dialog"
							:width="400"
							:title="`${$t('app.label.EDIT_ACTION')} ${$t(
								'app.dynamic.types.short.ChangeRequest'
							)}`"
							@close="close"
						>
							<entity-form
								v-if="editingEntity"
								details-fields-name="formCRStatus"
								entity-repository-name="repoChangeRequest"
								permission-type="ChangeRequest"
								action-override="edit"
								:input-entity="editingEntity"
								actions-no-disable
								@entitySaved="entitySaved"
								@actionDiscardCreateEditEntity="close"
							/>
						</entity-dialog>

						<v-expansion-panels v-model="panels" multiple max="4">
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.INFO') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content class="pa-0 ma-0">
									<!--                                    TODO: switch to common entity form-->
									<entity-id-field :entity-id="changeRequest.id" />
									<div class="d-flex flex-row align-center py-2">
										<span class="mr-2">
											{{ `${$t('app.label.STATUS')}: ${changeRequest.status}` }}
										</span>
									</div>
									{{ `${$t('app.label.TICKET_LINK')}: ` }}
									<a
										v-if="changeRequest.ticketUrl"
										:href="changeRequest.ticketUrl"
										target="_blank"
										class="hyperlink"
									>
										<v-icon small>{{ globalIcons.link.field }}</v-icon>
									</a>
									<span v-else>-</span>
									<entity-secure-button
										permission-type="ChangeRequest"
										color="primary"
										:label="$t('app.label.EDIT_ACTION')"
										action="update"
										:disabled="computedDisabledEdit"
										content-class="mr-2 mt-2"
										@click="editItem"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel v-show="changeRequestItems.length > 0">
								<v-expansion-panel-header>
									{{ $t('app.label.STATISTICS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content class="pa-0 ma-0">
									<v-switch
										v-model="hideDeletedEntitiesInStatistics"
										dense
										color="primary"
										inset
										:label="$t('app.label.HIDE_SHOW_DELETED_ENTITIES')"
										class="ml-2"
									>
									</v-switch>
									<div class="d-flex flex-row">
										<change-request-items-chart
											v-if="changeRequestItems"
											:chart-data="computedStatsArrayForChart"
											style="height: 400px; width: 400px"
											@chart-generated="chartLegendHtml = $event"
										/>
										<div class="ml-5" v-html="chartLegendHtml"></div>
									</div>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.STATISTICS_DETAILS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-data-table
										entity-headers-name="headersChangeRequestItemsStatistics"
										:entities="computedStatsArray"
										:search="statsSearch"
										disable-router-link
										item-no-delete
										item-no-edit
										:auto-inject-actions="false"
										:auto-inject-common-fields="false"
										hide-refresh-button
										hide-column-filtering
										@searchInput="statsSearch = $event"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel>
								<v-expansion-panel-header>{{ $t('app.tab.ENTITY_LIST') }}</v-expansion-panel-header>
								<v-expansion-panel-content class="pa-0 ma-0">
									<v-card class="flex-grow-1 elevation-0">
										<entity-data-table
											entity-headers-name="headersChangeRequestItems"
											:entities="computedChangeRequestItems"
											:search="search"
											disable-router-link
											item-no-delete
											item-no-edit
											:auto-inject-actions="false"
											:auto-inject-common-fields="false"
											:loading="loading"
											@refreshDataTableData="fetch"
											@searchInput="search = $event"
										>
											<!--											<template v-slot:tableHeader>-->
											<!--												<v-row>-->
											<!--													<v-col>-->
											<!--														<v-switch-->
											<!--															v-model="hideDeletedEntitiesInEntityList"-->
											<!--															dense-->
											<!--															color="primary"-->
											<!--															inset-->
											<!--															:label="$t('app.label.HIDE_SHOW_DELETED_ENTITIES')"-->
											<!--															class="ml-2"-->
											<!--														>-->
											<!--														</v-switch>-->
											<!--													</v-col>-->
											<!--												</v-row>-->
											<!--											</template>-->

											<template v-slot:custom.name="{ entity }">
												<entity-router-link
													:entity="entity"
													:title="!entity.name ? $t('app.label.NO_NAME') : null"
												>
													<template v-slot:prefix>
														<v-icon
															v-if="entity['deletedTimestamp']"
															small
															color="red"
															class="mr-1"
														>
															{{ globalIcons.actions.close }}
														</v-icon>
													</template>
												</entity-router-link>
											</template>
										</entity-data-table>
									</v-card>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityDataTable from '@/components/commons/EntityDataTable';
import EntityIdField from '@/components/commons/EntityIdField';
import EntityForm from '@/components/commons/EntityForm';
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import ChangeRequestItemsChart from '@/components/versioning/cr/ChangeRequestItemsChart';
import VersioningChangeRequestChips from '@/components/commons/VersioningChangeRequestChips';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';

const changeRequestRepository = RepositoryFactory.get('repoChangeRequest');

export default {
	name: 'ChangeRequestView',
	components: {
		EntitySecureButton,
		EntityDialog,
		ChangeRequestItemsChart,
		EntityForm,
		EntityIdField,
		EntityDataTable,
		VersioningChangeRequestChips,
		EntityViewLoader,
		EntityRouterLink,
	},
	props: {
		id: {
			type: String,
			required: true,
		},
		name: {
			type: String,
		},
	},
	data() {
		return {
			panels: [0, 1],
			dialog: false,
			editError: null,
			editingEntity: null,
			search: null,
			statsSearch: null,
			hideDeletedEntitiesInStatistics: true,
			hideDeletedEntitiesInEntityList: true,
			changeRequest: null,
			changeRequestRep: changeRequestRepository,
			changeRequestItems: [],
			branch: null,
			loading: false,
			predefinedColors: {
				ProductOffering: '#EC407A',
				ProductOfferingTemplate: '#AB47BC',
				Promotion: '#26C6DA',
				ProductOfferingCharacteristic: '#26A69A',
				ProdOfferingPriceChargeKey: '#9CCC65',
				ProdOfferingPriceChargeItem: '#FFEE58',
				BusinessPolicyRule: '#29B6F6',
				EligibilityCondition: '#5C6BC0',
			},
			chartLegendHtml: null,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getChangeRequests: 'getChangeRequests',
			getBranches: 'getBranches',
			getBranchById: 'getBranchById',
		}),

		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
		}),
		computedDisabledEdit() {
			if (!this.branch || !this.changeRequest) return false;
			if (
				this.changeRequest.status === this.enums.CHANGE_REQUEST_STATUS.REJECTED ||
				this.branch.status === this.enums.BRANCH_STATUS.ACTIVE ||
				this.branch.status === this.enums.BRANCH_STATUS.REJECTED
			) {
				return true; //this.$t('app.error.CR_IS_REJECTED_OR_CORRESPONDS_TO_ACTIVE_REJECTED');
			}
			return false;
		},
		computedChangeRequestItems() {
			return this.hideDeletedEntitiesInEntityList
				? this.changeRequestItems.filter((el) => {
						return !el['deletedTimestamp'];
				  })
				: this.changeRequestItems;
		},
		computedStatsArray() {
			let counts = this.changeRequestItems.reduce((p, c) => {
				let name = c.type;
				// if (!p.hasOwnProperty(name)) {
				if (!Object.prototype.hasOwnProperty.call(p, name)) {
					p[name] = 0;
				}
				p[name]++;
				return p;
			}, {});
			return Object.keys(counts).map((k, i) => {
				return { id: i, type: k, count: counts[k] };
			});
		},
		computedStatsArrayForChart() {
			let showChangeRequestItems = this.hideDeletedEntitiesInStatistics
				? this.changeRequestItems.filter((el) => {
						return !el['deletedTimestamp'];
				  })
				: this.changeRequestItems;
			let counts = showChangeRequestItems.reduce((p, c) => {
				let name = c.type;
				if (!Object.prototype.hasOwnProperty.call(p, name)) {
					p[name] = 0;
				}
				p[name]++;
				return p;
			}, {});

			let considerThreshold = Object.keys(counts).length > 10;
			let threshold = Object.keys(counts)
				.map((k, i) => {
					return counts[k];
				})
				.sort((a, b) => b - a)[10];

			let othersCount = 0;
			let numbers = [];
			let colors = [];
			let dynamicColorsRandom = function () {
				let r = Math.floor(Math.random() * 255);
				let g = Math.floor(Math.random() * 255);
				let b = Math.floor(Math.random() * 255);
				return 'rgb(' + r + ',' + g + ',' + b + ')';
			};
			Object.keys(counts).forEach((k, i) => {
				if (considerThreshold && counts[k] < threshold) {
					othersCount += counts[k];
					return;
				}
				if (this.predefinedColors[k]) {
					colors.push(this.predefinedColors[k]);
				} else {
					colors.push(dynamicColorsRandom());
				}
				return numbers.push(counts[k]);
			});

			let labels = [];
			Object.keys(counts).forEach((k, i) => {
				if (considerThreshold) {
					if (counts[k] >= threshold) {
						return labels.push(`${k} - ${counts[k]}`);
					}
				} else {
					return labels.push(`${k} - ${counts[k]}`);
				}
			});
			if (othersCount !== 0) {
				numbers.push(othersCount);
				labels.push(`${this.$t('app.label.OTHERS')} - ${othersCount}`);
			}

			//COLORS

			let result = {
				datasets: [
					{
						data: numbers,
						backgroundColor: colors,
					},
				],
				labels: labels,
			};
			return result;
		},
	},
	mounted() {
		this.fetchCr();
		this.fetch();
	},
	methods: {
		fetchCr() {
			this.changeRequestRep.get(this.id).then((resp) => {
				this.changeRequest = resp.data[0];
				this.fetchBranch();
			});
		},
		fetchBranch() {
			RepositoryFactory.get('repoBranch')
				.get(this.changeRequest.branchId)
				.then((response) => {
					this.branch = response.data[0];
				});
		},

		fetch() {
			this.loading = true;
			this.changeRequestRep
				.getItems(this.id)
				.then((resp) => {
					let temp = [];
					temp = resp.data['immutable'] ? resp.data['immutable'] : [];
					temp = resp.data['temporal'] ? temp.concat(resp.data['temporal']) : temp;
					temp = resp.data['other'] ? temp.concat(resp.data['other']) : temp;
					this.changeRequestItems = temp;
				})
				.catch((_) => {})
				.finally(() => {
					this.loading = false;
				});
		},

		editItem() {
			if (this.changeRequest.status === 'Rejected') {
				EventBus.$emit(
					'global-error',
					'Change Request in ' + this.changeRequest.status + ' status can not be modified.'
				);
				return;
			}

			const branchStatus = this.getBranchById(this.changeRequest.branchId).status;
			if (branchStatus === 'Active') {
				EventBus.$emit(
					'global-error',
					'Branch of this Change Request in ' + branchStatus + ' status and can not be modified.'
				);
				return;
			}
			this.editingEntity = Object.assign(
				{},
				{
					id: this.changeRequest.id,
					status: this.changeRequest.status,
					ticketUrl: this.changeRequest.ticketUrl,
				}
			);
			this.dialog = true;
		},

		close() {
			this.dialog = false;
			this.editingEntity = null;
		},

		entitySaved(entity) {
			this.changeRequest = entity;
			this.editingEntity = null;
			this.dialog = false;
			this.$store.dispatch('versioning/refreshChangeRequests');
		},
	},
};
</script>

<style scoped></style>
