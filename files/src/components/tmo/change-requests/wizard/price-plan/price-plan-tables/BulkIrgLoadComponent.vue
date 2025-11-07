<template>
	<div>
		<div v-if="!loading">
			<div class="space-between">
				<entity-secure-button
					:permission-key="BULK_IRG_CONFIGURE"
					:tab-restriction="TAB_RESTRICTION_BULK_IRG_LOAD"
					:label="$t('app.label.CONFIGURE_BULK_RATES')"
					icon-embedded="mdi-plus"
					color="primary"
					content-class="ml-4"
					:disabled="disabledBtn"
					:disabled-message="disabledMessage"
					:icon-tooltip-text="$t('app.tooltip.formInternationalRoamingRates.configureBulkRate')"
					@click="addConfigureRates"
				/>
				<div class="space-between">
					<entity-secure-button
						v-if="expansionPanelsConfig.length"
						text
						color="error"
						icon-size="16"
						:permission-key="BULK_IRG_CONFIGURE"
						:label="$t('app.buttonNames.tmo.DELETE_ALL')"
						:icon-embedded="globalIcons.actions.delete"
						:disabled="!expansionPanelsConfig.length || loading"
						:icon-tooltip-text="$t('app.tooltip.formInternationalRoamingRates.deleteAll')"
						@click="handleDelete"
					/>
					<entity-secure-button
						:label="$t('app.buttonNames.tmo.DOWNLOAD_TEMPLATE')"
						:loading="currentDownload === 'UPLOAD'"
						:content-class="'hyperlink-btn'"
						:icon-tooltip-text="
							$t('app.tooltip.formInternationalRoamingRates.downloadUploadTemplate')
						"
						:tab-restriction="TAB_RESTRICTION_BULK_IRG_LOAD"
						@click="handleDownload(null, 'UPLOAD')"
					/>
				</div>
			</div>
			<v-expansion-panels
				v-if="!loading"
				class="tmo-expansion-panel__panels"
				:value="expandedPanels"
				multiple
				accordion
			>
				<v-expansion-panel
					v-for="(panel, index) in expansionPanelsConfig"
					:key="panel.id"
					:disabled="panel.disabled()"
					class="mt-5"
				>
					<div v-if="!panel.hide()" class="panelContainer">
						<slot :name="`header_${panel.name}`" :title="panel.title">
							<v-expansion-panel-header
								class="tmo-expansion-panel__header"
							></v-expansion-panel-header>
						</slot>
						<template v-if="(panel.configuration || panel.nonConfiguration) && !panel.disabled()">
							<v-expansion-panel-content>
								<div class="d-flex flex-column">
									<div class="space-between">
										<div>
											<tooltip-button-wrapper
												:message="
													$t(
														'app.tooltip.formInternationalRoamingRates.uploadInternationalRoamingRateFile'
													)
												"
											>
												<version-import-form-component
													v-if="!panel.attachment"
													accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
													hide-buttons
													style="width: 350px"
													@addedFile="handleAddedFile($event, panel)"
													:permission-key="BULK_IRG_CONFIGURE"
													:icon-tooltip-text="
														$t(
															'app.tooltip.formInternationalRoamingRates.uploadInternationalRoamingRateFile'
														)
													"
													:label="$t('app.files.UPLOAD_IRG_RATES')"
												/>
											</tooltip-button-wrapper>
											<div v-if="panel.attachment" class="d-flex justify-space-between">
												<div
													class="change-request-billing-tax-component-download"
													@click="getFile(panel.attachmentFileId, true, panel.id)"
												>
													<v-icon>{{ 'mdi-file-outline' }}</v-icon>
													<span>{{ panel.attachment?.name }}</span>
												</div>
												<div>
													<span class="mr-2">{{ panel.attachmentFile?.size }}</span>
													<v-icon
														class="change-request-billing-tax-component-delete-icon"
														@click="deleteAttachment(panel)"
														>{{ 'mdi-delete-outline' }}</v-icon
													>
												</div>
											</div>

											<div v-if="panel.uploadErrors?.length" style="width: 350px">
												<v-chip
													class="mt-3 wrapError"
													v-for="(error, index) in panel.uploadErrors"
													:key="index"
													small
													label
													dark
													color="red"
													>{{ error.message }}</v-chip
												>
											</div>
										</div>

										<tmo-loader :loading="loadingUpdate" small></tmo-loader>

										<entity-form-field
											v-if="isModifyPartner"
											class="validFrom"
											:value="panel.validFrom"
											:disabled="!allowedToClick"
											:is-mid-cycle-rerates="isMidCycleRerates"
											:form-field="{
												value: 'validFrom',
												text: 'Valid From',
												type: 'date-input',
												vee: computedVee,
												validateBillPeriod: true,
											}"
											@change="setValidFrom($event, panel)"
										/>
										<template v-for="(item, index) in ['INTL_DATA', 'INTL_VOICE', 'INTL_SMS']">
											<entity-form-field
												:key="index"
												:value="panel.eventTypes.includes(item)"
												:disabled="!checkIrgExist(panel?.createIndex)"
												:form-field="{
													value: item.toLocaleLowerCase(),
													text: item.replace('_', ' '),
													type: 'checkbox',
												}"
												@change="setType($event, item, panel)"
											/>
										</template>
										<tooltip-button-wrapper
											:message="$t('app.tooltip.formInternationalRoamingRates.deletePending')"
										>
											<entity-form-field
												v-if="isModifyPartner"
												class="deletePending"
												color="error"
												:value="panel.deletePending"
												:form-field="{
													value: 'deletePending',
													text: 'Delete Pending Changes?',
													type: 'switch-input',
												}"
												@change="setDeletePending($event, panel)"
											/>
										</tooltip-button-wrapper>
										<div class="pt-3">
											<entity-secure-button
												v-if="
													isModifyPartner
														? expansionPanelsConfig?.length
														: expansionPanelsConfig?.length == index + 1
												"
												text
												color="error"
												:permission-key="BULK_IRG_CONFIGURE"
												icon-size="16"
												:label="$t('app.buttonNames.tmo.DELETE')"
												:icon-embedded="globalIcons.actions.delete"
												@click="handleDelete(panel.name)"
											/>
										</div>
									</div>
									<entity-banner
										v-if="panel.showWarning"
										class="mb-2"
										:banner-text="
											$t('app.notification.BULK_TEMPLATE_PRICE_PLAN_LIMITS', {
												count: getSystemInfo?.roamingRatesMaxExportCount,
											})
										"
										:icon="globalIcons.label.alert"
										:icon-color="'#FFB02E'"
										:banner-color="'#FFF4CC'"
										banner-width="100%"
									/>
									<entity-banner
										v-if="panel.sloDefaultValues?.length > 10"
										class="mb-2"
										:banner-text="$t('app.error.IRG_EXCEEDED_WARNING')"
										:icon="globalIcons.result.alert"
										:icon-color="'#FFB02E'"
										:banner-color="'#FFF4CC'"
										banner-width="100%"
									/>
									<entity-banner
										v-if="checkIrgExist(panel?.createIndex) && showEventTypeWarn(panel)"
										class="mb-2"
										:banner-text="$t('app.error.IRG_PRICING_WARNING')"
										:icon="globalIcons.result.alert"
										:icon-color="'#FFB02E'"
										:banner-color="'#FFF4CC'"
										banner-width="100%"
									/>
									<entity-list
										ref="list"
										:key="panel.id"
										entity-table-config-name="headersBulkIrgLoad"
										:entities="[panel?.sloDefaultValues[panel.createIndex]] ?? []"
										:auto-inject-actions="false"
										hide-creation-button
										hide-search-row
										:hidePagination="true"
										:selected-items="selectedIrgs(panel)"
										:show-select="allowedToClick"
										hideRefreshButton
										@entityDataTableRowSelected="handleSelectedRows($event, panel)"
									>
										<template v-slot:customTableHeader>
											<entity-secure-button
												v-if="isModifyPartner"
												:permission-key="BULK_IRG_CONFIGURE"
												:label="$t('app.buttonNames.tmo.LATEST_RATES')"
												:loading="currentDownload === 'LATEST'"
												:content-class="'hyperlink-btn'"
												:icon-tooltip-text="
													$t('app.tooltip.formInternationalRoamingRates.downloadLatestRates')
												"
												@click="handleDownload(panel, 'LATEST')"
											/>
											<entity-secure-button
												v-if="isModifyPartner"
												:permission-key="BULK_IRG_CONFIGURE"
												:label="$t('app.buttonNames.tmo.ACTIVE_AND_PENDING_RATES')"
												:loading="currentDownload === 'ALL'"
												:icon-tooltip-text="
													$t(
														'app.tooltip.formInternationalRoamingRates.downloadActiveandPendingRates'
													)
												"
												:content-class="'hyperlink-btn'"
												@click="handleDownload(panel, 'ALL')"
											/>
										</template>
									</entity-list>
								</div>
							</v-expansion-panel-content>
						</template>
					</div>
				</v-expansion-panel>
			</v-expansion-panels>
			<entity-dialog
				v-if="showDialog"
				v-model="showDialog"
				width="440"
				title="Delete Configure Rate"
				@close="showDialog = false"
			>
				<div class="entity-confirmation-dialog__confirm-dialog d-flex">
					<div class="entity-confirmation-dialog__confirm-dialog-content">
						<p
							class="entity-confirmation-dialog__confirm-dialog tmo-typography-13px-regular d-flex align-center"
						>
							{{
								$t('app.notification.DELETE_CONFIGURATION_RATE', {
									type: deletedPanel === 'All' ? 'All' : 'Current',
								})
							}}
						</p>
						<div
							class="entity-confirmation-dialog__confirm-dialog-actions d-flex justify-space-between"
						>
							<div>
								<v-btn
									class="entity-confirmation-dialog__confirm-dialog mr-2"
									color="primary"
									@click="DeleteConfigureRate"
								>
									{{ $t('app.dynamic.buttonNames.Delete') }}
								</v-btn>
							</div>
							<v-btn
								class="entity-confirmation-dialog__confirm-dialog outline"
								outlined
								@click="cancel"
							>
								{{ $t('app.dynamic.buttonNames.Cancel') }}
							</v-btn>
						</div>
					</div>
				</div>
			</entity-dialog>
		</div>
		<tmo-loader v-else :loading="loading" bigger></tmo-loader>
	</div>
