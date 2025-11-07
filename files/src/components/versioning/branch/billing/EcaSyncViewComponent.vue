<template>
	<div>
		<v-card class="my-4" elevation="1">
			<v-card-text>
				<slot>
					<div class="d-flex flex-row align-center justify-space-between">
						<div class="d-flex flex-row align-center">
							<entity-secure-button
								color="primary"
								:label="$t('app.label.SYNCHRONIZE')"
								:icon-tooltip-text="$t('app.tooltip.ecaSyncComponent.synchronize')"
								content-class="mr-2"
								action="create"
								:disabled="!syncAllowed || !validationSuccess"
								:disabled-message="$t('app.error.BRANCH_STATUS_IS_ALLOWED_FOR_SYNC')"
								:permission-type="enums.PERMISSIONS.BRANCH_DISTRIBUTION"
								@click="initSync"
							>
							</entity-secure-button>
							<entity-secure-button
								color="primary"
								:label="$t('app.label.DISTRIBUTE')"
								:icon-tooltip-text="$t('app.tooltip.ecaSyncComponent.distribute')"
								content-class="mr-2"
								action="create"
								:disabled="latestSyncResult !== 'success'"
								:disabled-message="$t('app.error.DISTRIBUTION_IS_ALLOWED')"
								:permission-type="enums.PERMISSIONS.BRANCH_DISTRIBUTION"
								@click="initDistribute"
							>
							</entity-secure-button>
							<entity-secure-button
								color="primary"
								:label="$t('app.label.BILLING_REQUEST')"
								:icon-tooltip-text="$t('app.tooltip.ecaSyncComponent.transform')"
								content-class="mr-2"
								action="create"
								:permission-type="enums.PERMISSIONS.BRANCH_DISTRIBUTION"
								@click="initTransform"
							>
							</entity-secure-button>
							<entity-secure-button
								color="primary"
								:label="$t('app.label.COMPARE')"
								:icon-tooltip-text="$t('app.tooltip.ecaSyncComponent.compare')"
								content-class="mr-2"
								action="create"
								:permission-type="enums.PERMISSIONS.BRANCH_DISTRIBUTION"
								@click="initCompare"
							>
							</entity-secure-button>
						</div>
					</div>
					<v-container fluid class="pa-0 mx-0 mt-6 mb-0">
						<v-row class="ma-2" align="center" justify="start">
							<v-col cols="auto" class="ma-0 py-1 px-0 blue-grey--text text--darken-1 body-2">
								{{ $t('app.label.SYNC_LAST_STATUS') }}
							</v-col>
							<v-col
								v-if="latestSyncResult !== 'none'"
								cols="auto"
								aligh="right"
								class="ma-0 py-1 px-0 body-1-5"
							>
								<status-render-chip class="mx-2" :result="latestSyncResult" />
							</v-col>
						</v-row>
						<v-row class="ma-2" align="center" justify="start">
							<v-col cols="auto" class="ma-0 py-1 px-0 blue-grey--text text--darken-1 body-2">
								{{ $t('app.label.DIST_LAST_STATUS') }}
							</v-col>
							<v-col
								v-if="latestDistResult !== 'none'"
								cols="auto"
								aligh="right"
								class="ma-0 py-1 px-0 body-1-5"
							>
								<status-render-chip class="mx-2" :result="latestDistResult" />
							</v-col>
						</v-row>
					</v-container>
				</slot>
			</v-card-text>
		</v-card>
		<v-expansion-panels v-model="panels" multiple>
			<v-expansion-panel>
				<v-expansion-panel-header>
					{{ $t('app.entity.SYNCHRONIZATION_HISTORY') }}
				</v-expansion-panel-header>
				<v-expansion-panel-content>
					<entity-data-table
						entity-headers-name="synchronizationHistory"
						:entities="sessions"
						:search="searchHistory"
						:loading="loadingSessions"
						:auto-inject-actions="false"
						no-padding
						sorted-by="startedTimestamp"
						sorted-desc
						@refreshDataTableData="fetchSessions"
						@searchInput="search = $event"
					>
						<template v-slot:search-chips-prepend>
							<tooltip-button-wrapper :message="$t('app.label.SWITCH_AUTO_REFRESH')">
								<entity-data-table-search-chip
									:icon="globalIcons.autoRefresh"
									:active="refreshToggle"
									@click="refreshToggle = !refreshToggle"
								/>
							</tooltip-button-wrapper>
						</template>

						<template v-slot:custom.result="{ entity }">
							<status-render-chip :result="resolveResult(entity)" />
						</template>
						<template v-slot:custom.billingRequest="{ entity }">
							<div class="d-flex flex-row align-center">
								<entity-secure-button
									action="manage"
									icon="mdi-cloud-download-outline"
									@click="downloadBillingRequest(entity)"
								/>
							</div>
						</template>
						<template v-slot:custom.billingResponse="{ entity }">
							<div class="d-flex flex-row align-center">
								<entity-secure-button
									action="manage"
									icon="mdi-cloud-download-outline"
									@click="downloadBillingResponse(entity)"
								/>
							</div>
						</template>
						<template v-slot:custom.logFile="{ entity }">
							<div class="d-flex flex-row align-center">
								<entity-secure-button
									action="manage"
									icon="mdi-cloud-download-outline"
									@click="downloadLogFile(entity)"
								/>
							</div>
						</template>
					</entity-data-table>
				</v-expansion-panel-content>
			</v-expansion-panel>
			<v-expansion-panel>
				<v-expansion-panel-header>
					{{ $t('app.entity.SYNCHRONIZATION_DETAILS') }}
				</v-expansion-panel-header>
				<v-expansion-panel-content>
					<billing-enrichment-list-component :branch-id="branch.id" />
				</v-expansion-panel-content>
			</v-expansion-panel>
		</v-expansion-panels>
		<eca-sync-component
			v-model="processingDialog"
			:branch-entity="branch"
			:operation-type="operationType"
			@discard="discard"
			@syncInitiated="fetchSessions"
		/>

		<entity-dialog
			v-model="transformDialog"
			:width="800"
			:title="$t('app.entity.BILLING_PROCESSING')"
			@close="discardTransformDialog"
		>
			<div>
				<div v-if="branch" class="text-h5 mb-8 primary--text">
					{{ `${$t('app.label.BRANCH')}: ${branch.name}` }}
				</div>

				<entity-reference-field-autocomplete
					v-model="selectedRequestType"
					:label="$t('app.label.REQUEST_TYPE')"
					:items="computedDropdownConfig"
					filled
					rounded
					hide-details
					hide-refresh
					dense
					clearable
					return-object
					class="mb-3"
					@input="handleInput(selectedRequestType)"
				/>

				<entity-secure-button
					color="primary"
					:label="$t('app.label.PROCESS')"
					:disabled="
						!selectedRequestType &&
						operationType !== 'Transformation' &&
						operationType !== 'Enrichments'
					"
					action="create"
					:permission-type="enums.PERMISSIONS.BRANCH_DISTRIBUTION"
					@click="ecaSync"
				/>

				<div v-if="!error" class="mt-2 mb-2">
					{{
						`${$t('app.label.SYNC_INITIATION_STATUS')}: ${initiationResult ? initiationResult : ''}`
					}}
					<v-progress-circular
						v-if="progressRequest"
						indeterminate
						color="primary"
						class="ml-2"
						size="15"
						width="1"
					/>
				</div>

				<v-alert v-if="error" color="amaranth" dark dismissible class="mt-4 body-2">
					<div v-if="error.message">
						<div>{{ error.message }}</div>
						<v-btn small icon @click="callbackErrorDetails = !callbackErrorDetails">
							<v-icon color="white">
								{{
									callbackErrorDetails ? globalIcons.label.menuDown : globalIcons.label.menuRight
								}}
							</v-icon>
						</v-btn>
						<span>{{ $t('app.label.DETAILS') }}</span>
						<v-divider></v-divider>
						<div v-if="callbackErrorDetails" class="mt-2">{{ error }}</div>
					</div>
					<div v-else>
						<div>{{ callbackError }}</div>
					</div>
				</v-alert>
			</div>
		</entity-dialog>
	</div>
