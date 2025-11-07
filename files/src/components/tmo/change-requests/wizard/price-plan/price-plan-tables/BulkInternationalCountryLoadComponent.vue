<template>
	<div>
		<entity-banner
			v-if="isRestrict"
			class="mb-2"
			:banner-text="$t('app.notification.INTL_WARNING_MESSAGE')"
			:icon="globalIcons.label.alert"
			:icon-color="'#FF5260'"
			:banner-color="'#FFEAE9'"
			banner-width="100%"
		/>
		<div v-if="!loading">
			<div class="space-between">
				<entity-secure-button
					:permission-key="BULK_RR_CONFIGURE"
					:tab-restriction="TAB_RESTRICTION_BULK_INTERNATIONAL_COUNTRY_LOAD"
					:label="$t('app.label.CONFIGURE_BULK_RATES')"
					icon-embedded="mdi-plus"
					color="primary"
					content-class="ml-4"
					:disabled="loading || isDisableButton || isDisableActions || isRestrict"
					:disabled-message="
						isDisableButton
							? $t('app.tooltip.formInternationalRoamingRates.disabledConfigureBulkRate')
							: ''
					"
					:icon-tooltip-text="$t('app.tooltip.formInternationalRoamingRates.configureBulkRate')"
					@click="addConfigureRates"
				/>
				<div class="space-between">
					<entity-secure-button
						v-if="expansionPanelsConfig.length"
						text
						color="error"
						icon-size="16"
						:permission-key="BULK_RR_CONFIGURE"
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
						:tab-restriction="TAB_RESTRICTION_BULK_INTERNATIONAL_COUNTRY_LOAD"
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
													:permission-key="BULK_RR_CONFIGURE"
													:icon-tooltip-text="
														$t(
															'app.tooltip.formInternationalRoamingRates.uploadInternationalRoamingRateFile'
														)
													"
													:label="$t('app.files.UPLOAD_INTERNATION_ROAMING_RATES')"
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
										<template v-for="(item, index) in ['DATA', 'VOICE', 'SMS']">
											<entity-form-field
												:key="index"
												:value="panel.eventTypes.includes(item)"
												:disabled="!allowedToClick"
												:form-field="{
													value: item.toLocaleLowerCase(),
													text: item,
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
												text
												color="error"
												:permission-key="BULK_RR_CONFIGURE"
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
									<entity-list
										ref="list"
										:key="panel.id"
										entity-table-config-name="headersBulkInternationalCountryLoad"
										:entities="priceDefaultValues ?? []"
										:auto-inject-actions="false"
										hide-creation-button
										:selected-items="panel.pricePlans"
										:show-select="allowedToClick"
										hideRefreshButton
										@entityDataTableRowSelected="handleSelectedRows($event, panel)"
									>
										<template v-slot:customTableHeader>
											<entity-secure-button
												v-if="isModifyPartner"
												:permission-key="BULK_RR_CONFIGURE"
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
												:permission-key="BULK_RR_CONFIGURE"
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
import { SimpleObject } from '@/models/SimpleObject.model';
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
import isEqual from 'lodash-es/isEqual';

const changeRequest = namespace('changeRequest');
const permission = namespace('permission');
const offerings = namespace('offerings');
const config = namespace('config');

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
	},
})
export default class BulkInternationalCountryLoadComponent extends Vue {
	@changeRequest.Getter
	getCurrentPartner!: any;

	@changeRequest.Getter
	getChangeSetPayloadByAction!: any;

	@offerings.Getter
	public getOfferings!: any;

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

	@Prop()
	public readonly priceDefaultValues: any;

	@Prop()
	public readonly ratingTariffList: any;

	public loading = false;
	public loadingUpdate = false;
	public bulkInternationalValues: any = [];
	public currentDownload = null;
	public TAB_RESTRICTION_BULK_INTERNATIONAL_COUNTRY_LOAD: string =
		TAB_RESTRICTION_KEYS.BULK_INTERNATIONAL_COUNTRY_LOAD;

	public defaultConfigureRate = {
		configuration: 'configuration',
		id: 0,
		name: 'name',
		title: 'title',
		eventTypes: [],
		pricePlans: [],
		uploadErrors: [],
		attachment: null,
		attachmentFileId: '',
		validFrom: null,
		deletePending: false,
		showWarning: false,
		disabled: () => false,
		hide: () => false,
	};
	public expansionPanelsConfig: any[] = [];
	public showDialog = false;
	public deletedPanel = 'All';
	public BULK_RR_CONFIGURE = PERMISSION_KEYS_ENUM.BULK_RR_CONFIGURE;

	get isModifyPartner() {
		return !isEmpty(this.getCurrentPartner);
	}

	get expandedPanels() {
		return this.expansionPanelsConfig.map((el, index) => index);
	}

	get isDisableActions() {
		return this.isImsiRealTime || this.isDecommissionPartner;
	}

	get isMidCycleRerates() {
		return (
			['G', 'D'].includes(this.getPartnerBilling?.dailyAggregationFlag) &&
			this.getSystemInfo?.midCycleReratesEnabled === 'true'
		);
	}

	get allowedToClick() {
		return this.isUserAllowedToClickButton(this.BULK_RR_CONFIGURE);
	}

	get computedVee() {
		return this.isMidCycleRerates ? '' : 'dateNotInPastValidation';
	}

