<template>
	<v-container v-if="branch" fluid>
		<v-row>
			<v-col class="d-flex flex-row align-center">
				<span class="headline">{{ branch.name }}</span>
				<v-btn icon class="mx-2" @click="fetch">
					<v-icon :class="refreshing ? 'mdi-spin' : ''">
						{{ globalIcons.actions.refresh }}
					</v-icon>
				</v-btn>
			</v-col>
			<v-col class="d-flex flex-row justify-end align-center">
				<versioning-branch-change-request-status :branch="branch" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>
					<v-tab v-if="computedBillingModeEnabled">{{ $t('app.label.BILLING_INTEGRATION') }}</v-tab>
					<v-tab>{{ $t('app.tab.BRANCH_DISTRIBUTION_STATUS') }}</v-tab>

					<v-tab-item>
						<v-card elevation="1" class="mb-4 py-3 px-5 d-flex flex-row align-center">
							<branch-validations-status-component
								:key="statusRenderingKey"
								:entity="branch"
								show-rebased
								hide-refresh
								ignore-cache
							/>
							<v-spacer />
							<v-btn
								color="primary"
								class="mr-2"
								:disabled="computedLockOperations"
								:loading="loading"
								@click="checkIntegrity"
							>
								{{ $t('app.label.REBASE_CHECK_INTEGRITY') }}
							</v-btn>
							<v-btn
								color="primary"
								class="mr-2"
								:disabled="
									computedLockOperations ||
									isRunCatalogValidation ||
									branchValidationStatus === 'IN_PROGRESS'
								"
								:loading="validating"
								@click="runCatalogValidation"
							>
								{{ $t('app.label.RUN_CATALOG_VALIDATION') }}
							</v-btn>
							<entity-secure-button
								color="primary"
								:label="$t('app.label.REBASE')"
								:disabled="computedLockOperations || computedRebased"
								:disabled-message="computedDisabledMessage"
								:loading="rebasing"
								permission-type="Branch"
								action="update"
								@click="rebase"
							>
							</entity-secure-button>
						</v-card>

						<v-expansion-panels v-model="panels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.INFO') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										details-fields-name="formBranch"
										permission-type="Branch"
										:input-entity="branch"
										:non-flat-on-view-override="false"
										:action-override="actionOverride"
										:custom-disable-rules="computedCustomDisableRules"
										@actionEditEntity="handleEdit"
										@entitySavingDelegateDelta="entitySavingDelegate"
										@actionDiscardCreateEditEntity="actionDiscardCreateEditEntity"
									>
										<template
											v-slot:custom.status="{
												entity,
												errors,
												label,
												readonly,
												disabled,
												dense,
												outlined,
												filled,
												rounded,
												backgroundColor,
												setter,
												formField,
												fieldBlur,
											}"
										>
											<entity-reference-field-autocomplete
												v-model="entity.status"
												:items="computedStatusesList"
												item-value="name"
												item-text="displayName"
												:label="label"
												:error-messages="errors"
												:disabled="disabled"
												:readonly="readonly"
												custom-subtitle
												:dense="dense"
												:outlined="outlined"
												:filled="filled"
												:rounded="rounded"
												:background-color="backgroundColor"
												@input="setter(formField, $event)"
												@handleEntityReferenceFieldLookup="refreshBranchStatuses"
												@blur="fieldBlur"
											>
												<template v-slot:subtitle="{ item }">
													{{
														`${$t('app.label.NAME_IS', {
															name: item.name,
														})}`
													}}
													<div>{{ item.description }}</div>
												</template>
											</entity-reference-field-autocomplete>
										</template>
										<template v-slot:custom.view.status="{ entityToView }">
											<branch-status-render-component :branch="entityToView" />
										</template>
									</entity-form>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.CHANGE_REQUESTS_LABEL') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<change-request-list-component :branch-id="id" />
								</v-expansion-panel-content>
							</v-expansion-panel>

							<branch-duplicates-list-component
								:branch-id="id"
								:refresh-trigger="refreshIntegrityTrigger"
							/>

							<branch-conflicts-list-component
								:branch-id="id"
								:refresh-trigger="refreshIntegrityTrigger"
							/>

							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.CATALOG_VALIDATION_STATUS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<validation-item-list-component
										:branch-id="id"
										:refresh-trigger="refreshIntegrityTrigger"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab-item v-if="computedBillingModeEnabled">
						<eca-sync-view-component :branch="branch" />
					</v-tab-item>

					<v-tab-item>
						<v-expansion-panels v-model="panelsDistribution" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.tab.BRANCH_DISTRIBUTION_STATUS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<branch-distribution-status-list-component :branch-id="branch.id" />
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
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityForm from '@/components/commons/EntityForm';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import ChangeRequestListComponent from '@/components/versioning/ChangeRequestListComponent';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import EcaSyncViewComponent from '@/components/versioning/branch/billing/EcaSyncViewComponent';
import BranchStatusRenderComponent from '@/components/versioning/branch/BranchStatusRenderComponent';
import BranchDistributionStatusListComponent from '@/components/versioning/BranchDistributionStatusListComponent';
import BranchConflictsListComponent from '@/components/versioning/branch/BranchConflictsListComponent';
import BranchDuplicatesListComponent from '@/components/versioning/branch/BranchDuplicatesListComponent';
import startCase from 'lodash-es/startCase';
import VersioningBranchChangeRequestStatus from '@/components/commons/VersioningBranchChangeRequestStatus';
import ValidationItemListComponent from '@/components/versioning/validation/ValidationItemListComponent';
import { v4 as uuidv4 } from 'uuid';
import BranchValidationsStatusComponent from '@/components/versioning/branch/components/BranchValidationsStatusComponent';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';

