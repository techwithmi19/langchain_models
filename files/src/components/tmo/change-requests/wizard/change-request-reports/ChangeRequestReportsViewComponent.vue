<template>
	<div class="tmo-reports-list">
		<tmo-progress-linear :loading="stepLoading"></tmo-progress-linear>

		<entity-secure-button
			v-if="!isDisableActions"
			:permission-key="REPORTS_MODIFY"
			:label="$t('app.label.DISCARD_CHANGES')"
			:tab-restriction="tabRestriction"
			color="white"
			content-class="ml-4"
			icon-embedded="mdi-refresh"
			@click="entityDiscardDialog = true"
		></entity-secure-button>

		<template v-if="standardReports && standardReports.length > 0">
			<v-card-title class="tmo-reports-list tmo-typography-15px-medium">
				{{ $t('app.label.tmo.STANDARD_REPORTS') }}
			</v-card-title>
			<v-list class="tmo-reports-list__list" flat>
				<v-list-item-group v-model="selectedReports" multiple>
					<change-request-report-list-component
						:reports="standardReports"
						:selected-reports="selectedReports"
						:isDecommissionPartner="isDisableActions"
					/>
				</v-list-item-group>
			</v-list>
			<v-divider class="tmo-reports-list__divider" />
		</template>

		<template v-if="connectivityReports && connectivityReports.length > 0">
			<v-card-title class="tmo-reports-list tmo-typography-15px-medium">
				{{ $t('app.label.tmo.CONNECTIVITY_MANAGEMENT_REPORTS') }}
			</v-card-title>
			<v-list class="tmo-reports-list__list" flat>
				<v-list-item-group v-model="selectedReports" multiple>
					<change-request-report-list-component
						:reports="connectivityReports"
						:selected-reports="selectedReports"
						:isDecommissionPartner="isDisableActions"
					/>
				</v-list-item-group>
			</v-list>
			<v-divider class="tmo-reports-list__divider" />
		</template>

		<template v-if="ipReports && ipReports.length > 0">
			<v-card-title class="tmo-reports-list tmo-typography-15px-medium">
				{{ $t('app.label.tmo.IP_MANAGEMENT_REPORTS') }}
			</v-card-title>
			<v-list class="tmo-reports-list__list" flat>
				<v-list-item-group v-model="selectedReports" multiple>
					<change-request-report-list-component
						:reports="ipReports"
						:selected-reports="selectedReports"
						:isDecommissionPartner="isDisableActions"
					/>
				</v-list-item-group>
			</v-list>
			<v-divider class="tmo-reports-list__divider" />
		</template>

		<template v-if="rbCannedReports && rbCannedReports.length > 0">
			<v-card-title class="tmo-reports-list tmo-typography-15px-medium">
				{{ $t('app.label.tmo.RB_CANNED_REPORTS') }}
			</v-card-title>
			<v-list class="tmo-reports-list__list" flat>
				<v-list-item-group v-model="selectedReports" multiple>
					<change-request-report-list-component
						:reports="rbCannedReports"
						:selected-reports="selectedReports"
						:isDecommissionPartner="isDisableActions"
					/>
				</v-list-item-group>
			</v-list>
			<v-divider class="tmo-reports-list__divider" />
		</template>

		<template v-if="cannedReports && cannedReports.length > 0">
			<v-card-title class="tmo-reports-list tmo-typography-15px-medium">
				{{ $t('app.label.tmo.CANNED_REPORTS') }}
			</v-card-title>
			<v-list class="tmo-reports-list__list" flat>
				<v-list-item-group v-model="selectedReports" multiple>
					<change-request-report-list-component
						:reports="cannedReports"
						:selected-reports="selectedReports"
						:isDecommissionPartner="isDisableActions"
						:disable-reports="true"
					/>
				</v-list-item-group>
			</v-list>
		</template>
		<tmo-entity-simple-dialog
			:title="$t('app.label.DISCARD_CHANGES')"
			:message="$t('app.notification.DISCARD_CHANGES_MESSAGE')"
			:button-name="$t('app.label.DISCARD')"
			:show-dialog="entityDiscardDialog"
			button-type="error"
			@onOk="discardChanges"
			@onCancel="handleDisapproveDiscard"
		/>
	</div>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { generateUniqueIdArray } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { isEmpty, isEqual, cloneDeep } from 'lodash-es';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import TmoEntitySimpleDialog from '@/components/commons/tmo/TmoEntitySimpleDialog';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { IOT_DASHBOARD_OPTIONS } from '@/utils/mixins/enums/tmo/iot-dashboard-options';