</template>

<script lang="ts">
import { Component, Prop, Vue, Watch } from 'vue-property-decorator';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton.vue';
import EntityList from '@/components/commons/EntityList.vue';
import VersionImportFormComponent from '@/components/versioning/components/VersionImportFormComponent.vue';
import EntityFormField from '@/components/commons/EntityFormField.vue';
import EntityExpansionPanels from '@/components/commons/EntityExpansionPanels.vue';
import { cloneDeep, isEmpty } from 'lodash-es';
import EntityDialog from '@/components/commons/EntityDialog.vue';
import TmoLoader from '@/components/commons/tmo/TmoLoader.vue';
import { namespace } from 'vuex-class';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper.vue';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { generateUniqueId } from '../../../PromiseIdsPoll';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { EventBus } from '@/plugins/event-bus';
import EntityBanner from '@/components/commons/EntityBanner.vue';
import EntityForm from '@/components/commons/EntityForm.vue';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete.vue';
import Formatters from '@/utils/Formatters';
import moment from 'moment-timezone';

const changeRequest = namespace('changeRequest');
const permission = namespace('permission');
const config = namespace('config');
const offerings = namespace('offerings');

@Component({
	components: {
		TooltipButtonWrapper,
		TmoLoader,
		EntitySecureButton,
		EntityList,
		VersionImportFormComponent,
		EntityFormField,
		EntityExpansionPanels,
		EntityDialog,
		EntityBanner,
		EntityForm,
		EntityReferenceFieldAutocomplete,
	},
})
export default class BulkIrgLoadComponent extends Vue {
	@changeRequest.Getter
	getCurrentPartner!: any;