</template>
<script>
import { saveAs } from 'file-saver';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

import EntityDataTable from '@/components/commons/EntityDataTable';
import EcaSyncComponent from '@/components/versioning/branch/billing/EcaSyncComponent';
import StatusRenderChip from '@/components/commons/StatusRenderChip';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import BillingEnrichmentListComponent from '@/components/versioning/BillingEnrichmentListComponent';
import { mapGetters } from 'vuex';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper';
import EntityDataTableSearchChip from '@/components/commons/EntityDataTableSearchChip';
import EntityDialog from '@/components/commons/EntityDialog';
import { BRCI_API } from '@/plugins/axios';

export default {
	name: 'EcaSyncViewComponent',
	components: {
		EntityDataTableSearchChip,
		TooltipButtonWrapper,
		EntitySecureButton,
		EntityReferenceFieldAutocomplete,
		EntityDialog,
		StatusRenderChip,
		EntityDataTable,
		EcaSyncComponent,
		BillingEnrichmentListComponent,
	},
	props: {
		branch: {
			type: Object,
			required: true,
		},
	},
	data: () => ({
		timer: '',
		panels: [0, 1, 2],
		sessions: [],
		branchStatuses: [],
		processingDialog: false,
		operationType: 'Synchronization',
		refreshToggle: false,
		loadingSessions: false,
		searchHistory: null,
		billingEnrichmentTemp: null,
		billingEnrichmentDialog: false,
		syncAllowed: false,
		validationSuccess: false,
		latestSyncResult: 'N/A',
		latestDistResult: 'N/A',
		transformDialog: false,
		selectedRequestType: null,
		initiationResult: null,
		progressRequest: false,
		error: null,
		callbackErrorDetails: false,
	}),
	computed: {
		...mapGetters('applicationState', {
			getLongAPICallTimeout: 'getLongAPICallTimeout',
		}),
		...mapGetters('applicationState', {
			getFeatureState: 'getFeatureState',
		}),
		isValidationPerformed() {
			return this.getFeatureState('isCheckBranchValidatedFlag');
		},
		computedDropdownConfig() {
			return [
				{
					name: this.$t('app.label.GET_SYNCHRONIZATION_REQUEST'),
					type: 'Transformation',
				},
				{
					name: this.$t('app.label.GET_DISTRIBUTION_REQUEST'),
					type: 'Enrichments',
				},
			];
		},
	},
	watch: {
		branch: {
			handler() {
				this.syncAllowed = false;
				this.validationSuccess = false;
				this.latestSyncResult = 'N/A';
				this.latestDistResult = 'N/A';
				this.fetchSessions();
				this.checkSyncAllowed();
				this.getValidationStatus();
			},
			deep: true,
		},
		refreshToggle: {
			handler(newValue) {
				if (newValue) this.timer = setInterval(this.fetchSessions, 5000);
				else clearInterval(this.timer);
			},
			deep: true,
			immediate: true,
		},
	},
	mounted() {
		this.syncAllowed = false;
		this.validationSuccess = false;
		this.latestSyncResult = 'N/A';
		this.latestDistResult = 'N/A';
		this.fetchSessions();
		this.checkSyncAllowed();
		this.selectedRequestType = this.computedDropdownConfig?.[0];
		this.getValidationStatus();
	},
	beforeDestroy() {
		clearInterval(this.timer);
	},
	methods: {
		fetchSessions() {
			this.loadingSessions = true;
			RepositoryFactory.get('repoEcaSyncSession')
				.getAll(this.branch.id)
				.then((resp) => {
					this.sessions = resp.data;
					this.synchronizationResult();
					this.distributionResult();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally((_) => {
					this.loadingSessions = false;
				});
		},
		synchronizationResult() {
			RepositoryFactory.get('repoEcaSyncSession')
				.getLatestSession(this.branch.id, 'Synchronization')
				.then((resp) => {
					this.latestSyncResult = this.resolveResult(resp.data);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		distributionResult() {
			RepositoryFactory.get('repoEcaSyncSession')
				.getLatestSession(this.branch.id, 'Distribution')
				.then((resp) => {
					this.latestDistResult = this.resolveResult(resp.data);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		checkSyncAllowed() {
			RepositoryFactory.get('repoBranchStatus')
				.getAll()
				.then((resp) => {
					this.branchStatuses = resp.data;
					let allowedStatuses = this.branchStatuses.filter(
						(branchStatus) => branchStatus?.['isBillingSyncAllowed']
					);
					let allowedStatusNames = [];
					for (let i = 0; i < allowedStatuses.length; i++) {
						allowedStatusNames.push(allowedStatuses[i].name);
					}
					this.syncAllowed = allowedStatusNames.includes(this.branch.status);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		getValidationStatus() {
			this.validationSuccess = this.branch.isValidated === true || !this.isValidationPerformed;
		},
		initSync() {
			this.processingDialog = true;
			this.operationType = 'Synchronization';
		},
		initDistribute() {
			this.processingDialog = true;
			this.operationType = 'Distribution';
		},
		initTransform() {
			this.transformDialog = true;
			this.operationType = 'Transformation';
		},
		initCompare() {
			this.operationType = 'Comparison';
			this.ecaSync();
		},
		ecaSync() {
			this.progressRequest = true;
			const postfix = `?branchId=${this.branch.id}&asyncMode=true`;
			let url = '';
			if (this.operationType === 'Transformation') url = `${BRCI_API}/transformCatalog`;
			else if (this.operationType === 'Enrichments') url = `${BRCI_API}/transformEnrichments`;
			else if (this.operationType === 'Comparison') url = `${BRCI_API}/compare`;
			url += postfix;

			let promiseEcaSync = this.axios.get(url, {
				timeout: this.getLongAPICallTimeout * 1000,
			});

			promiseEcaSync
				.then((_) => {
					if (this.operationType === 'Transformation' || this.operationType === 'Enrichments') {
						this.initiationResult = this.$t('app.label.SYNC_INITIATION_SUCCESS');
						setTimeout(() => {
							this.transformDialog = false;
						}, 1000);
					}
					setTimeout(() => {
						this.fetchSessions();
					}, 1000);
				})
				.catch((syncError) => {
					if (this.operationType === 'Transformation' || this.operationType === 'Enrichments') {
						this.initiationResult = syncError.message;
						this.error = syncError;
					}
					EventBus.$emit('global-error', syncError);
				})
				.finally(() => {
					if (this.progressRequest) {
						this.progressRequest = false;
					}
				});
		},
		discard() {
			this.processingDialog = false;
		},
		discardTransformDialog() {
			this.transformDialog = false;
		},
		resolveResult(entity) {
			if (!entity) {
				return 'none';
			}
			if (entity?.['failedTimestamp']) {
				return 'failed';
			} else if (entity?.['completedTimestamp']) {
				return 'success';
			}
			return 'in_progress';
		},
		downloadBillingRequest(entity) {
			RepositoryFactory.get('repoEcaSyncSession')
				.getBillingRequest(entity.id, this.branch.id)
				.then((response) => {
					let blob = new Blob([JSON.stringify(response.data, null, 2)], {
						type: 'application/json',
					});
					saveAs(blob, `Billing Request ${entity['startedTimestamp']}.json`);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		downloadBillingResponse(entity) {
			RepositoryFactory.get('repoEcaSyncSession')
				.getBillingSnapshot(entity.id, this.branch.id)
				.then((response) => {
					let blob = new Blob([JSON.stringify(response.data, null, 2)], {
						type: 'application/json',
					});
					saveAs(blob, `Billing Snapshot ${entity['startedTimestamp']}.json`);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		downloadLogFile(entity) {
			RepositoryFactory.get('repoEcaSyncSessionLogs')
				.logFormatted(entity.id)
				.then((response) => {
					let blob = new Blob([response.data], {
						type: 'text',
					});
					saveAs(blob, `Logs ${entity['startedTimestamp']}.log`);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		handleInput(item) {
			this.operationType = item.type;
			this.initiationResult = null;
			this.error = null;
		},
	},
};
</script>