import { TLO_OFFERING_NBIOT_TEMPLATE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { NBIOT_REPORTS } from '@/utils/mixins/enums/tmo/nbiot';
import TmoProgressLinear from '@/components/commons/tmo/TmoProgressLinear.vue';

export default {
	name: 'ChangeRequestReportsViewComponent',
	components: {
		TmoProgressLinear,
		ChangeRequestReportListComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-reports/ChangeRequestReportListComponent'
			),
		EntitySecureButton,
		TmoEntitySimpleDialog,
	},
	props: {
		step: {
			type: Number,
		},
		partner: {
			type: Object,
		},
	},
	data() {
		return {
			unchangedReports: null,
			categoryID: null,
			entityDiscardDialog: false,
			allReports: [],
			selectedReports: [],
			standardReports: [],
			connectivityReports: [],
			ipReports: [],
			cannedReports: [],
			rbCannedReports: [],
			NB_DATA_USAGE_REPORT_NAME: 'CDR Summary Report',
			CANNED_REPORTS_NAMES: ['Canned', 'RB Canned Reports'],
			CANNED_REPORTS: 'Canned Reports',
			RB_CANNED_REPORTS: 'RB Canned Reports',
			CONNECTIVITY_MANAGEMENT_REPORTS: 'Connectivity Management Reports',
			IP_MANAGEMENT_REPORTS: 'IP Management Reports',
			REPORTS_MODIFY: PERMISSION_KEYS_ENUM.REPORTS_MODIFY,
			originalReports: [],
			SELECTED: '7777001',
			NOT_SELECTED: '7777002',
			reportsLoading: false,
			tabRestriction: TAB_RESTRICTION_KEYS.REPORTS,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeRequest',
			'getChangeSetPayloadByAction',
			'getActionsByName',
			'getChangeSetPayloadsByAction',
			'getSaveDraft',
			'getCurrentStep',
			'getUnselectedReports',
			'getCurrentPartner',
			'getChangeRequestLoading',
			'isDecommissionPartner',
			'isImsiRealTime',
		]),
		isDisableActions() {
			return this.isImsiRealTime || this.isDecommissionPartner;
		},
		isWaasPartner() {
			return (
				this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.waasPartner ||
				this.getCurrentPartner?.waasPartner
			);
		},
		partnerCategoryId() {
			const partnerInfo = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};
			return this.partner ? this.partner.partnerCategory?.id : partnerInfo?.partnerCategory?.id;
		},
		stepLoading() {
			const loading = this.getChangeRequestLoading || this.reportsLoading;

			return this.getCurrentStep === 7 && loading;
		},
		iotDashboardSelectedOptions() {
			const partnerInfo = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};

			if (!isEmpty(partnerInfo?.iotDashBoardReportAllowed)) {
				return partnerInfo.iotDashBoardReportAllowed;
			}

			return this.partner?.iotDashBoardReportAllowed ?? [];
		},
		isModifyMode() {
			return !isEmpty(this.partner?.id);
		},
		hasIPSloSelected() {
			const selectedIPSLOs = this.getActionsByName(WIZARD_ACTIONS.UPSERT_SLO) ?? [];

			return (
				selectedIPSLOs.filter(({ offeringId }) =>
					['WHSTIPV4', 'WHSTIPV6', 'WHPRIPV4', 'WHPRIPV6'].includes(offeringId)
				).length > 0
			);
		},
		hasNbiotTlo() {
			const currentTlos = this.getActionsByName(WIZARD_ACTIONS.UPSERT_TLO) ?? [];

			return (
				currentTlos.filter(({ templateId }) =>
					[TLO_OFFERING_NBIOT_TEMPLATE.MONTHLY, TLO_OFFERING_NBIOT_TEMPLATE.ANNUAL].includes(
						templateId
					)
				).length > 0
			);
		},
		hasSimBankTlo() {
			const currentTlos = this.getActionsByName(WIZARD_ACTIONS.UPSERT_TLO) ?? [];

			return (
				currentTlos.filter(
					(tlo) =>
						tlo?.name?.toLowerCase()?.includes('simbank') ||
						tlo?.name?.toLowerCase()?.includes('sim bank')
				).length > 0
			);
		},
		isITAPartner() {
			const partnerInfo = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};
			return partnerInfo?.itaPartner || this.getCurrentPartner?.itaPartner;
		},
	},
	watch: {
		step(nextStep, prevStep) {
			if (nextStep === 7) {
				this.fetch();
			}
			if (prevStep === 7) {
				this.prepareAndPostChangeRequest();
			}
		},
		partnerCategoryId: {
			handler() {
				this.fetch();
			},
		},
		getSaveDraft(isSaveDraftAction) {
			if (isSaveDraftAction && this.getCurrentStep === 7) {
				this.prepareAndPostChangeRequest();
			}
		},
		hasNbiotTlo(hasNbiotTlo) {
			if (this.isModifyMode) {
				return;
			}

			if (!hasNbiotTlo) {
				const unselectedNbiotReport = this.getUnselectedReports()?.filter?.((unselectedReport) =>
					NBIOT_REPORTS.ALL.includes(unselectedReport.id)
				);
				const changeSetPayloadsReports = this.getChangeSetPayloadByAction(
					WIZARD_ACTIONS.UPSERT_REPORT
				);
				const upsertNbiotReports = this.allReports?.filter((report) => {
					const upsertReport = changeSetPayloadsReports?.find?.(
						(crReport) => crReport.templateId === report.id
					);

					return upsertReport && NBIOT_REPORTS.ALL.includes(report.id);
				});

				if (upsertNbiotReports?.length) {
					const restUpsertReports = changeSetPayloadsReports?.filter(
						(crReport) => !upsertNbiotReports?.find?.((report) => crReport.templateId === report.id)
					);

					this.$store.dispatch('changeRequest/updateChangeSetReportAction', {
						action: WIZARD_ACTIONS.UPSERT_REPORT,
						payload: restUpsertReports,
					});
				}

				if (unselectedNbiotReport?.length) {
					const restDisabledReports = this.getUnselectedReports().filter(
						(report) => !unselectedNbiotReport.find((el) => el.id === report.id)
					);

					this.$store.dispatch('changeRequest/updateChangeSetReportActionUnselectedReports', {
						action: WIZARD_ACTIONS.UPSERT_REPORT,
						payload: restDisabledReports,
					});
				}
			}

			if (!this.allReports.length) {
				return;
			}

			this.cannedReports = [];
			this.connectivityReports = [];
			this.ipReports = [];
			this.standardReports = [];
			this.rbCannedReports = [];

			this.allReports.forEach((type) => {
				if (NBIOT_REPORTS.ALL.includes(type.id) && !hasNbiotTlo) {
					return;
				} else if (type.reportType === this.CANNED_REPORTS) {
					this.cannedReports.push(type);
				} else if (type.reportType === this.RB_CANNED_REPORTS) {
					this.rbCannedReports.push(type);
				} else if (type.reportType === this.CONNECTIVITY_MANAGEMENT_REPORTS) {
					this.connectivityReports.push(type);
				} else if (type.reportType === this.IP_MANAGEMENT_REPORTS && this.hasIPSloSelected) {
					this.ipReports.push(type);
				} else if (type.reportType !== this.IP_MANAGEMENT_REPORTS) {
					this.standardReports.push(type);
				}
			});

			this.selectedReports = this.filterSelectedChangeRequest(this.allReports);
		},
		hasIPSloSelected(hasIPSloSelected) {
			// comment in TMONEXTG-139159: in onboarding mode we need delete Ip reports, if ip slo is turned off
			// and add Ip reports and marked them as default selected, if we add ip slo
			if (this.isModifyMode) {
				return;
			}

			const unselectedIpReport = this.getUnselectedReports()?.filter?.(
				(unselectedReport) => unselectedReport.reportType === this.IP_MANAGEMENT_REPORTS
			);
			const changeSetPayloadsReports = this.getChangeSetPayloadByAction(
				WIZARD_ACTIONS.UPSERT_REPORT
			);
			const upsertIpReports = this.allReports?.filter((report) => {
				const upsertReport = changeSetPayloadsReports?.find?.(
					(crReport) => crReport.templateId === report.id
				);

				return upsertReport && report.reportType === this.IP_MANAGEMENT_REPORTS;
			});

			if (upsertIpReports?.length) {
				const restUpsertReports = changeSetPayloadsReports?.filter(
					(crReport) => !upsertIpReports?.find?.((report) => crReport.templateId === report.id)
				);

				this.$store.dispatch('changeRequest/updateChangeSetReportAction', {
					action: WIZARD_ACTIONS.UPSERT_REPORT,
					payload: restUpsertReports,
				});
			}

			if (unselectedIpReport?.length) {
				const restDisabledReports = this.getUnselectedReports().filter(
					(report) => !unselectedIpReport.find((el) => el.id === report.id)
				);

				this.$store.dispatch('changeRequest/updateChangeSetReportActionUnselectedReports', {
					action: WIZARD_ACTIONS.UPSERT_REPORT,
					payload: restDisabledReports,
				});
			}

			if (hasIPSloSelected) {
				this.ipReports = this.allReports?.filter(
					(type) => type.reportType === this.IP_MANAGEMENT_REPORTS
				);

				this.selectedReports = this.filterSelectedChangeRequest(this.allReports);
			} else {
				this.ipReports = [];

				const withoutIpReports = this.allReports?.filter(
					(type) => type.reportType !== this.IP_MANAGEMENT_REPORTS
				);

				this.selectedReports = this.filterSelectedChangeRequest(withoutIpReports);
			}
		},
		hasSimBankTlo() {
			this.sortReportsListByTypes();
		},
	},
	mounted() {
		this.unchangedReports = cloneDeep(this.getChangeRequest?.changeSet);
	},
	methods: {
		cleanChangeSets() {
			this.$store.dispatch('changeRequest/deleteChangeSetByAction', WIZARD_ACTIONS.UPSERT_REPORT);
			this.$store.dispatch('changeRequest/deleteChangeSetByAction', WIZARD_ACTIONS.DELETE_REPORT);
		},
		discardChanges() {
			this.cleanChangeSets();
			this.sortReportsListByTypes();
			this.handlePostChangeRequest();
			this.handleDisapproveDiscard();
		},
		handleDisapproveDiscard() {
			this.entityDiscardDialog = false;
		},
		dispatchUpsertReports(isPostChangeRequest) {
			const newlyEnabledReports = this.getNewlyEnabledReports();
			const changeSetPayloadReports = this.getChangeSetPayloadByAction(
				WIZARD_ACTIONS.UPSERT_REPORT
			);

			if (isEmpty(newlyEnabledReports) && isEmpty(this.getDisabledReports())) {
				this.$store.dispatch('changeRequest/deleteChangeSetByAction', WIZARD_ACTIONS.UPSERT_REPORT);
				return;
			}

			generateUniqueIdArray(newlyEnabledReports.length).then((uniqueIds) => {
				if (isEmpty(changeSetPayloadReports) && isEmpty(this.getUnselectedReports())) {
					this.$store
						.dispatch('changeRequest/addToChangeSet', {
							action: WIZARD_ACTIONS.UPSERT_REPORT,
							payload:
								newlyEnabledReports.map((el, index) => ({
									id: uniqueIds[index],
									templateId: el.id,
									name: el.name,
								})) ?? [],
						})
						.then(() => isPostChangeRequest && this.handlePostChangeRequest());
				} else {
					const reports =
						newlyEnabledReports.map((el, index) => {
							const changeSetReport = changeSetPayloadReports.length
								? changeSetPayloadReports?.find((crReport) => crReport.templateId === el.id)
								: null;
							if (changeSetReport) {
								return changeSetReport;
							} else {
								return { id: uniqueIds[index], templateId: el.id, name: el.name };
							}
						}) ?? [];
					this.$store
						.dispatch('changeRequest/updateChangeSetReportAction', {
							action: WIZARD_ACTIONS.UPSERT_REPORT,
							payload: reports,
						})
						.then(() => isPostChangeRequest && this.handlePostChangeRequest());
				}
				this.dispatchUpdateUnselectedReport(isPostChangeRequest);
			});
		},
		dispatchUpdateUnselectedReport(isPostChangeRequest) {
			if (this.isModifyMode) {
				return;
			}

			this.$store
				.dispatch('changeRequest/updateChangeSetReportActionUnselectedReports', {
					action: WIZARD_ACTIONS.UPSERT_REPORT,
					payload: this.getDisabledReports(),
				})
				.then(() => isPostChangeRequest && this.handlePostChangeRequest());
		},
		dispatchDeletedReports(isPostChangeRequest) {
			const deletedReports = this.allReports.filter((report) => {
				return (
					!this.selectedReports.find((selected) => selected.id === report.id) &&
					this.originalReports.find((original) => original.id === report.id)
				);
			});

			if (!deletedReports.length) {
				this.$store.dispatch('changeRequest/deleteChangeSetByAction', WIZARD_ACTIONS.DELETE_REPORT);
				return;
			}

			const changeSetPayloadDeletedReports = this.getChangeSetPayloadByAction(
				WIZARD_ACTIONS.DELETE_REPORT
			);

			generateUniqueIdArray(deletedReports.length).then((uniqueIds) => {
				if (isEmpty(changeSetPayloadDeletedReports)) {
					this.$store
						.dispatch('changeRequest/addToChangeSet', {
							action: WIZARD_ACTIONS.DELETE_REPORT,
							payload: deletedReports.map((el, index) => ({
								id: uniqueIds[index],
								templateId: el.id,
								name: el.name,
							})),
						})
						.then(() => isPostChangeRequest && this.handlePostChangeRequest());
				} else {
					const deletedReportsPayload = deletedReports.map((el, index) => {
						const changeSetDeletedReport = changeSetPayloadDeletedReports.find(
							(crReport) => crReport.templateId === el.id
						);
						if (changeSetDeletedReport) {
							return changeSetDeletedReport;
						} else {
							return { id: uniqueIds[index], templateId: el.id, name: el.name };
						}
					});
					this.$store
						.dispatch('changeRequest/updateChangeSetReportAction', {
							action: WIZARD_ACTIONS.DELETE_REPORT,
							payload: deletedReportsPayload,
						})
						.then(() => isPostChangeRequest && this.handlePostChangeRequest());
				}
			});
		},
		prepareAndPostChangeRequest(isPostChangeRequest = true) {
			this.dispatchUpsertReports(isPostChangeRequest);

			// in new mode we shouldn`t send DELETED_REPORTS to BE
			// if we have this.partner?.id => it is Modify mode => we should send DELETED_REPORTS to BE
			if (this.isModifyMode) {
				this.dispatchDeletedReports(isPostChangeRequest);
			}
		},
		handlePostChangeRequest() {
			if (!isEqual(this.unchangedReports, this.getChangeRequest.changeSet)) {
				this.$store.dispatch('changeRequest/postChangeRequest', {
					id: this.getChangeRequest.id,
					entity: this.getChangeRequest,
				});
			}
			this.unchangedReports = cloneDeep(this.getChangeRequest?.changeSet);
		},
		filterSelectedChangeRequest(responseList) {
			const changeSetPayloadsReports = this.getChangeSetPayloadByAction(
				WIZARD_ACTIONS.UPSERT_REPORT
			);

			const changeSetPayloadsDeletedReports = this.getChangeSetPayloadByAction(
				WIZARD_ACTIONS.DELETE_REPORT
			);
			return responseList
				.map((report) => {
					const disabledReport = this.getUnselectedReports()?.find?.(
						(el) => el.id === report.id || report.id === el.templateId
					);

					const deletedReport = changeSetPayloadsDeletedReports?.find?.(
						(deletedReport) => deletedReport.templateId === report.id
					);

					if (deletedReport || disabledReport) {
						return false;
					}

					const upsertReport = changeSetPayloadsReports?.find?.(
						(crReport) => crReport.templateId === report.id
					);

					if (upsertReport) {
						return report;
					}

					if (this.isModifyMode) {
						return this.SELECTED === report?.selectedId ? report : false;
					}

					// for P_MANAGEMENT_REPORTS in onboarding case need to ignore selectedByDefault value
					if (report.reportType === this.IP_MANAGEMENT_REPORTS) {
						return this.hasIPSloSelected ? report : false;
					}
					if (report.name === this.NB_DATA_USAGE_REPORT_NAME) {
						return this.isWaasPartner ? false : report;
					}

					// filter for NBIOT reports
					if (NBIOT_REPORTS.ALL.includes(report.id)) {
						return this.hasNbiotTlo ? report : false;
					}

					if (
						isEmpty(changeSetPayloadsReports) &&
						isEmpty(changeSetPayloadsDeletedReports) &&
						report.reportType === this.CONNECTIVITY_MANAGEMENT_REPORTS &&
						(this.iotDashboardSelectedOptions.includes(IOT_DASHBOARD_OPTIONS.ALL) ||
							(this.iotDashboardSelectedOptions.includes(IOT_DASHBOARD_OPTIONS.DATA) &&
								report.name.includes('Data')) ||
							(this.iotDashboardSelectedOptions.includes(IOT_DASHBOARD_OPTIONS.MMS) &&
								report.name.includes('Data')) ||
							(this.iotDashboardSelectedOptions.includes(IOT_DASHBOARD_OPTIONS.SMS) &&
								report.name.includes('SMS')) ||
							(this.iotDashboardSelectedOptions.includes(IOT_DASHBOARD_OPTIONS.VOICE) &&
								report.name.includes('Voice')))
					) {
						return report;
					}

					return report.selectedByDefault ? report : false;
				})
				.filter((report) => report);
		},
		fetch() {
			if (isEmpty(this.partnerCategoryId)) {
				this.cleanChangeSets();
				this.cannedReports = [];
				this.connectivityReports = [];
				this.ipReports = [];
				this.standardReports = [];
				this.rbCannedReports = [];
				EventBus.$emit(
					'global-error',
					'Could not fetch partner report records : partner category not selected'
				);
				return;
			}

			if (this.categoryID !== this.partnerCategoryId) {
				this.sortReportsListByTypes();
			}
		},
		sortReportsListByTypes() {
			this.reportsLoading = true;

			RepositoryFactory.get('repoChangeRequestReportList')
				.listByCategoryId({
					categoryId: this.partnerCategoryId,
					id: this.partner?.id,
					ITAPartner: this.isITAPartner,
				})
				.then(({ data }) => {
					this.initializeReports();
					const filteredReports = this.filterReports(data);
					this.setOriginalReports([...filteredReports]);
					this.allReports = [...filteredReports];
					this.selectedReports = this.filterSelectedChangeRequest(this.allReports);
					this.allReports.forEach((type) => {
						if (NBIOT_REPORTS.ALL.includes(type.id) && !this.hasNbiotTlo) {
							return;
						} else if (type.reportType === this.CANNED_REPORTS) {
							this.cannedReports.push(type);
						} else if (type.reportType === this.RB_CANNED_REPORTS) {
							this.rbCannedReports.push(type);
						} else if (type.reportType === this.CONNECTIVITY_MANAGEMENT_REPORTS) {
							this.connectivityReports.push(type);
						} else if (type.reportType === this.IP_MANAGEMENT_REPORTS && this.hasIPSloSelected) {
							this.ipReports.push(type);
						} else if (type.reportType !== this.IP_MANAGEMENT_REPORTS) {
							this.standardReports.push(type);
						}
					});
					this.categoryID = this.partnerCategoryId;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.reportsLoading = false;
				});
		},
		getNewlyEnabledReports() {
			if (!this.originalReports.length) {
				return this.selectedReports;
			}
			return this.selectedReports.filter((selected) => {
				return !this.originalReports.find((original) => original.id === selected.id);
			});
		},
		getDisabledReports() {
			if (this.isModifyMode) {
				return [];
			}
			return this.allReports.filter((report) => {
				// if we delete IpSlo, we shouldn`t mark IpReports as unselected,
				// we should delete it from payload
				if (!this.hasIPSloSelected && report.reportType === this.IP_MANAGEMENT_REPORTS) {
					return false;
				} else if (!this.hasNbiotTlo && NBIOT_REPORTS.ALL.includes(report.id)) {
					return false;
				} else {
					return !this.selectedReports.find((el) => el.id === report.id);
				}
			});
		},
		initializeReports() {
			if (this.categoryID !== null && this.allReports.length) {
				this.cleanChangeSets();
				this.cannedReports = [];
				this.rbCannedReports = [];
				this.connectivityReports = [];
				this.ipReports = [];
				this.standardReports = [];
			}
		},
		setOriginalReports(reports) {
			if (!this.isModifyMode) {
				return;
			}
			this.originalReports = reports.filter((item) => this.SELECTED === item?.selectedId);
		},
		filterReports(reportsData) {
			return reportsData.filter((report) => {
				// filter SimBank report if SimBank TLO is not present
				if (
					report.name.toLowerCase().includes('simbank') ||
					report.name.toLowerCase().includes('sim bank')
				) {
					return this.hasSimBankTlo ? report : false;
				}
				return report;
			});
		},
	},
};
</script>

<style scoped lang="scss">
.tmo-reports-list {
	&__title {
		padding: 0 0 14px 0;
	}

	&__list {
		padding: 0;
	}
	&__divider {
		padding: 18px 0 0 0;
	}
}
</style>