	@changeRequest.Getter
	getChangeSetPayloadByAction!: any;

	@changeRequest.Getter
	getPartnerPricePlan!: any;

	@config.Getter
	public getSystemInfo!: any;

	@changeRequest.Getter
	getChangeSetPayloadByActionAndId!: any;

	@changeRequest.Getter
	getPartnerBilling!: any;

	@changeRequest.Getter
	getChangeSetPayloadsByAction!: any;

	@changeRequest.Getter
	isDecommissionPartner!: boolean;

	@changeRequest.Getter
	isImsiRealTime!: boolean;

	@changeRequest.Getter
	getActionsByName!: any;

	@changeRequest.Getter
	getChangeRequest!: any;

	@permission.Getter
	isUserAllowedToClickButton!: any;

	@offerings.Getter
	public getOfferings!: any;

	@Prop()
	public readonly irgDataList: any;

	public loading = false;
	public loadingUpdate = false;
	public currentDownload = null;
	public selectedSlo: any = [];
	public irgList: any = [];
	public partnerIrgList: any = [];
	public sloIrgList: any = [];
	public isNextSprint = false;
	public existingSloList: any = [];
	public TAB_RESTRICTION_BULK_IRG_LOAD: string = TAB_RESTRICTION_KEYS.BULK_IRG_LOAD;

	public defaultConfigureRate = {
		configuration: 'configuration',
		id: 0,
		name: 'name',
		title: 'title',
		eventTypes: ['INTL_DATA', 'INTL_VOICE', 'INTL_SMS'],
		offeringId: [],
		uploadErrors: [],
		attachment: null,
		attachmentFileId: '',
		validFrom: moment().format(Formatters.DATE_FORMAT),
		deletePending: false,
		showWarning: false,
		sloDefaultValues: [],
		selectedSlo: [],
		disabled: () => false,
		hide: () => false,
	};
	public expansionPanelsConfig: any[] = [];
	public showDialog = false;
	public deletedPanel = 'All';
	public BULK_IRG_CONFIGURE = PERMISSION_KEYS_ENUM.BULK_IRG_CONFIGURE;

