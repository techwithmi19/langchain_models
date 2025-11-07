<template>
	<div>
		<tmo-progress-linear :loading="stepLoading"></tmo-progress-linear>

		<entity-banner
			v-if="showMufDufChangedWarning"
			:banner-text="$t('app.notification.BILLING_AND_TAX_MESSAGE')"
			:icon="globalIcons.label.alert"
			icon-color="#FFB02E"
			banner-color="#FFF4CC"
		/>
		<entity-form
			ref="changeRequestInfo"
			details-fields-name="formPartnerAccount"
			:action-override="actionOverride"
			:input-entity="changeRequestInfo"
			:default-values="computedDefaultValues"
			:tab-restriction="TAB_RESTRICTION_INFO"
			:default-values-locked="false"
			:dynamic-disabled-config="dynamicDisabledConfig"
			:dynamic-disable-and-nullify-config="dynamicDisableAndNullifyConfig"
			:dynamic-hide-and-nullify-config="dynamicHideAndNullifyConfig"
			:highlight-form-field-entity="partner"
			:dynamic-nullify-function="dynamicNullifyFunction"
			disable-actions
			@entity-updated-delta="handleEntityDelta"
			@entity-updated-field="handleEntityUpdated"
		/>
		<entity-dialog
			v-if="showDialog"
			v-model="showDialog"
			width="440"
			title="Brand Validation"
			@close="showDialog = false"
		>
			<div class="entity-confirmation-dialog__confirm-dialog d-flex">
				<div class="entity-confirmation-dialog__confirm-dialog-content">
					<p
						class="entity-confirmation-dialog__confirm-dialog tmo-typography-13px-regular d-flex align-center"
					>
						{{ $t('app.notification.BRAND_VALIDATION') }}
					</p>
					<div
						class="entity-confirmation-dialog__confirm-dialog-actions d-flex justify-space-between"
					>
						<div>
							<v-btn
								class="entity-confirmation-dialog__confirm-dialog mr-2"
								color="primary"
								@click="proceed"
							>
								{{ $t('app.dynamic.buttonNames.Continue') }}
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
		<entity-dialog
			v-if="showDialogDecommission"
			v-model="showDialogDecommission"
			width="440"
			title="Decommission Partner"
			@close="cancelDecommission"
		>
			<div class="entity-confirmation-dialog__confirm-dialog d-flex">
				<div class="entity-confirmation-dialog__confirm-dialog-content">
					<p
						class="entity-confirmation-dialog__confirm-dialog tmo-typography-13px-regular d-flex align-center"
					>
						{{ $t('app.notification.DECOMMISSION_PARTNER') }}
					</p>
					<div
						class="entity-confirmation-dialog__confirm-dialog-actions d-flex justify-space-between"
					>
						<div>
							<v-btn
								class="entity-confirmation-dialog__confirm-dialog mr-2"
								color="primary"
								@click="proceedDecommission"
							>
								{{ $t('app.dynamic.buttonNames.Continue') }}
							</v-btn>
						</div>
						<v-btn
							class="entity-confirmation-dialog__confirm-dialog outline"
							outlined
							@click="cancelDecommission"
						>
							{{ $t('app.dynamic.buttonNames.Cancel') }}
						</v-btn>
					</div>
				</div>
			</div>
		</entity-dialog>
	</div>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { cloneDeep, isEmpty, isEqual, omit } from 'lodash-es';
import { mapGetters } from 'vuex';
import { CAMEL_SLO } from '@/utils/mixins/enums/tmo/common-constants';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityBanner from '@/components/commons/EntityBanner';
import TmoProgressLinear from '@/components/commons/tmo/TmoProgressLinear.vue';
import Formatters from '@/utils/Formatters';
import { CATEGORY_NAMES } from '@/utils/mixins/enums/tmo/change-request-constants';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import EntityDialog from '@/components/commons/EntityDialog';
import { MPG_QR } from '@/utils/mixins/enums/tmo/mpg';
import { BRPS_REVENUE } from '../../../../../utils/mixins/enums/tmo/brps';
import { QR_TYPE } from '@/utils/mixins/enums/tmo/common-constants';