export default {
	name: 'BranchView',
	components: {
		EntitySecureButton,
		BranchValidationsStatusComponent,
		ValidationItemListComponent,
		VersioningBranchChangeRequestStatus,
		BranchDuplicatesListComponent,
		BranchConflictsListComponent,
		BranchDistributionStatusListComponent,
		BranchStatusRenderComponent,
		EcaSyncViewComponent,
		EntityForm,
		EntityViewLoader,
		ChangeRequestListComponent,
		EntityReferenceFieldAutocomplete,
	},
	props: {
		id: {
			type: String,
			required: true,
		},
	},
	data: () => ({
		panels: [1],
		panelsDistribution: [0],
		branch: null,
		actionOverride: 'view',
		loading: false,
		refreshing: false,
		isRunCatalogValidation: false,
		branchValidationStatus: 'UNKNOWN',
		branchValidationStatusMessage: '',
		refreshIntegrityTrigger: true,
		timer: 0,
		statusRenderingKey: '1234',
		validating: false,
		rebasing: false,
	}),
	computed: {
		...mapGetters('versioning', {
			getChangeRequests: 'getChangeRequests',
			getSelectedChangeRequest: 'getSelectedChangeRequest',
			getBranchStatuses: 'getBranchStatuses',
			getBranchStatusTransitions: 'getBranchStatusTransitions',
			getLastMasterRevision: 'getLastMasterRevision',
		}),
		...mapGetters('config', {
			getDebugMode: 'getDebugMode',
			getAdvancedMode: 'getAdvancedMode',
		}),
		...mapGetters('applicationState', {
			getSubModule: 'getSubModule',
		}),
		computedBillingModeEnabled() {
			return this.getSubModule(this.enums.SUB_MODULES.billing);
		},
		computedChangeRequests() {
			return this.getChangeRequests.filter((cr) => cr.branchId === this.id);
		},
		computedStatusesList() {
			if (!this.branch) {
				return [];
			}
			let transitions = this.getBranchStatusTransitions;
			if (!this.getDebugMode && !this.getAdvancedMode) {
				transitions = transitions.filter((el) => !el['isInternalTransition']);
			}
			let result = [this.getBranchStatuses.find((status) => status.name === this.branch.status)];
			for (let el of this.getBranchStatusTransitions) {
				if (el.toStatus === this.branch.status) {
					result.push(this.getBranchStatuses.find((status) => status.name === el.fromStatus));
				} else if (el.fromStatus === this.branch.status) {
					result.push(this.getBranchStatuses.find((status) => status.name === el.toStatus));
				}
			}
			return result;
		},
		advancedDebugMode() {
			return this.getAdvancedMode || this.getDebugMode;
		},
		computedBranchStatus() {
			return {
				status: startCase(this?.branch?.status),
			};
		},
		computedCustomDisableRules() {
			return [
				(entity, action) => {
					if (
						action === 'view' &&
						(entity.status === this.enums.BRANCH_STATUS.ACTIVE ||
							entity.status === this.enums.BRANCH_STATUS.REJECTED) &&
						!this.advancedDebugMode
					) {
						return this.$t('app.error.BRANCH_IS_ACTIVE_REJECTED');
					}
					return null;
				},
			];
		},
		computedRebased() {
			return this.branch?.masterRevision === this.getLastMasterRevision?.revision;
		},
		computedLockOperations() {
			return ['Active', 'Rejected'].includes(this?.branch?.status);
		},
		computedDisabledMessage() {
			if (this.computedRebased) return this.$t('app.error.ALREADY_REBASED');
			if (this.computedLockOperations) return this.$t('app.error.BRANCH_IS_ACTIVE_REJECTED');
			return this.$t('app.error.UNKNOWN');
		},
	},
	watch: {
		branchValidationStatus: {
			handler(newValue) {
				this.handleValidationStatusTimer(newValue);
			},
		},
	},
	beforeDestroy() {
		clearInterval(this.timer);
	},
	deactivated() {
		clearInterval(this.timer);
	},
	mounted() {
		this.fetch();
	},
	activated() {
		this.$store.dispatch('catalog/setContextEntity', {
			id: this.id,
			value: this.branch,
		});
	},
	methods: {
		fetch() {
			this.refreshing = true;
			RepositoryFactory.get('repoBranch')
				.get(this.id)
				.then((resp) => {
					this.branch = resp.data[0];
					this.statusRenderingKey = uuidv4();
					this.checkIntegrity();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		entitySavingDelegate(value) {
			let entity = value.entity;
			let patch = value.patch;
			patch.id = this.id;
			this.$store
				.dispatch('versioning/updateBranch', patch)
				.then((_) => {
					this.fetch();
					if (
						entity &&
						(entity.status === this.enums.BRANCH_STATUS.ACTIVE ||
							entity.status === this.enums.BRANCH_STATUS.REJECTED) &&
						this.getSelectedChangeRequest &&
						this.getSelectedChangeRequest.branchId === entity.id
					) {
						this.$store.dispatch('versioning/deselectChangeRequest').then((_) => {
							this.actionDiscardCreateEditEntity();
						});
					}
					this.$store.dispatch('versioning/refreshVersioning').then((_) => {
						this.actionDiscardCreateEditEntity();
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		handleEdit() {
			this.actionOverride = 'edit';
		},
		actionDiscardCreateEditEntity() {
			this.actionOverride = 'view';
		},
		refreshBranchStatuses() {
			this.$store.dispatch('versioning/refreshBranchStatuses');
		},
		runCatalogValidation() {
			this.isRunCatalogValidation = true;
			RepositoryFactory.get('repoCatalogValidation')
				.runCatalogValidation({ branchId: this.id })
				.then((_) => {
					this.branchValidationStatus = 'IN_PROGRESS';
					this.handleValidationStatusTimer(this.branchValidationStatus);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.isRunCatalogValidation = false;
				});
		},
		checkValidationStatus() {
			let catalogValidationStatusPromise = RepositoryFactory.get(
				'repoCatalogValidation'
			).catalogValidationStatus({ branchId: this.id });
			catalogValidationStatusPromise.then((resp) => {
				this.branchValidationStatus = resp.data.status ?? this.$t('app.label.STATUS_NOT_VALIDATED');
				this.branchValidationStatusMessage = resp.data.message;
				this.statusRenderingKey = uuidv4();
			});
		},
		handleValidationStatusTimer(newValue) {
			if (
				['ERROR', 'WARNING', 'OK', this.$t('app.label.STATUS_NOT_VALIDATED')].includes(newValue)
			) {
				clearInterval(this.timer);
				this.refreshIntegrityTrigger = !this.refreshIntegrityTrigger;
				this.validating = false;
			} else {
				clearInterval(this.timer);
				this.timer = setInterval(this.checkValidationStatus, 5000);
				this.validating = true;
			}
		},
		checkIntegrity() {
			this.loading = true;

			RepositoryFactory.get('repoCatalogValidation')
				.catalogValidationStatus({ branchId: this.id })
				.then((response) => {
					this.branchValidationStatus =
						response.data.status ?? this.$t('app.label.STATUS_NOT_VALIDATED');
					this.branchValidationStatusMessage = response.data.message;
					this.handleValidationStatusTimer(this.branchValidationStatus);

					this.statusRenderingKey = uuidv4();
				})
				.catch((error) => {
					this.branchValidationStatus = 'ERROR';
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.loading = false;
					this.refreshing = false;
					this.refreshIntegrityTrigger = !this.refreshIntegrityTrigger;
				});
		},
		rebase() {
			this.rebasing = true;
			RepositoryFactory.get('repoRebase')
				.rebase({ branchId: this.id })
				.then((response) => {
					this.fetch();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
					this.checkIntegrity();
				})
				.finally(() => {
					this.rebasing = false;
				});
		},
	},
};
</script>

<style scoped></style>