	get isModifyPartner() {
		return !isEmpty(this.getCurrentPartner);
	}

	get expandedPanels() {
		return this.expansionPanelsConfig.map((el, index) => index);
	}

	get isMidCycleRerates() {
		return (
			['G', 'D'].includes(this.getPartnerBilling?.dailyAggregationFlag) &&
			this.getSystemInfo?.midCycleReratesEnabled === 'true'
		);
	}

	get isDisableActions() {
		return this.isImsiRealTime || this.isDecommissionPartner;
	}

	get allowedToClick() {
		return this.isUserAllowedToClickButton(this.BULK_IRG_CONFIGURE);
	}

	get computedVee() {
		return this.isMidCycleRerates ? '' : 'dateNotInPastValidation';
	}

	get isDisableButton() {
		return Number(this.getSystemInfo?.roamingRatesMaxSections) <= this.expansionPanelsConfig.length;
	}

	get irgPricingList() {
		return (
			[...new Set([...this.irgDataList, ...this.irgList]?.map((p) => p.id))]
				.map((x) => {
					return { id: x };
				})
				?.sort((a, b) => {
					if (parseInt(a?.id?.slice(3)) < parseInt(b?.id?.slice(3))) return -1;
					if (parseInt(a?.id?.slice(3)) > parseInt(b?.id?.slice(3))) return 1;
					return 0;
				}) ?? []
		);
	}

	get isConfigureDefault() {
		let isConfigurDefault = this.getChangeSetPayloadsByAction(
			WIZARD_ACTIONS.UPSERT_PRICE_PLAN
		)?.some(
			(pricePlan) =>
				pricePlan?.irpVoice?.configureIrgDefault ||
				pricePlan?.irpData?.configureIrgDefault ||
				pricePlan?.irpSms?.configureIrgDefault
		);
		if (!isConfigurDefault) {
			isConfigurDefault = this.getChangeSetPayloadsByAction(
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_IRP_VOICE_RATE
			)?.some((pricePlan) => pricePlan?.irpVoice?.some((irp) => irp?.configureIrgDefault));
		}
		if (!isConfigurDefault) {
			isConfigurDefault = this.getChangeSetPayloadsByAction(
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_IRP_DATA_RATE
			)?.some((pricePlan) => pricePlan?.irpData?.some((irp) => irp?.configureIrgDefault));
		}
		if (!isConfigurDefault) {
			isConfigurDefault = this.getChangeSetPayloadsByAction(
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN_IRP_SMS_RATE
			)?.some((pricePlan) => pricePlan?.irpSms?.some((irp) => irp?.configureIrgDefault));
		}
		if (!isConfigurDefault) {
			if (Object.keys(this.partnerIrgList).length) {
				isConfigurDefault = !!Object.keys(this.partnerIrgList).length;
			} else {
				this.expansionPanelsConfig = [];
			}
		}
		return isConfigurDefault;
	}

	get checkCombination() {
		const irgList =
			[...new Set(this.expansionPanelsConfig?.flatMap((panel) => panel?.offeringId))] ?? [];
		const eventTypeList = [
			...new Set(this.expansionPanelsConfig?.flatMap((panel) => panel?.eventTypes)),
		];
		return !(irgList.length === this.irgPricingList.length && eventTypeList.length === 3);
	}

	get disabledBtn() {
		return (
			this.loading ||
			this.isDisableButton ||
			this.isDisableActions ||
			!this.irgPricingList.length ||
			this.irgPricingList.length === this.lastIndexExpansionPanel ||
			!this.isConfigureDefault ||
			!this.checkCombination
		);
	}
	get lastIndexExpansionPanel() {
		return this.expansionPanelsConfig?.length
			? this.expansionPanelsConfig?.at(-1).createIndex + 1
			: 0;
	}

	get disabledMessage() {
		return !this.isConfigureDefault
			? this.$t('app.tooltip.formInternationalRoamingRates.disabledConfigureIrgBulkRate')
			: !this.checkCombination
			? this.$t('app.tooltip.formInternationalRoamingRates.combinationSelectedIrgBulkRate')
			: '';
	}

	@Watch('irgDataList')
	handleDataList() {
		this.expansionPanelsConfig?.map((panel) => {
			panel.sloDefaultValues = this.irgPricingList;
		});
	}