export default {
	name: 'ChangeRequestInfoFormComponent',
	components: {
		TmoProgressLinear,
		EntityForm,
		EntityBanner,
		EntityDialog,
	},
	props: {
		partner: {
			type: Object,
		},
		step: {
			type: Number,
		},
		loading: {
			type: Boolean,
		},
	},
	data() {
		return {
			entity: null,
			payload: null,
			provisioningParametersCols: null,
			notificationCols: null,
			brandCols: null,
			disableAllFields: null,
			parentFolderNameList: null,
			showMufDufChangedWarning: false,
			showDialogDecommission: false,
			TAB_RESTRICTION_INFO: TAB_RESTRICTION_KEYS.INFO,
			dynamicHideAndNullifyConfig: {
				waasPartner: () => this.getSystemInfo?.waasEnabled === 'true',
				subscriberOperationAllowed: (entity) => !entity.itaPartner,
				brands: () => !!(this.partner && this.partner?.brand),
				networkBrandMapping: (entity) => entity.networkBrand,
				decommissionPartner: () => this.isDecommissionAvailable,
				decommissionDate: (entity) => {
					return (
						this.isDecommissionAvailable &&
						entity.decommissionPartner &&
						!this.showDialogDecommission
					);
				},
				defaultOcsi: () => this.isSloConfigurationCamel(),
				defaultTcsi: () => this.isSloConfigurationCamel(),
				networkBrand: (entity) => (entity?.brands ? entity?.brands?.length : entity?.brand?.length),
				reportsByBrand: (entity) =>
					entity?.brands ? entity?.brands?.length : entity?.brand?.length,
			},
			PARTNER_CATEGORY: ['M2M', 'M2M IoT', 'MVNO IoT', 'POS IoT'],
			ITA_PARTNER_CATEGORY: ['MVNO', 'M2M IoT', 'MVNO IoT'],
			REPORT_IDS: { NONE: '9151947537713971971', ALL: '9151947537713971975' },
			isBrandUpdated: false,
			showDialog: false,
			qualifyingRevenueList: [],
			revenueList: [],
			updatedFieldsList: [],
			isPartnerNameUpdated: false,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeSetPayloadByAction',
			'getChangeSetPayloadsByAction',
			'getChangeRequest',
			'getActionsByName',
			'getSaveDraft',
			'getCurrentStep',
			'getPartnerBilling',
			'getChangeRequestLoading',
			'getIsIotcc',
			'getPartnerInfoLoading',
			'getPartnerBillingLoading',
			'getUpdateChangeRequestLoading',
			'getCurrentPartner',
			'isImsiRealTime',
			'isNotifyUrlRealTime',
			'getIsNapi',
		]),
		...mapGetters('wizardState', ['getInfoErrors']),
		...mapGetters('config', ['getSystemInfo']),
		...mapGetters('offerings', ['getPartnerCamelSlo', 'getPartnerCamelSloLoading']),
		...mapGetters('applicationState', ['getUser']),
		stepLoading() {
			const loading =
				this.getChangeRequestLoading ||
				this.getPartnerInfoLoading ||
				this.getPartnerBillingLoading ||
				this.getUpdateChangeRequestLoading ||
				this.getPartnerCamelSloLoading;

			return this.getCurrentStep === 2 && loading;
		},
		errorArray() {
			return Array.from(this.getInfoErrors);
		},
		isDecommissionAvailable() {
			return this.getSystemInfo.decommissionPartner === 'true' && this.isModifyPartnerInfo;
		},
		hasDecommission() {
			return this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER_DECOMMISSION)
				?.decommissionPartner;
		},
		changeRequestInfo() {
			if (this.isModifyPartnerInfo) {
				if (isEmpty(this.getChangeRequest)) return this.partner;

				const payload = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
				const dataDecommission =
					cloneDeep(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER_DECOMMISSION)) ??
					cloneDeep({});

				if (!isEmpty(dataDecommission)) {
					payload.decommissionDate = dataDecommission.decommissionDate;
					payload.decommissionPartner = dataDecommission.decommissionPartner;
				}
				if (payload === null) return this.partner;

				const billingInfo = cloneDeep(this.getPartnerBilling);

				const partnerInfo = cloneDeep(this.partner);
				partnerInfo.brands = partnerInfo.brand;
				partnerInfo.brand = [];
				return {
					...billingInfo,
					...partnerInfo,
					...payload,
				};
			}

			if (isEmpty(this.getChangeRequest)) {
				return cloneDeep({});
			}
			const data =
				cloneDeep(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)) ?? cloneDeep({});

			if (!this.isModifyPartnerInfo && !data?.preferredLanguage && !this.loading) {
				data.name = this.getChangeRequest?.newPartnerName;
				data.preferredLanguage = { id: '9144776698613538977', name: 'English' };
				data.portOutValidation = false;
				data.portOutZIPValidation = false;
				data.zipRequired = false;
				data.ngpRequired = false;
				data.connectedCar = false;
				data.allowBlacklistedIMEIs = true;
				data.imeiBlackListValidation = false;
				data.refillFunctionality = false;
				data.multilineSubscribers = '100';
				data.notificationFormat = '9152673161913311344';
				data.networkBrand = false;
				data.subscriberOperationAllowed = true;
				data.financialOperationAllowed = true;
				data.sendUsageNotificationToPartner = true;
				data.dufDir = this.getDirValue('daily');
				data.mufDir = this.getDirValue('monthly');
			}
			return data;
		},
		computedEntity() {
			return this.isModifyPartnerInfo ? this.payload : this.entity;
		},
		actionOverride() {
			return isEmpty(this.changeRequestInfo) ? 'create' : 'edit';
		},
		dynamicDisabledConfig() {
			if (this.disableAllFields) {
				return this.disableAllFields;
			}
			if (
				this.getUser?.roleNames?.includes('Notify URL Real-Time') &&
				this.isNotifyUrlRealTime &&
				this.isModifyPartnerInfo &&
				this.$refs.changeRequestInfo
			) {
				return {
					subscriberOperationAllowed: () => false,
					financialOperationAllowed: () => false,
					brands: () => false,
					brand: () => false,
					networkBrand: () => false,
					reportsByBrand: () => false,
					networkBrandMapping: () => false,
					officialCompanyName: () => false,
					name: () => false,
					demoPartner: () => false,
					partnerAlias: () => false,
					partnerCategory: () => false,
					preferredLanguage: () => false,
					defaultOcsi: () => false,
					defaultTcsi: () => false,
					iotDashBoardReportAllowed: () => false,
					itaPartner: () => false,
					waasPartner: () => false,
					apn: () => false,
					multilineSubscribers: () => false,
					ngpRequired: () => false,
					operatorId: () => false,
					portOutValidation: () => false,
					portOutZIPValidation: () => false,
					serviceGrades: () => false,
					zipRequired: () => false,
					connectedCar: () => false,
					allowBlacklistedIMEIs: () => false,
					imeiBlackListValidation: () => false,
					billingIndicatorDefault: () => false,
					refillFunctionality: () => false,
					decommissionDate: () => false,
					decommissionPartner: () => false,
					eSimBrands: () => false,
					eventDispatchProfileId: () => false,
					dufDir: () => false,
					mufDir: () => false,
					mediationInfo: () => false,
				};
			}
			if (this.isImsiRealTime && this.$refs.changeRequestInfo) {
				return {
					...this.allFieldsName(),
					decommissionDate: () => false,
					decommissionPartner: () => false,
				};
			}
			if (
				(this.getIsIotcc && this.$refs?.changeRequestInfo?.$refs) ||
				(this.hasDecommission &&
					this.$refs?.changeRequestInfo?.$refs &&
					isEmpty(this.computedEntity))
			) {
				return this.allFieldsName();
			}
			return {
				brand: () => (this.partner ? (this.partner?.brand ? true : false) : true),
				demoPartner: ({ itaPartner }) => (itaPartner ? !itaPartner : this.isPartnerFirstLook),
				waasPartner: ({ itaPartner }) => (itaPartner ? !itaPartner : this.isPartnerFirstLook),
				name: () => !this.partner,
				decommissionPartner: () => !this.showDialogDecommission,
				partnerAlias: () => !this.partner,
				partnerCategory: () => this.isPartnerFirstLook,
				connectedCar: ({ partnerCategory }) =>
					this.partner
						? false
						: partnerCategory?.name
						? this.PARTNER_CATEGORY.includes(partnerCategory.name)
						: true,
				subscriberOperationAllowed: () => !this.partner,
				billingIndicatorDefault: () => !this.partner,
				eventDispatchProfileId: () => !this.partner,
				mediationInfo: () => !this.partner,
				operatorId: () => !this.partner,
				suspendMRCValuesAllowed: ({ partnerCategory }) =>
					partnerCategory?.name ? this.PARTNER_CATEGORY.includes(partnerCategory.name) : true,
				iotDashBoardReportAllowed: ({ partnerCategory }) =>
					partnerCategory?.name ? this.PARTNER_CATEGORY.includes(partnerCategory.name) : true,
				itaPartner: ({ partnerCategory }) => {
					// if modify mode or Partner category was saved in payload => disable field
					if (!this.isPartnerFirstLook) {
						return false;
					}

					// if create mode and ITA_PARTNER_CATEGORY doesn't contain selected category => disable field
					return this.ITA_PARTNER_CATEGORY.includes(partnerCategory?.name);
				},
			};
		},
		dynamicDisableAndNullifyConfig() {
			return {
				networkBrandMapping: (entity) =>
					entity?.brands ? !isEmpty(entity.brands) : !isEmpty(entity.brand),
				usageNotificationUrl: (entity) => entity.sendUsageNotificationToPartner,
				renewalNotificationUrl: (entity) => entity.sendUsageNotificationToPartner,
			};
		},
		isModifyPartnerInfo() {
			return !isEmpty(this.partner?.id);
		},
		isPartnerFirstLook() {
			return this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.partnerCategory ||
				this.partner
				? false
				: true;
		},
		computedDefaultValues() {
			if (
				isEmpty(this.changeRequestInfo) &&
				isEmpty(this.changeRequestInfo.dufDir) &&
				isEmpty(this.changeRequestInfo.mufDir)
			) {
				return {
					dufDir: this.getDirValue('daily'),
					mufDir: this.getDirValue('monthly'),
				};
			}
			return null;
		},
	},
	watch: {
		step: {
			handler(nextStep, prevStep) {
				if (nextStep === 2) {
					if (this.hasDecommission) {
						this.disableAllFields = this.allFieldsName();
					}
					if (this.getIsIotcc) {
						this.disableAllFields = this.allFieldsName();
						this.$refs.changeRequestInfo.editFieldConfiguration(
							'decommissionPartner',
							'tooltipMessageCode',
							'formPartnerInfo.decommissionPartner',
							false
						);
					}
					if (this.getIsNapi) {
						this.$refs?.changeRequestInfo?.editFieldConfiguration(
							'partnerCategory',
							'restrictedItemList',
							[],
							false
						);
					}
					this.handleFormConfig(this.changeRequestInfo?.itaPartner);
				}

				if (nextStep === 2 && this.partner?.brand) {
					this.$refs.changeRequestInfo.fields.formRows
						.filter((formRow) => formRow.title === 'Brand')
						.forEach((formRowCol) => {
							if (formRowCol.name === 'brand') {
								formRowCol.formRowCols.forEach((formField) => {
									formField.formFields.forEach((field) => {
										if (field.text === 'Brand') {
											field.text = 'Add Brand/s';
										}
									});
								});
							}
						});
				}

				if (this.errorArray?.length && nextStep === 2) {
					if (!this.isModifyPartnerInfo) {
						const isInvalid = !this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)
							?.partnerCategory;

						this.$emit('validateCategory', isInvalid);
					}

					this.$refs.changeRequestInfo.$refs.observer?.validate();
				}

				if (nextStep === 1 || prevStep === 2) {
					// to do refactor, use getCurrentStep instead of input property
					this.$refs.changeRequestInfo.$refs.observer?.validate()?.then(() => {
						this.$refs.changeRequestInfo.$refs.observer?.validate()?.then((valid) => {
							this.$emit('validateEntityForm', valid);

							this.setDataToChangeRequest();
						});
					});
				}
				if (prevStep === 2 && this.partner?.itaPartner) {
					this.payload = this.payload ?? {};
					this.payload.itaPartner = true;
				}
			},
		},
		getSaveDraft(isSaveDraftAction) {
			if (isSaveDraftAction && this.getCurrentStep === 2) {
				this.setDataToChangeRequest(false);
			}
		},
	},
	mounted() {
		RepositoryFactory.get('repoPartnerFolderNames')
			.getAll()
			.then(({ data: foldersList }) => {
				this.parentFolderNameList = foldersList;
			});
	},
	methods: {
		allFieldsName() {
			let allFields = {};
			for (const [key, value] of Object.entries(this.$refs?.changeRequestInfo?.$refs)) {
				allFields[key] = () => false;
			}
			return {
				...allFields,
				decommissionDate: () => true,
				decommissionPartner: () => true,
			};
		},
		nextAllowedDate() {
			const today = this.$moment(new Date()).format(Formatters.DATE_FORMAT);

			if (!this.getIsIotcc) {
				this.disableAllFields = this.allFieldsName();
				this.$refs?.changeRequestInfo.$refs?.decommissionPartner?.[0]?.allowedDates(today);
			} else {
				this.$refs?.changeRequestInfo.$refs?.decommissionPartner?.[0]?.allowedDates(today, {
					billPeriodCloseDate: '25',
					billCycleRunDate: '25',
				});
			}

			let nextDate = this.$moment(
				this.$refs?.changeRequestInfo.$refs?.decommissionPartner?.[0]?.nextBillCycle
			)?.format(Formatters.DATE_FORMAT);

			if (
				nextDate &&
				Number(this.$moment(nextDate).format('D')) < Number(this.$moment(today).format('D'))
			) {
				nextDate = this.$moment(nextDate).add(1, 'M').format(Formatters.DATE_FORMAT);
			}
			const dateValue = this.$moment(nextDate)?.format(Formatters.DATE_FORMAT) || null;
			if (dateValue && dateValue !== 'Invalid date') {
				this.$refs.changeRequestInfo.simpleSetter('decommissionDate', dateValue);
				this.payload.decommissionDate = dateValue;
			}
		},
		checkDecommissionPayload() {
			return omit(this.computedEntity, ['decommissionPartner', 'decommissionDate', 'id']);
		},
		setDataToChangeRequest(isPostChangeRequest = true) {
			if (isEmpty(this.computedEntity)) {
				return;
			}
			const isDecommission = this.getChangeSetPayloadByAction(
				WIZARD_ACTIONS.UPSERT_PARTNER_DECOMMISSION
			)?.decommissionPartner;

			if (this.computedEntity?.decommissionPartner || this.computedEntity?.decommissionDate) {
				if (!isDecommission) {
					this.$store.dispatch('changeRequest/clearChangeSet');
				}
				this.updateDecommission(this.computedEntity, this.partner.id);
				return;
			} else {
				if (isDecommission) {
					this.$store.dispatch('changeRequest/clearChangeSet');
				}
			}

			const { id } = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};

			if (isEmpty(this.checkDecommissionPayload())) {
				return;
			}

			if (id) {
				this.updateChangeRequest(this.computedEntity, id, isPostChangeRequest);
				return;
			}

			if (this.isModifyPartnerInfo) {
				this.updateChangeRequest(this.computedEntity, this.partner.id, isPostChangeRequest);
				return;
			}
			generateUniqueId().then((id) =>
				this.updateChangeRequest(this.computedEntity, id, isPostChangeRequest)
			);
		},
		updateDecommission(entity, id) {
			const payload = { ...entity, id, basicAction: 'MODIFY' };
			if (!payload.hasOwnProperty('waasPartner') && !this.getCurrentPartner)
				payload.waasPartner = false;
			const action = {
				action: WIZARD_ACTIONS.UPSERT_PARTNER_DECOMMISSION,
				payload,
			};
			if (isEmpty(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER_DECOMMISSION))) {
				this.$store
					.dispatch('changeRequest/addToChangeSet', action)
					.then(() => this.postChangeRequest(entity));
			} else {
				if (
					!isEqual(
						this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER_DECOMMISSION),
						payload
					)
				) {
					this.$store
						.dispatch('changeRequest/updateChangeSetAction', action)
						.then(() => this.postChangeRequest(entity));
				}
			}
		},
		isSloConfigurationCamel() {
			const crPayloads = this.getActionsByName(WIZARD_ACTIONS.UPSERT_SLO);
			const isCamelSloInPayload = crPayloads?.some(({ offeringId }) => offeringId === CAMEL_SLO);

			return isCamelSloInPayload || !!this.getPartnerCamelSlo;
		},
		validateIotDashBoardReportAllowed(field, entity) {
			if (field === 'iotDashBoardReportAllowed') {
				if (entity?.iotDashBoardReportAllowed.includes(this.REPORT_IDS.NONE)) {
					this.$refs.changeRequestInfo.simpleSetter(field, [this.REPORT_IDS.NONE]);
					entity[field] = [this.REPORT_IDS.NONE];
					EventBus.$emit('global-warning', this.$t('app.label.tmo.NONE_REPORTS_SELECTED'));
				} else if (entity?.iotDashBoardReportAllowed.includes(this.REPORT_IDS.ALL)) {
					this.$refs.changeRequestInfo.simpleSetter(field, [this.REPORT_IDS.ALL]);
					entity[field] = [this.REPORT_IDS.ALL];
					EventBus.$emit('global-warning', this.$t('app.label.tmo.ALL_REPORTS_SELECTED'));
				}
			}
		},
		getDirValue(type) {
			if (this.parentFolderNameList && this.parentFolderNameList.length) {
				let name = this.parentFolderNameList.find((item) => item.id === type).name;
				if (name) {
					return name.replace(
						'<Partner Name>',
						this.getChangeRequest?.newPartnerName
							? this.getChangeRequest?.newPartnerName
							: '<Partner Name>'
					);
				}
			}
			return '';
		},
		handleEntityDelta({ entityDelta, formFieldValue }) {
			if (entityDelta?.[formFieldValue] !== this.changeRequestInfo?.[formFieldValue]) {
				this.updatedFieldsList.push(formFieldValue);
				this.validateIotDashBoardReportAllowed(formFieldValue, entityDelta);
				this.payload = cloneDeep(entityDelta);
				for (const [key, value] of Object.entries(this.payload)) {
					if (!this.updatedFieldsList.includes(key)) {
						delete this.payload[key];
					}
				}
			}
		},
		handleFormConfig(itaPartner) {
			const formRef = this.$refs.changeRequestInfo;

			const provisioningIndex = formRef.fields.formRows.findIndex(
				(x) => x.name === 'provisioningParameters'
			);
			const notificationIndex = formRef.fields.formRows.findIndex(
				(x) => x.name === 'notificationURLs'
			);
			const brandIndex = formRef.fields.formRows.findIndex((x) => x.name === 'brand');
			if (!this.provisioningParametersCols) {
				this.provisioningParametersCols = formRef.fields.formRows[provisioningIndex].formRowCols;
			}
			if (!this.notificationCols) {
				this.notificationCols = formRef.fields.formRows[notificationIndex].formRowCols;
			}
			if (!this.brandCols) {
				this.brandCols = formRef.fields.formRows[brandIndex].formRowCols;
			}
			formRef.fields.formRows[provisioningIndex].formRowCols = itaPartner
				? []
				: this.provisioningParametersCols;
			formRef.fields.formRows[provisioningIndex].hideIfEmpty = itaPartner;
			formRef.fields.formRows[notificationIndex].formRowCols = itaPartner
				? []
				: this.notificationCols;
			formRef.fields.formRows[notificationIndex].hideIfEmpty = itaPartner;
			formRef.fields.formRows[brandIndex].formRowCols = itaPartner ? [] : this.brandCols;
			formRef.fields.formRows[brandIndex].hideIfEmpty = itaPartner;
			const billingIndicatorListValue = itaPartner
				? '(value=="9152128169613609400")'
				: '(value!="9152128169613609400")';
			formRef.editFieldConfiguration(
				'billingIndicatorDefault',
				'filterExpression',
				billingIndicatorListValue,
				false
			);
		},
		handleEntityUpdated({ formFieldValue, entity }) {
			const formRef = this.$refs.changeRequestInfo;
			this.validateIotDashBoardReportAllowed(formFieldValue, entity);
			if (formFieldValue === 'itaPartner') {
				this.handleFormConfig(entity.itaPartner);
				if (entity.itaPartner) {
					formRef.simpleSetter('demoPartner', false);
					formRef.simpleSetter('waasPartner', false);
				} else {
					this.$store.dispatch('pricing/setITAType', null);
				}
			}
			if (['mufDir', 'dufDir'].includes(formFieldValue)) {
				this.showMufDufChangedWarning = true;
				EventBus.$emit('global-warning', this.$t('app.notification.BILLING_AND_TAX_MESSAGE'));
			}
			if (formFieldValue === 'name' && entity?.name) {
				formRef.simpleSetter('dufDir', this.getDirValue('daily'));
				formRef.simpleSetter('mufDir', this.getDirValue('monthly'));
			}
			if (formFieldValue === 'brand') {
				if (entity.brand.length === 0 && !this.getCurrentPartner) {
					entity.suppressBrandProvisioningBySystem = null;
				}
				entity['brand'] = entity?.brand?.map((el) => el.toUpperCase());
			}
			if (formFieldValue === 'suppressBrandProvisioningBySystem') {
				entity['suppressBrandProvisioningBySystem'] =
					entity?.suppressBrandProvisioningBySystem?.map((el) => el.toUpperCase());
			}
			if (formFieldValue === 'networkBrandMapping') {
				entity['networkBrandMapping'] = entity?.networkBrandMapping?.map((el) => el.toUpperCase());
			}

			if (formFieldValue === 'partnerCategory') {
				const nonAllowedCategory = this.PARTNER_CATEGORY.includes(entity.partnerCategory?.name);
				formRef.simpleSetter(
					'suspendMRCValuesAllowed',
					nonAllowedCategory ? [] : ['9133022406913941506']
				);
				formRef.simpleSetter(
					'iotDashBoardReportAllowed',
					nonAllowedCategory ? [] : ['9151947537713971971']
				);
				formRef.simpleSetter('connectedCar', nonAllowedCategory ? entity?.connectedCar : false);
			}
			if (formFieldValue === 'demoPartner' && entity?.demoPartner) {
				formRef.simpleSetter('ngpRequired', true);
				formRef.simpleSetter('billingIndicatorDefault', '9144533842313303503');
				formRef.simpleSetter('partnerCategory', { id: '9138799884813227315', name: 'M2M IoT' });
				formRef.simpleSetter('multilineSubscribers', 2500);
				formRef.simpleSetter('operatorId', 9000);
				formRef.simpleSetter('refillFunctionality', false);
				formRef.simpleSetter('apn', ['APN6=iot.tmowholesale', 'APN7=iot.tmowholesale.static']);
				formRef.simpleSetter('connectedCar', false);
				formRef.simpleSetter('dufDir', this.getDirValue('daily'));
				formRef.simpleSetter('mufDir', this.getDirValue('monthly'));
			}

			if (formFieldValue === 'partnerCategory' || formFieldValue === 'itaPartner') {
				const billingIndicatorListValue = this.entity?.itaPartner
					? '(value=="9152128169613609400")'
					: '(value!="9152128169613609400")';
				formRef.editFieldConfiguration(
					'billingIndicatorDefault',
					'filterExpression',
					billingIndicatorListValue,
					false
				);
				const billingIndicatorValue = this.entity?.itaPartner ? '9152128169613609400' : '';
				formRef.simpleSetter('billingIndicatorDefault', billingIndicatorValue);
			}

			if (!this.isModifyPartnerInfo) {
				const payloadPartnerCategory = this.getChangeSetPayloadByAction(
					WIZARD_ACTIONS.UPSERT_PARTNER
				)?.partnerCategory;
				const isInvalid = payloadPartnerCategory ? false : !!entity.partnerCategory;

				this.$emit('validateCategory', isInvalid);
			}

			this.entity = entity;
			if (formFieldValue === 'brand') {
				this.validateBrand();
			}

			if (formFieldValue === 'name') {
				this.isPartnerNameUpdated =
					this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)?.name !==
					entity[formFieldValue];
			}
			if (formFieldValue === 'decommissionPartner') {
				if (entity.decommissionPartner) {
					this.showDialogDecommission = true;
				} else {
					this.payload.decommissionDate = null;
					if (!this.getIsIotcc) {
						this.disableAllFields = null;
					}
				}
			}
		},
		dynamicNullifyFunction(field, action, entity, entityDelta, setter) {
			if (field.value === 'demoPartner' && !this.isModifyPartnerInfo && !entity?.demoPartner) {
				setter('billingIndicatorDefault', null);
				setter('multilineSubscribers', null);
				setter('operatorId', null);
				setter('refillFunctionality', false);
				setter('apn', null);
			}

			if (
				field.value === 'partnerCategory' &&
				!this.isModifyPartnerInfo &&
				!this.ITA_PARTNER_CATEGORY.includes(entity.partnerCategory?.name)
			) {
				setter('itaPartner', null);
			}
		},
		async updateChangeRequest(entity, id, isPostChangeRequest) {
			if (entity.itaPartner) {
				delete entity?.portOutValidation;
				delete entity?.portOutZIPValidation;
				delete entity?.zipRequired;
				delete entity?.ngpRequired;
				delete entity?.connectedCar;
				delete entity?.allowBlacklistedIMEIs;
				delete entity?.imeiBlackListValidation;
				delete entity?.refillFunctionality;
				delete entity?.notificationFormat;
				delete entity?.networkBrand;
			}
			if (
				entity?.hasOwnProperty('sendUsageNotificationToPartner') &&
				!entity.sendUsageNotificationToPartner
			) {
				entity.renewalNotificationUrl = null;
				entity.usageNotificationUrl = null;
			}
			const payload = { ...entity, id };
			if (!payload.hasOwnProperty('waasPartner') && !this.getCurrentPartner)
				payload.waasPartner = false;
			const action = {
				action: WIZARD_ACTIONS.UPSERT_PARTNER,
				payload,
			};
			await this.updateBrandInBillingTax();
			if (this.isBrandUpdated) {
				await this.updateQrList();
				await this.updateRevenueList();
			}
			if (this.isPartnerNameUpdated) {
				await this.updatePartnerNameInQrList();
				await this.updatePartnerNameInRevenueList();
			}
			if (isEmpty(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER))) {
				this.$store
					.dispatch('changeRequest/addToChangeSet', action)
					.then(() => isPostChangeRequest && this.postChangeRequest(entity));
			} else {
				if (!isEqual(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER), payload)) {
					this.$store
						.dispatch('changeRequest/updateChangeSetAction', action)
						.then(() => isPostChangeRequest && this.postChangeRequest(entity));
				}
			}
		},
		postChangeRequest(entity) {
			let changeRequest = cloneDeep(this.getChangeRequest);
			if (entity && !this.partner && entity.name !== changeRequest.newPartnerName) {
				changeRequest.newPartnerName = entity.name;
			}

			this.$store
				.dispatch('changeRequest/postChangeRequest', {
					id: changeRequest.id,
					entity: changeRequest,
				})
				.then(() => {
					this.$refs.changeRequestInfo?.handleResetEntityDelta();
					this.payload = null;
				});
		},
		validateBrand() {
			const existingMpg = cloneDeep(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_MPG));
			const existingBrps = cloneDeep(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_BRPS));
			const currentBrand = this.entity?.brand?.join(',').toLocaleLowerCase();
			const prevBrand = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER)
				?.brand?.join(',')
				.toLocaleLowerCase();
			if (
				(!isEmpty(existingMpg) || !isEmpty(existingBrps)) &&
				currentBrand !== prevBrand &&
				!this.isBrandUpdated
			) {
				this.showDialog = true;
			}
			if (currentBrand === prevBrand) {
				this.isBrandUpdated = false;
			}
		},
		proceed() {
			this.showDialog = false;
			this.isBrandUpdated = true;
		},
		async proceedDecommission() {
			this.nextAllowedDate();
			this.showDialogDecommission = false;
		},
		cancel() {
			const prevBrand = this.getChangeSetPayloadByAction('UPSERT_PARTNER').brand;
			this.$refs.changeRequestInfo.simpleSetter('brand', prevBrand);
			this.showDialog = false;
			this.isBrandUpdated = false;
		},
		cancelDecommission() {
			this.$refs.changeRequestInfo.simpleSetter('decommissionPartner', false);
			this.$refs.changeRequestInfo.simpleSetter('decommissionDate', null);
			this.payload.decommissionDate = null;
			this.payload.decommissionPartner = false;
			this.showDialogDecommission = false;
		},
		async updatePartnerNameInQrList() {
			const existingMpg = cloneDeep(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_MPG));
			if (!isEmpty(existingMpg)) {
				if (existingMpg?.mpgTerms?.[0]?.primaryPartner) {
					existingMpg.mpgTerms[0].primaryPartner.name = this.entity?.name;
				}
				existingMpg?.qrList?.[0].entities?.map((qr) => {
					if (qr.type === 'primary') {
						qr.partner.name = this.entity?.name;
					}
				});
				const payload = {
					...existingMpg,
				};
				this.isPartnerNameUpdated = false;
				await this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_MPG,
					payload,
				});
			}
		},
		async updatePartnerNameInRevenueList() {
			const existingBrpsList = cloneDeep(
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_BRPS)
			);
			if (existingBrpsList.length) {
				existingBrpsList.map(async (existingBrps) => {
					if (existingBrps?.brpsTerms?.[0]?.primaryPartner) {
						existingBrps.brpsTerms[0].primaryPartner.name = this.entity?.name;
					}
					existingBrps?.qrList?.[0].entities?.map((qr) => {
						qr.partner.name = this.entity?.name;
					});
					const payload = {
						...existingBrps,
					};
					this.isPartnerNameUpdated = false;
					await this.$store.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_BRPS,
						payload,
					});
				});
			}
		},
		async updateQrList() {
			const existingMpg = cloneDeep(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_MPG));
			if (!isEmpty(existingMpg)) {
				const qrList = existingMpg?.qrList?.[0]?.entities ?? [];
				const associatedPartner = qrList?.filter((item) => item.type === MPG_QR.ASSOCIATED);
				const primaryPartner = [];
				const { data: qrTypeList } = await RepositoryFactory.get(
					'repoMpgDictionaries'
				).getQrTypesByPartnerCategoryId(
					this.entity?.partnerCategory?.id,
					this.partner?.id,
					QR_TYPE.MPG
				);
				const { id } =
					this.getCurrentPartner ?? this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);

				const existingBrands = this.entity?.brands ?? [];
				const brand = [...this.entity?.brand, ...existingBrands];
				const deletedBrands = qrList?.filter((el) => el?.deleted);
				const updatedBrands = qrList?.filter((el) => el?.plansNames[0]?.id != MPG_QR.ALL);
				const brandList = cloneDeep(brand);
				brandList.push(MPG_QR.ALL);
				qrTypeList.map((qr) => {
					brandList.map((item) => {
						const updatedPricePlans = updatedBrands.find(
							(el) => el.qr.id === qr.id && item === el.brand
						)?.plansNames || [{ id: MPG_QR.ALL, name: MPG_QR.ALL }];
						const obj = {
							id: primaryPartner.length,
							partner: { id: id, name: this.entity.name },
							qr: qr,
							brand: item,
							plansNames: updatedPricePlans,
							deleted: !!deletedBrands.find((el) => el.qr.id === qr.id && item === el.brand),
							type: MPG_QR.PRIMARY,
						};
						primaryPartner.push(obj);
					});
				});
				this.qualifyingRevenueList = [...primaryPartner, ...associatedPartner];
				const payload = {
					...existingMpg,
					qrList: [{ entities: this.qualifyingRevenueList }],
				};
				await this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_MPG,
					payload,
				});
				this.isBrandUpdated = false;
			}
		},
		async updateRevenueList() {
			const existingBrpsList = cloneDeep(
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_BRPS)
			);
			if (existingBrpsList.length) {
				const { data: invoiceTypes } = await RepositoryFactory.get(
					'repoMpgDictionaries'
				).getInvoiceTypes('invoice-types');
				const { data: qrTypeList } = await RepositoryFactory.get(
					'repoMpgDictionaries'
				).getQrTypesByPartnerCategoryId(
					this.entity?.partnerCategory?.id,
					this.partner?.id,
					QR_TYPE.BRPS
				);
				const { id } =
					this.getCurrentPartner ?? this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
				const existingBrands = this.entity?.brands ?? [];
				const brand = [...this.entity?.brand, ...existingBrands];
				existingBrpsList.map(async (existingBrps) => {
					const qrList = existingBrps?.qrList?.[0]?.entities ?? [];
					let primaryPartner = [];
					const qrListWithExistingBrand = qrList.filter((x) => brand.includes(x.brand)) ?? [];
					if (qrListWithExistingBrand.length) primaryPartner = qrListWithExistingBrand;
					const qrListBrand = Array.from(new Set(qrList.flatMap((x) => x.brand)));
					const newBrandList = brand.filter((x) => !qrListBrand.includes(x));
					let brandList = cloneDeep(newBrandList);
					if (!brandList?.length && !qrListWithExistingBrand?.length)
						brandList = [BRPS_REVENUE.ALL];
					qrTypeList.map((qr) => {
						const types = invoiceTypes?.find((x) => x.id === qr.name?.split('-')[0].trim());
						brandList.map((item) => {
							const obj = {
								id: primaryPartner.length,
								partner: { id: id, name: this.entity.name },
								qr: qr,
								invoiceType: {
									id: types?.id ?? '',
									name: `${types?.id ?? ''} - ${types?.name ?? ''}`,
								},
								brand: item === BRPS_REVENUE.ALL ? '' : item,
								plansNames: [],
								deleted: false,
								type: MPG_QR.PRIMARY,
							};
							primaryPartner.push(obj);
						});
					});
					this.revenueList = [...primaryPartner];
					const payload = {
						...existingBrps,
						qrList: [{ entities: this.revenueList }],
					};
					await this.$store.dispatch('changeRequest/updateChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_BRPS,
						payload,
					});
				});
				this.isBrandUpdated = false;
			}
		},
		async updateBrandInBillingTax() {
			const billingPayload = cloneDeep(
				this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_BILLING_TAX)
			);
			const billingBrands = billingPayload?.brandShortNames?.split(';');
			if (billingBrands?.length) {
				const brands = this.entity?.brands ?? [];
				const existingBrands = [...brands, ...this.entity?.brand];
				billingBrands.map((brand) => {
					const brandName = brand.split(',')[1];
					if (!existingBrands.includes(brandName)) {
						const value = `${billingPayload[brandName]},${brandName}`;
						const brandShortName = billingPayload.brandShortNames.split(';');
						const index = brandShortName.indexOf(value);
						brandShortName.splice(index, 1);
						billingPayload.brandShortNames = brandShortName.join(';');
						delete billingPayload[brandName];
					}
				});
				await this.$store.dispatch('changeRequest/updateChangeSetAction', {
					action: WIZARD_ACTIONS.UPSERT_BILLING_TAX,
					payload: billingPayload,
				});
			}
		},
	},
};
</script>

<style scoped></style>