	get isDisableButton() {
		return (
			Number(this.getSystemInfo?.roamingRatesMaxSections) <= this.expansionPanelsConfig.length ||
			this.disableByEventTypesNewButton
		);
	}

	get disableByEventTypesNewButton() {
		const mapValues = this.priceDefaultValues.map((el) => {
			let priceEvents: any = [];
			this.expansionPanelsConfig.forEach((panel) => {
				if (
					panel.pricePlans?.find((plan) => plan.id === el.pricePlans.id) &&
					panel.eventTypes.length &&
					priceEvents.length < 3
				) {
					panel.eventTypes.forEach((event) => {
						if (priceEvents.indexOf(event) === -1) {
							priceEvents.push(event);
						}
					});
				}
			});

			return priceEvents;
		});
		return mapValues?.length && mapValues.every((value) => value.length === 3);
	}

	get isTariffConfigEnable() {
		return this.getSystemInfo?.toggleInfo?.toggleConfig?.find(
			(el) => el?.key === 'tariff.config.enabled'
		)?.value;
	}

	get tariffConfigList() {
		return this.getSystemInfo?.toggleInfo?.tariffConfig ?? [];
	}

	get isRestrict() {
		return (
			this.isTariffConfigEnable &&
			this.tariffConfigList.some((item) => this.ratingTariffList?.includes(item))
		);
	}

	async mounted() {
		const changeSetBulkValues = this.getChangeSetPayloadsByAction(
			WIZARD_ACTIONS.UPSERT_BULK_ROAMING_RATES
		);
		if (changeSetBulkValues.length) {
			this.loading = true;
			new Promise<void>((resolve, reject) => {
				changeSetBulkValues.forEach(async (el, index) => {
					const newConfigureRate = cloneDeep(this.defaultConfigureRate);
					newConfigureRate.id = el.id;
					newConfigureRate.configuration = `${newConfigureRate.configuration}_${el.id}`;
					newConfigureRate.title = `${newConfigureRate.title}_${el.id}`;
					newConfigureRate.name = `${newConfigureRate.name}_${el.id}`;
					newConfigureRate.attachment = null;
					newConfigureRate.pricePlans = el.pricePlans;
					newConfigureRate.eventTypes = el.eventTypes;
					newConfigureRate.validFrom = el.validFrom;
					newConfigureRate.deletePending = el.deletePending;
					newConfigureRate.attachmentFileId = el.attachmentFileId;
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
		this.expansionPanelsConfig.push(newConfigureRate);

		this.loading = false;
	}

	public handleSelectedRows(selectedRows, selectedPanel) {
		selectedPanel.showWarning = false;
		const index = this.expansionPanelsConfig.findIndex(
			(panel) => panel.name === selectedPanel.name
		);
		this.expansionPanelsConfig[index].pricePlans = selectedRows.map((el) => el.pricePlans);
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
			this.expansionPanelsConfig[index].eventTypes.push(type);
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

	async handleUpdateBulkInternational() {
		try {
			const allChangesetId = this.getChangeSetPayloadsByAction(
				WIZARD_ACTIONS.UPSERT_BULK_ROAMING_RATES
			)?.flatMap((changeSet) => changeSet.id);
			const currentRoamingRatesId = this.expansionPanelsConfig?.flatMap((data) => data.id);
			const removedRates = allChangesetId?.filter((data) => !currentRoamingRatesId.includes(data));
			removedRates.forEach(async (rate) => {
				await this.$store.dispatch('changeRequest/deleteChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_BULK_ROAMING_RATES,
					id: rate,
				});
			});
			await this.expansionPanelsConfig.forEach((panel) => {
				const changeRequestPayload = this.getChangeSetPayloadByActionAndId(
					panel.id,
					WIZARD_ACTIONS.UPSERT_BULK_ROAMING_RATES
				);

				if (changeRequestPayload?.id) {
					let payload = {
						...changeRequestPayload,
						eventTypes: panel.eventTypes,
						validFrom: panel.validFrom,
						deletePending: panel.deletePending,
						attachmentFileId: panel.attachmentFileId,
						pricePlans: panel.pricePlans,
					};

					this.$store.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_BULK_ROAMING_RATES,
						payload,
					});
				} else {
					let payload = {
						id: panel.id,
						validFrom: panel.validFrom,
						deletePending: panel.deletePending,
						eventTypes: panel.eventTypes,
						attachmentFileId: panel.attachmentFileId,
						pricePlans: panel.pricePlans,
					};
					this.$store.dispatch('changeRequest/addToChangeSet', {
						action: WIZARD_ACTIONS.UPSERT_BULK_ROAMING_RATES,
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
		this.currentDownload = name;
		let url = 'change-requests/template?name=ROAMING_RATES_BULK';
		if (this.currentDownload !== 'UPLOAD') {
			panel.showWarning =
				panel.pricePlans?.length > parseInt(this.getSystemInfo.roamingRatesMaxExportCount);
			url = `change-requests/export-roaming-rates/${
				this.getCurrentPartner.id
			}?type=${name}&eventTypes=${panel?.eventTypes?.join(',')}&planIds=${panel?.pricePlans
				?.slice(0, this.getSystemInfo.roamingRatesMaxExportCount)
				?.flatMap((plan) => plan.id)
				?.join(',')}`;
		}
		RepositoryFactory.get('repoAttachment')
			.downloadTemplate(url)
			.then((response) => {
				let filename = 'International-Roaming-Rates-template';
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