	async mounted() {
		if (this.getCurrentPartner?.id) {
			await this.getSloList();
			await this.getExistingSloList();
		}
		const changeSetBulkValues = this.getChangeSetPayloadsByAction(
			WIZARD_ACTIONS.UPSERT_BULK_IRG_RATES
		);
		if (changeSetBulkValues.length) {
			this.loading = true;
			new Promise<void>((resolve) => {
				changeSetBulkValues.forEach(async (el, index) => {
					const newConfigureRate = cloneDeep(this.defaultConfigureRate);
					newConfigureRate.id = el.id;
					newConfigureRate.configuration = `${newConfigureRate.configuration}_${el.id}`;
					newConfigureRate.title = `${newConfigureRate.title}_${el.id}`;
					newConfigureRate.name = `${newConfigureRate.name}_${el.id}`;
					newConfigureRate.attachment = null;
					newConfigureRate.offeringId = el.offeringId;
					newConfigureRate.selectedSlo = el.selectedIds?.map((item) => {
						return { id: item };
					});
					newConfigureRate.eventTypes = el.eventTypes;
					newConfigureRate.validFrom = el.validFrom;
					newConfigureRate.deletePending = el.deletePending;
					newConfigureRate.attachmentFileId = el.attachmentFileId;
					newConfigureRate.sloDefaultValues = this.irgPricingList;
					newConfigureRate.createIndex = el.createIndex;
					this.expansionPanelsConfig.push(newConfigureRate);
					if (el.attachmentFileId && !el.attachment) {
						await this.getFile(el.attachmentFileId, false, el.id);
					}
					if (index === changeSetBulkValues?.length - 1) resolve();
				});
			}).then(() => {
				this.loading = false;
			});
		}
	}
	async addConfigureRates() {
		this.loading = true;
		const newConfigureRate = cloneDeep(this.defaultConfigureRate);
		const id = await generateUniqueId();
		newConfigureRate.id = id;
		newConfigureRate.configuration = `${newConfigureRate.configuration}_${id}`;
		newConfigureRate.title = `${newConfigureRate.title}_${id}`;
		newConfigureRate.name = `${newConfigureRate.name}_${id}`;
		newConfigureRate.sloDefaultValues = cloneDeep(this.irgPricingList);
		newConfigureRate.createIndex = this.lastIndexExpansionPanel;
		newConfigureRate.eventTypes = this.checkIrgExist(this.lastIndexExpansionPanel)
			? []
			: newConfigureRate.eventTypes;
		this.expansionPanelsConfig.push(newConfigureRate);
		this.loading = false;
	}

	public handleSelectedRows(selectedRows, selectedPanel) {
		selectedPanel.showWarning = false;
		const index = this.expansionPanelsConfig.findIndex(
			(panel) => panel.name === selectedPanel.name
		);
		const idList = [
			...new Set(
				selectedRows
					.flatMap((x) => x.id)
					.filter((x) => this.irgPricingList.flatMap((irg) => irg.id).includes(x))
			),
		];
		if (!selectedRows.length) {
			this.expansionPanelsConfig[index].offeringId = idList;
		} else {
			this.expansionPanelsConfig[index].offeringId = idList;
			this.expansionPanelsConfig[index].selectedIds = idList;
		}
	}

	deleteAttachment(panelSelected) {
		this.loadingUpdate = true;
		RepositoryFactory.get('repoAttachment')
			.deleteAttachment(this.getChangeRequest.id, panelSelected.attachmentFileId)
			.then((response) => {
				if (response.status === 200) {
					const index = this.expansionPanelsConfig.findIndex(
						(panel) => panel.id === panelSelected.id
					);
					this.expansionPanelsConfig[index].attachmentFileId = '';
					this.expansionPanelsConfig[index].attachment = null;
				}
			})
			.finally(() => {
				this.loadingUpdate = false;
			});
	}

	setType(value, type, selectedPanel) {
		const index = this.expansionPanelsConfig.findIndex(
			(panel) => panel.name === selectedPanel.name
		);
		if (value) {
			this.expansionPanelsConfig[index].eventTypes = [
				...this.expansionPanelsConfig[index].eventTypes,
				type,
			];
		} else {
			const indexType = this.expansionPanelsConfig[index].eventTypes.findIndex((el) => el === type);

			const newArrayType = this.expansionPanelsConfig[index].eventTypes.slice();
			newArrayType.splice(indexType, 1);
			this.expansionPanelsConfig[index].eventTypes = newArrayType;
		}
	}

	setValidFrom(value, selectedPanel) {
		const index = this.expansionPanelsConfig.findIndex(
			(panel) => panel.name === selectedPanel.name
		);
		this.expansionPanelsConfig[index].validFrom = value;
	}

	setDeletePending(value, selectedPanel) {
		const index = this.expansionPanelsConfig.findIndex(
			(panel) => panel.name === selectedPanel.name
		);
		this.expansionPanelsConfig[index].deletePending = value;
	}

	async getFile(fileId, isDownload = false, id) {
		const index = this.expansionPanelsConfig.findIndex((panel) => panel.id === id);

		if (this.allowedToClick) {
			this.loadingUpdate = true;
			await RepositoryFactory.get('repoAttachment')
				.get(fileId)
				.then(({ data: file }) => {
					if (file) {
						if (isDownload) {
							this.downloadFile(file, fileId);
						} else {
							this.expansionPanelsConfig[index].attachment = file;
						}
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.loadingUpdate = false;
				});
		}
	}

	downloadFile(file, id) {
		RepositoryFactory.get('repoAttachment')
			.downloadAttachment(id)
			.then((response) => {
				const url = window.URL.createObjectURL(new Blob([response.data]));
				const link = document.createElement('a');
				link.href = url;
				link.setAttribute('download', file.name);
				document.body.appendChild(link);
				link.click();
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			});
	}

	selectedIrgs(panel) {
		if (panel?.selectedIds) {
			const selectIds = panel.selectedIds.map((el) => ({ id: el }));
			return [...panel.selectedSlo, ...selectIds];
		}
		return panel.selectedSlo;
	}

	async handleUpdateBulkIrg() {
		try {
			const allChangesetId = this.getChangeSetPayloadsByAction(
				WIZARD_ACTIONS.UPSERT_BULK_IRG_RATES
			)?.flatMap((changeSet) => changeSet.id);
			const currentRoamingRatesId = this.expansionPanelsConfig?.flatMap((data) => data.id);
			const removedRates = allChangesetId?.filter((data) => !currentRoamingRatesId.includes(data));
			removedRates.forEach(async (rate) => {
				await this.$store.dispatch('changeRequest/deleteChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_BULK_IRG_RATES,
					id: rate,
				});
			});
			await this.expansionPanelsConfig.forEach((panel) => {
				const changeRequestPayload = this.getChangeSetPayloadByActionAndId(
					panel.id,
					WIZARD_ACTIONS.UPSERT_BULK_IRG_RATES
				);
				let allSlos = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SLO) ?? [];
				let allPricePlan =
					this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN) ?? [];
				if (this.getPartnerPricePlan?.length) {
					allPricePlan = allPricePlan.filter(
						(price) => !this.getPartnerPricePlan?.flatMap((plan) => plan.id)?.includes(price.id)
					);
				}
				if (this.existingSloList?.length) {
					allSlos = [...this.existingSloList, ...allSlos];
				}
				const irgInfo: any = {};
				panel.offeringId?.map((item) => {
					const tloList = allSlos
						?.filter((slo) => slo.offeringId === item)
						?.flatMap((item) => item?.parentProductOfferingId || item?.updatedPartnerSlo);
					const pricePlanList = allPricePlan
						.filter((price) => price.tloNames.filter((tlo) => tloList.includes(tlo.id)).length)
						.map((item) => {
							return {
								id: item.id,
								name: item.name,
								voice: item?.irpVoice?.configureIrgDefault,
								data: item?.irpData?.configureIrgDefault,
								sms: item?.irpSms?.configureIrgDefault,
							};
						});
					if (this.partnerIrgList[item]?.length) {
						this.partnerIrgPricePlan(item, pricePlanList);
					} else {
						this.partnerPricePlan(item, tloList, pricePlanList);
					}
					const voice = pricePlanList.some((plan) => plan.voice);
					const data = pricePlanList.some((plan) => plan.data);
					const sms = pricePlanList.some((plan) => plan.sms);
					const voiceEvent = panel.eventTypes.includes('INTL_VOICE');
					const dataEvent = panel.eventTypes.includes('INTL_DATA');
					const smsEvent = panel.eventTypes.includes('INTL_SMS');
					irgInfo[item] = {
						eventTypes: panel.eventTypes,
						validFrom: panel.validFrom,
						deletePending: panel.deletePending,
						attachmentFileId: panel.attachmentFileId,
						pricePlans: this.isModifyPartner
							? this.filterPrices(pricePlanList, {
									voice: voiceEvent,
									data: dataEvent,
									sms: smsEvent,
							  })
							: pricePlanList,
						combination: voice === voiceEvent && data === dataEvent && sms === smsEvent,
					};
				});

				if (changeRequestPayload?.id) {
					let payload = {
						...changeRequestPayload,
						eventTypes: panel.eventTypes,
						validFrom: panel.validFrom,
						deletePending: panel.deletePending,
						attachmentFileId: panel.attachmentFileId,
						offeringId: panel.offeringId,
						selectedIds: panel.selectedIds,
						createIndex: panel.createIndex,
						irgInfo: irgInfo,
					};

					this.$store.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_BULK_IRG_RATES,
						payload,
					});
				} else {
					let payload = {
						id: panel.id,
						validFrom: panel.validFrom,
						deletePending: panel.deletePending,
						eventTypes: panel.eventTypes,
						attachmentFileId: panel.attachmentFileId,
						offeringId: panel.offeringId,
						selectedIds: panel.selectedIds,
						createIndex: panel.createIndex,
						irgInfo: irgInfo,
					};
					this.$store.dispatch('changeRequest/addToChangeSet', {
						action: WIZARD_ACTIONS.UPSERT_BULK_IRG_RATES,
						payload,
					});
				}
			});
		} finally {
			this.handlePostChangeRequest();
		}
	}

	handlePostChangeRequest() {
		this.$store.dispatch('changeRequest/postChangeRequest', {
			id: this.getChangeRequest.id,
			entity: this.getChangeRequest,
		});
	}

	filterPrices(priceList, eventTypes) {
		return priceList.filter((el) => {
			let flag = true;
			['sms', 'data', 'voice'].forEach((typePrice) => {
				if (el[typePrice] && !eventTypes[typePrice]) {
					flag = false;
				}
			});
			return flag;
		});
	}

	handleAddedFile(event, selectedPanel) {
		this.loadingUpdate = true;
		const index = this.expansionPanelsConfig.findIndex((panel) => panel.id === selectedPanel.id);
		this.expansionPanelsConfig[index].uploadErrors = [];
		if (event === null) {
			this.expansionPanelsConfig[index].attachmentFileId = '';
			this.loadingUpdate = false;
			return false;
		}
		const file = new FormData();
		file.append('file', event);
		if (event) {
			RepositoryFactory.get('repoAttachment')
				.addAttachment(this.getChangeRequest.id, file, 'INTL_ROAMING_BULK')
				.then((response) => {
					if (response.data) {
						this.expansionPanelsConfig[index].attachmentFileId = response.data.id;
						this.expansionPanelsConfig[index].attachment = response.data;
					}
				})
				.catch((error) => {
					this.expansionPanelsConfig[index].uploadErrors = error.errors;
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.loadingUpdate = false;
				});
		}
	}

	handleDelete(panelName) {
		this.deletedPanel = panelName ?? 'All';
		this.showDialog = true;
	}

	async DeleteConfigureRate() {
		const index = this.expansionPanelsConfig.findIndex((panel) => panel.name === this.deletedPanel);

		if (index === -1) {
			this.expansionPanelsConfig = [];
		} else {
			this.expansionPanelsConfig.splice(index, 1);
		}
		this.cancel();
	}

	cancel() {
		this.showDialog = false;
		this.deletedPanel = 'All';
	}

	handleDownload(panel, name) {
		if (!panel?.offeringId?.length && name !== 'UPLOAD') {
			EventBus.$emit('global-error', this.$t('app.label.tmo.NO_SLO_SELECTED'));
			return;
		}
		const irgInfo = {};
		panel?.selectedIds?.map((irg) => {
			irgInfo[irg] = this.partnerIrgList[irg]
				?.filter((irg) => panel?.eventTypes?.includes(irg?.eventType?.replace(' ', '_')))
				.flatMap((irg) => `${irg.ratingAcctNum}-${irg.id}`);
		});
		this.currentDownload = name;
		let url = 'change-requests/template?name=IRG_RATES_BULK';
		if (this.currentDownload !== 'UPLOAD') {
			panel.showWarning =
				panel.offeringId?.length > parseInt(this.getSystemInfo.roamingRatesMaxExportCount);
			url = `change-requests/export-irg-rates/${
				this.getCurrentPartner.id
			}?type=${name}&eventTypes=${panel?.eventTypes?.join(',')}`;
		}
		RepositoryFactory.get('repoAttachment')
			.downloadIrgTemplate(url, irgInfo, name)
			.then((response) => {
				let filename = 'Irg-Rates-template';
				const disposition = response.headers['content-disposition'];
				if (disposition && disposition.indexOf('attachment') !== -1) {
					const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
					const matches = filenameRegex.exec(disposition);
					if (matches !== null && matches[1]) {
						filename = matches[1].replace(/['"]/g, '');
					}
				}
				const url = window.URL.createObjectURL(
					new Blob([response.data], {
						type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
					})
				);
				const link = document.createElement('a');
				link.href = url;
				link.setAttribute('download', filename);
				document.body.appendChild(link);
				link.click();
			})
			.catch((error) => {
				EventBus.$emit('global-error', error);
			})
			.finally(() => {
				this.currentDownload = null;
			});
	}

	async getSloList() {
		this.loading = true;
		const { data: irgs } = await RepositoryFactory.get('repoIrgPricing').getIrgRates(
			this.getCurrentPartner?.id
		);
		const { data: sloIrgList } = await RepositoryFactory.get(
			'repoTopLevelOfferingTemplate'
		).irgOfferingSloList(this.getCurrentPartner?.id);
		this.sloIrgList = sloIrgList;
		this.partnerIrgList = irgs;
		this.irgList =
			[
				...new Set(
					Object.keys(sloIrgList)
						?.map((slo) => {
							return sloIrgList[slo];
						})
						?.flatMap((irg) => irg?.irgSlos)
						?.flatMap((item) => item?.sloName)
				),
			]?.map((item) => {
				return { id: item };
			}) ?? [];
		this.loading = false;
	}

	async getExistingSloList() {
		const regex = /IRG\d+$/;
		await this.getOfferings.map(async (offering) => {
			await RepositoryFactory.get('repoDefaultPredefinedSloList')
				.getPredefinedSloList(offering?.id)
				.then(async ({ data: defaultRangeList }) => {
					this.existingSloList = [
						...this.existingSloList,
						...defaultRangeList.filter((slo) => regex.test(slo.offeringId)),
					];
				});
		});
	}

	showEventTypeWarn(panel) {
		let flag = false;

		if (this.isModifyPartner && panel?.eventTypes?.length) {
			return flag;
		}

		const tloList = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SLO)
			?.filter((slo) => slo?.offeringId === panel?.selectedIds?.[0])
			?.flatMap((item) => item.parentProductOfferingId);
		const allPricePlan =
			this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN)?.filter(
				(price) => price?.tloNames?.filter((tlo) => tloList.includes(tlo?.id))?.length
			) ?? [];
		if (this.partnerIrgList[panel?.selectedIds?.[0]]?.length) {
			this.partnerIrgPricePlan(panel?.selectedIds?.[0], allPricePlan);
		}
		const voice = allPricePlan?.some(
			(price) => price.irpVoice?.configureIrgDefault || price?.voice
		);
		const data = allPricePlan?.some((price) => price.irpData?.configureIrgDefault || price?.data);
		const sms = allPricePlan?.some((price) => price.irpSms?.configureIrgDefault || price?.sms);
		const voiceEvent = panel.eventTypes.includes('INTL_VOICE');
		const dataEvent = panel.eventTypes.includes('INTL_DATA');
		const smsEvent = panel.eventTypes.includes('INTL_SMS');
		if (!(voice === voiceEvent && data === dataEvent && sms === smsEvent)) {
			flag = true;
		}
		return flag;
	}

	partnerIrgPricePlan(irg, pricePlanList) {
		const irgListItem = this.partnerIrgList[irg];
		const ratingAcctNumList = [
			...new Set(this.partnerIrgList[irg].flatMap((x) => `${x.ratingAcctNum}-${x.id}`)),
		];
		ratingAcctNumList.map((item) => {
			const filteredPricePlan = irgListItem.filter(
				(irg) => `${irg.ratingAcctNum}-${irg.id}` === item
			);
			const obj = {
				id: item,
				name: item,
				data: filteredPricePlan.some((plan) => plan.eventType === 'INTL DATA'),
				voice: filteredPricePlan.some((plan) => plan.eventType === 'INTL VOICE'),
				sms: filteredPricePlan.some((plan) => plan.eventType === 'INTL SMS'),
			};
			pricePlanList.push(obj);
		});
	}

	partnerPricePlan(irg, tloList, pricePlanList) {
		if (!tloList?.length) {
			tloList = Object.keys(this.sloIrgList)
				?.map((slo) => {
					return this.sloIrgList[slo];
				})
				?.filter((item) => item?.irgSlos?.filter((item) => item?.sloName === irg)?.length)
				?.flatMap((item) => item?.tloId);
		}
		const ratingAcctNumList = this.getPartnerPricePlan
			.filter(
				(pricePlan) => pricePlan?.tloOffers?.filter((tlo) => tloList?.includes(tlo.id)).length
			)
			?.flatMap((x) => x.id);
		ratingAcctNumList.map((item) => {
			const obj = {
				id: item,
				name: item,
				data: true,
				voice: true,
				sms: true,
			};
			pricePlanList.push(obj);
		});
	}

	checkIrgExist(index) {
		const irg = `IRG${index + 1}`;
		return (
			this.partnerIrgList?.hasOwnProperty(irg) &&
			!this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SLO)?.some(
				(slo) => slo?.offeringId === irg
			)
		);
	}
}
</script>

<style scoped>
.space-between {
	display: flex;
	flex-direction: row;
	justify-content: space-between;
}
.validFrom {
	width: 150px !important;
	flex-grow: unset !important;
	margin-top: 10px;
}
.deletePending {
	width: 220px !important;
	flex-grow: unset !important;
}
.wrapError {
	height: auto;
	white-space: pre-wrap;
}
.panelContainer {
	border-style: ridge;
	border-color: white;
	border-radius: 5px;
	border-width: 2px;
}
</style>
