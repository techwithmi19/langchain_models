<template>
	<div class="change-request-billing-tax-component">
		<tmo-progress-linear :loading="stepLoading"></tmo-progress-linear>

		<entity-form
			:key="uniqueKey"
			ref="billingTaxComponent"
			:action-override="actionOverride"
			:default-values="computedDefaultValues"
			:default-values-locked="false"
			:details-fields-name="detailsFieldsName"
			:dynamic-disable-and-nullify-config="dynamicDisableAndNullifyConfig"
			:dynamic-disabled-config="dynamicDisabledConfig"
			:dynamic-hide-and-nullify-config="hideNullifyConfig"
			:dynamic-hide-config="hideConfig"
			:dynamic-hide-function="dynamicHideFunction"
			:input-entity="entityData"
			:tab-restriction="TAB_RESTRICTION_BILLING"
			disable-actions
			@entity-updated-field="handleEntityUpdated"
		>
			<template
				v-slot:custom.defaultSuspendMRC="{
					label,
					disabled,
					readonly,
					errors,
					dense,
					outlined,
					filled,
					rounded,
					backgroundColor,
					setter,
					fieldBlur,
					simpleGetter,
					formField,
				}"
			>
				<entity-reference-field-autocomplete
					:value="simpleGetter('defaultSuspendMRC')"
					:items="defaultSuspendMRCValues"
					:label="label"
					:error-messages="errors"
					:dense="dense"
					:outlined="outlined"
					:filled="filled"
					:rounded="rounded"
					:background-color="backgroundColor"
					:disabled="disabled"
					hide-refresh
					return-object
					@input="setter(formField, $event)"
					@blur="fieldBlur(formField)"
				/>
			</template>
		</entity-form>
		<v-card class="d-flex flex-row align-center pa-3" elevation="0">
			<span class="overline ml-1 mr-3">
				{{ $t(`app.tab.tmo.TAX_EXEMPTION`) }}
			</span>
			<v-divider></v-divider>
		</v-card>
		<entity-data-table
			v-if="taxExemptionList?.length > 0"
			:auto-inject-actions="false"
			:entities="taxExemptionList"
			:tab-restriction="TAB_RESTRICTION_BILLING"
			class="mx-0"
			entity-headers-name="headersTaxExemption"
			hide-refresh-button
			non-version-actions
		/>
		<v-row>
			<v-col cols="4">
				<div v-if="attachmentFile" class="d-flex justify-space-between">
					<div class="change-request-billing-tax-component-download" @click="downloadFile">
						<v-icon>{{ 'mdi-file-outline' }}</v-icon>
						<span>{{ attachmentFile.name }}</span>
					</div>
					<div>
						<span class="mr-2">{{ attachmentFile.size }}</span>
						<v-icon
							:disabled="disabledDelete"
							class="change-request-billing-tax-component-delete-icon"
							@click="deleteAttachment"
							>{{ 'mdi-delete-outline' }}</v-icon
						>
					</div>
				</div>
				<div v-else class="d-flex flex-row">
					<v-col cols="11">
						<version-import-form-component
							:label="$t('app.files.UPLOAD_TAX_EXEMPTION')"
							:permission-key="TAX_UPLOAD"
							:tab-restriction="TAB_RESTRICTION_BILLING"
							accept=".csv"
							:disabled="hasLoading || isDisableActions || isTaxExemptionCreateCREnabled"
							hide-buttons
							@addedFile="addedFile"
							@import-error="cancelImportDialog"
						/>
					</v-col>
					<v-col cols="1" class="mt-4">
						<v-tooltip content-class="ma-0 pa-0" bottom max-width="500px">
							<template v-slot:activator="{ on }">
								<v-icon size="20" v-on="on">{{ globalIcons.label.info }}</v-icon>
							</template>
							<v-alert
								border="left"
								colored-border
								color="primary"
								class="text-justify body-2 ma-0 elevation-2"
							>
								<span>
									<p>
										{{ $t('app.files.TOOLTIP') }}
									</p>
								</span>
							</v-alert>
						</v-tooltip>
					</v-col>
				</div>
				<template v-if="showError && errorsMessages">
					<div v-for="(error, index) in errorsMessages" :key="index">
						<v-list-item v-if="error.message">
							<v-list-item-content>
								<entity-banner
									:banner-text="error.message"
									:icon="
										error.level === 'ERROR' ? globalIcons.result.alert : globalIcons.label.alert
									"
									:icon-color="error.level === 'ERROR' ? '#FF5260' : '#FFB02E'"
									:banner-color="error.level === 'ERROR' ? '#FFEAE9' : '#FFF4CC'"
								/>
							</v-list-item-content>
						</v-list-item>
					</div>
				</template>
				<v-banner
					v-if="hasExtraExemptionRecords"
					:icon="globalIcons.label.alert"
					:icon-color="'#FFB02E'"
					:banner-color="'#FFF4CC'"
					color="#FFF4CC"
					banner-width="100%"
					rounded
				>
					{{ $t('app.notification.ATTACH_FILE_INFO_SKIP_RECORDS') }}
				</v-banner>
				<v-banner
					v-if="!crTaxExemptionList && !showError"
					:icon="globalIcons.label.information"
					class="change-request-billing-tax-component-banner"
					color="#E1F0FE"
					rounded
				>
					{{ $t('app.notification.ATTACH_FILE_INFO') }}
				</v-banner>
			</v-col>
			<v-col cols="2" :class="{ 'mt-6': !taxExemptionList?.length }">
				<entity-secure-button
					text
					color="primary"
					icon-size="16"
					:loading="currentDownload === 'TAX_EXEMPTION_TEMPLATE'"
					:label="$t('app.buttonNames.tmo.TAX_EXEMPTION_TEMPLATE')"
					:content-class="'hyperlink-btn'"
					:icon-embedded="globalIcons.actions.download"
					:icon-tooltip-text="$t('app.tooltip.taxExemption.taxExemptionTemplateFile')"
					@click="handleFileDownload('TAX_EXEMPTION_TEMPLATE')"
				/>
			</v-col>
			<v-col cols="2" :class="{ 'mt-6': !taxExemptionList?.length }">
				<entity-secure-button
					text
					color="primary"
					icon-size="16"
					:loading="currentDownload === 'TAX_EXEMPTION_SAMPLE'"
					:label="$t('app.buttonNames.tmo.TAX_EXEMPTION_SAMPLE')"
					:content-class="'hyperlink-btn'"
					:icon-embedded="globalIcons.actions.download"
					:icon-tooltip-text="$t('app.tooltip.taxExemption.taxExemptionSampleFile')"
					@click="handleFileDownload('TAX_EXEMPTION_SAMPLE')"
				/>
			</v-col>
		</v-row>
	</div>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import VersionImportFormComponent from '@/components/versioning/components/VersionImportFormComponent';
import EntityDataTable from '@/components/commons/EntityDataTable';
import { generateUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import {
	SUSPEND_MRC_VALUES_ALLOWED,
	BILL_CYCLE_RUN_DATE_DEFAULT_VALUE,
	BILL_PERIOD_CLOSE_DATE_ID_DEFAULT_VALUE,
	BILLING_ADDRESS_LINE1_DEFAULT_VALUE,
	BILLING_ACCT_CCPC_DEFAULT_VALUE,
	BILLING_CITY_DEFAULT_VALUE,
	BILLING_ACCT_COMPANY_CODE_DEFAULT_VALUE,
	BILLING_JCODE_DEFAULT_VALUE,
	BILLING_ADDRESS_LINE4_DEFAULT_VALUE,
	BILLING_ZIP_CODE_DEFAULT_VALUE,
	BILLING_CONTACT_NUMBER_DEFAULT_VALUE,
	RATING_ADDRESS_LINE1_DEFAULT_VALUE,
	RATING_ACCT_CCPC_DEFAULT_VALUE,
	RATING_CITY_DEFAULT_VALUE,
	RATING_ACCT_COMPANY_CODE_DEFAULT_VALUE,
	RATING_JCODE_DEFAULT_VALUE,
	RATING_ADDRESS_LINE4_DEFAULT_VALUE,
	RATING_ZIPCODE_DEFAULT_VALUE,
	RATING_CONTACT_NUMBER_DEFAULT_VALUE,
} from '@/utils/mixins/enums/billing/billingTaxConstants';
import { isEmpty, isEqual, uniq, omit } from 'lodash-es';
import { mapGetters } from 'vuex';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import {
	PERMISSION_KEYS_ENUM,
	TAB_RESTRICTION_KEYS,
} from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import cloneDeep from 'lodash-es/cloneDeep';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import TmoProgressLinear from '@/components/commons/tmo/TmoProgressLinear.vue';
import { EventBus } from '@/plugins/event-bus';
import { ROLE_LIST } from '@/utils/mixins/enums/tmo/common-constants';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton.vue';
import moment from 'moment';
import EntityBanner from '@/components/commons/EntityBanner';
import { ROLE_ID_LIST } from '@/utils/mixins/enums/tmo/common-constants';

export default {
	name: 'ChangeRequestBillingTaxComponent',
	components: {
		TmoProgressLinear,
		EntityForm,
		VersionImportFormComponent,
		EntityDataTable,
		EntityReferenceFieldAutocomplete,
		EntitySecureButton,
		EntityBanner,
	},
	props: {
		partner: {
			type: Object,
		},
		step: {
			type: Number,
		},
	},
	data() {
		return {
			billingUpsert: {},
			billingTaxErrors: null,
			detailsFieldsName: 'formBillingTax',
			errorsMessages: [],
			billingAndTaxData: {},
			showError: false,
			attachmentFile: null,
			crTaxExemptionList: null,
			hasExtraExemptionRecords: false,
			partnerTaxExemptionList: null,
			parentDailyFolderName: null,
			parentFolderNameList: null,
			changesAppliedToForm: false,
			defaultSuspendMRCValues: [
				{ id: 'Y', name: 'Y' },
				{
					id: 'N',
					name: 'N',
				},
			],
			hideNullifyConfig: {
				ratingAddressLine1: (entity) => !entity?.sameAsBilling,
				ratingAddressLine2: (entity) => !entity?.sameAsBilling,
				ratingCity: (entity) => !entity?.sameAsBilling,
				ratingAddressLine4: (entity) => !entity?.sameAsBilling,
				ratingCountryName: (entity) => !entity?.sameAsBilling,
				ratingZipcode: (entity) => !entity?.sameAsBilling,
				actualBillDate: () => this.getSystemInfo?.billCylceEnabled === 'true',
				ratingContactNumber: (entity) => !entity?.sameAsBilling,
				ratingJcode: (entity) => !entity?.sameAsBilling,
				ratingAcctCCPC: (entity) => !entity?.sameAsBilling,
				ratingAcctCompanyCode: (entity) => !entity?.sameAsBilling,
				ratingAcctMrcSuspendThrDays: (entity) => entity?.delayedBilling,
				ratingAcctSuspendThrGPRS: (entity) => entity?.delayedBilling,
				ratingAcctSuspendThrMOU: (entity) => entity?.delayedBilling,
				ratingAcctSuspendThrSMS: (entity) => entity?.delayedBilling,
			},
			hideConfig: {
				ratingCountryName: (entity) => !entity?.sameAsBilling,
			},
			dynamicDisableAndNullifyConfig: {
				defaultSuspendMRC: (entity) => entity?.delayedBilling,
				mrc: (entity) => entity.usage,
			},
			uniqueKey: 0,
			partnerBilling: {},
			addressFields: [
				'AddressLine1',
				'AddressLine2',
				'City',
				'AddressLine4',
				'CountryName',
				'Zipcode',
				'ContactNumber',
				'Jcode',
				'AcctCCPC',
				'AcctCompanyCode',
			],
			TAB_RESTRICTION_BILLING: TAB_RESTRICTION_KEYS.BILLING_ACCOUNTING_TAX,
			TAX_UPLOAD: PERMISSION_KEYS_ENUM.TAX_UPLOAD,
			uniqueId: null,
			PARTNER_CATEGORY: ['M2M', 'M2M IoT', 'MVNO IoT', 'POS IoT'],
			fileLoading: false,
			billingPageDataLoading: false,
			currentDownload: null,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getActionsByName',
			'getChangeRequest',
			'getChangeSetPayloadByAction',
			'getChangeSetPayloadByActionAndId',
			'getCurrentPartner',
			'getSaveDraft',
			'getCurrentStep',
			'getPartnerBilling',
			'getChangeRequestLoading',
			'getPartnerBillingLoading',
			'getPartnerInfoLoading',
			'isDecommissionPartner',
			'isImsiRealTime',
			'isNotifyUrlRealTime',
		]),
		...mapGetters('config', ['getSystemInfo']),
		...mapGetters('loadingState', ['hasLoading']),
		...mapGetters('wizardState', ['getBillingErrors']),
		...mapGetters('dictionary', ['getDictionaryListValues']),
		...mapGetters('applicationState', ['getUser']),
		...mapGetters('permission', ['isUserAllowedToChangeField']),
		isITAPartner() {
			const partnerInfo = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};
			return (
				this.partner?.itaPartner || partnerInfo?.itaPartner || this.getCurrentPartner?.itaPartner
			);
		},
		get isDisableActions() {
			return this.isImsiRealTime || this.isDecommissionPartner;
		},
		isTaxExemptionCreateCREnabled() {
			const isTaxExemption = this.getSystemInfo?.toggleInfo?.toggleConfig?.find(
				(el) => el?.key === 'wizard.tax.exemption.team.create.cr.enabled'
			)?.value;
			const isTaxEnable = this.getSystemInfo?.toggleInfo?.toggleConfig?.find(
				(el) => el?.key === 'wizard.tax.user.create.cr.enabled'
			)?.value;
			let isCreatedByTaxUser = this.getChangeRequest?.createdByRole?.includes(
				ROLE_ID_LIST.PCW_TAX_USER
			);
			if (
				isTaxEnable &&
				!isTaxExemption &&
				(this.getUser?.isSuperUser || this.getUser?.isTaxUser)
			) {
				return false;
			} else if (this.getUser?.isSuperUser && isCreatedByTaxUser) {
				return true;
			} else if (isTaxExemption) {
				return this.getUser?.roleNames?.includes(ROLE_LIST.PCW_TAX_USER);
			} else {
				return this.getUser?.roleNames?.includes(ROLE_LIST.PCW_TAX_EXEMPTION);
			}
		},
		stepLoading() {
			const loading =
				this.getChangeRequestLoading ||
				this.getPartnerBillingLoading ||
				this.getPartnerInfoLoading ||
				this.fileLoading ||
				this.billingPageDataLoading;

			return this.getCurrentStep === 8 && loading;
		},
		slosSuspendMrcValues() {
			const allChars = this.getActionsByName(WIZARD_ACTIONS.UPSERT_CHAR);
			if (allChars && allChars.length) {
				return allChars
					.filter((el) => el.offeringCharacteristic.name === 'Suspend MRC Flag')
					.map((characteristic) => characteristic.defaultListValue);
			}
			return [];
		},
		errorArray() {
			return Array.from(this.getBillingErrors);
		},
		upsertPartner() {
			return this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER);
		},
		computedDefaultValues() {
			const partnerCategory = this.partner?.partnerCategory ?? this.upsertPartner?.partnerCategory;
			const nonAllowedCategory = this.PARTNER_CATEGORY.includes(partnerCategory?.name);
			if (this.upsertPartner.demoPartner) {
				return {
					billCycleRunDateId: BILL_CYCLE_RUN_DATE_DEFAULT_VALUE,
					billPeriodCloseDateId: BILL_PERIOD_CLOSE_DATE_ID_DEFAULT_VALUE,
					suspendMRCValuesAllowed:
						this.billingsuspendMRCValuesAllowedDefaultValue(nonAllowedCategory),
					usage: false,
					delayedBilling: this.partnerBilling
						? this.partnerBilling?.delayedBilling || false
						: this.billingAndTaxData?.delayedBilling || false,
					billingAddressLine1: BILLING_ADDRESS_LINE1_DEFAULT_VALUE,
					billingAcctCCPC: BILLING_ACCT_CCPC_DEFAULT_VALUE,
					billingCity: BILLING_CITY_DEFAULT_VALUE,
					billingAcctCompanyCode: BILLING_ACCT_COMPANY_CODE_DEFAULT_VALUE,
					billingJcode: BILLING_JCODE_DEFAULT_VALUE,
					billingAddressLine4: BILLING_ADDRESS_LINE4_DEFAULT_VALUE,
					billingZipcode: BILLING_ZIP_CODE_DEFAULT_VALUE,
					billingContactNumber: BILLING_CONTACT_NUMBER_DEFAULT_VALUE,
					ratingAddressLine1: RATING_ADDRESS_LINE1_DEFAULT_VALUE,
					ratingAcctCCPC: RATING_ACCT_CCPC_DEFAULT_VALUE,
					ratingCity: RATING_CITY_DEFAULT_VALUE,
					ratingAcctCompanyCode: RATING_ACCT_COMPANY_CODE_DEFAULT_VALUE,
					ratingJcode: RATING_JCODE_DEFAULT_VALUE,
					ratingAddressLine4: RATING_ADDRESS_LINE4_DEFAULT_VALUE,
					ratingZipcode: RATING_ZIPCODE_DEFAULT_VALUE,
					ratingContactNumber: RATING_CONTACT_NUMBER_DEFAULT_VALUE,
				};
			}

			return {
				suspendMRCValuesAllowed:
					this.billingsuspendMRCValuesAllowedDefaultValue(nonAllowedCategory),
				delayedBilling: !isEmpty(this.partnerBilling)
					? this.partnerBilling?.delayedBilling || false
					: this.billingAndTaxData?.delayedBilling || false,
			};
		},
		dynamicDisabledConfig() {
			const partnerCategory = this.PARTNER_CATEGORY;
			const partner = this.partner?.partnerCategory ?? this.upsertPartner?.partnerCategory;
			if (
				this.getUser?.roleNames?.includes('Notify URL Real-Time') &&
				this.isNotifyUrlRealTime &&
				this.isModifyBillingAndTax
			) {
				return {
					suspendMRCValuesAllowed: () => false,
					defaultSuspendMRC: () => false,
				};
			}
			return {
				delayedBilling: () => partnerCategory.includes(partner?.name),
				suspendMRCValuesAllowed: (entity) =>
					this.slosSuspendMrcValues.length
						? false
						: entity?.delayedBilling && partnerCategory.includes(partner?.name),
				billingCountryName: () => !this.partnerBilling?.id,
				ratingCountryName: () => !this.partnerBilling?.id,
				billCycleRunDateId: () => !this.partnerBilling?.id,
				billPeriodCloseDateId: () => !this.partnerBilling?.id,
				usage: () => !this.partnerBilling?.id,
				shortName: (entity) => !entity.usage,
			};
		},
		entityData() {
			return this.partnerBilling?.id || this.billingAndTaxData
				? { ...this.partnerBilling, ...this.billingAndTaxData }
				: {};
		},
		actionOverride() {
			return isEmpty(this.entityData) ? 'create' : 'edit';
		},
		formEntity() {
			return this.$refs.billingTaxComponent.entity;
		},
		isModifyBillingAndTax() {
			return !isEmpty(this.partnerBilling);
		},
		taxExemptionList() {
			if (this.crTaxExemptionList && this.partnerTaxExemptionList) {
				return this.crTaxExemptionList.concat(this.partnerTaxExemptionList);
			} else if (this.partnerTaxExemptionList) {
				return this.partnerTaxExemptionList;
			}
			return this.crTaxExemptionList;
		},
		disabledDelete() {
			const isPermitted = this.getUser?.permissions?.buttons?.includes(
				PERMISSION_KEYS_ENUM.TAX_UPLOAD
			);
			return !isPermitted || this.isDisableActions || this.isTaxExemptionCreateCREnabled;
		},
	},
	watch: {
		getPartnerBilling(newStep, oldStep) {
			if (!isEmpty(newStep) && this.step === 8) {
				this.handleMoveStep();
			}
		},
		step(newStep, oldStep) {
			if (newStep === 8) {
				this.handleMoveStep();
			}
			if (oldStep === 8) {
				this.setDataToChangeRequest();
			}
		},
		getSaveDraft(isSaveDraftAction) {
			if (isSaveDraftAction && this.getCurrentStep === 8) {
				this.setDataToChangeRequest(false);
			}
		},
		upsertPartner: {
			handler(newValue, oldValue) {
				if (isEqual(newValue?.brand, oldValue?.brand)) {
					return;
				}
				this.addDynamicFields();
			},
		},
	},
	mounted() {
		this.billingPageDataLoading = true;
		RepositoryFactory.get('repoPartnerFolderNames')
			.getAll()
			.then(({ data: foldersList }) => {
				this.parentFolderNameList = foldersList;
			})
			.finally(() => {
				this.billingPageDataLoading = false;
			});

		if (
			!this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_BILLING_TAX)?.id &&
			!this.isModifyBillingAndTax
		) {
			generateUniqueId().then((uniqueId) => {
				this.uniqueId = uniqueId;
			});
		}
		this.filterValuesBCRun();
	},
	methods: {
		handleMoveStep() {
			if (this.partner?.id && isEmpty(this.partnerBilling)) {
				this.fetch();
			} else {
				this.addDynamicFields();
			}
			if (this.errorArray?.length) {
				this.validateErrors();
			}

			this.billingAndTaxData = {
				...this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_BILLING_TAX),
			};

			if (this.isModifyBillingAndTax) {
				this.billingPageDataLoading = true;

				RepositoryFactory.get('repoPartnerTaxExemption')
					.getTableInformation(this.partner?.id)
					.then(({ data: tableData }) => {
						this.partnerTaxExemptionList = tableData.map((record) => {
							return {
								...record,
								taxAuthRBM: record.taxAuthRBMDesc
									? `${record.taxAuthRBM} (${record.taxAuthRBMDesc})`
									: +record.taxAuthRBM,
								taxAuthVertex: record.taxAuthVertexDesc
									? `${record.taxAuthVertex} (${record.taxAuthVertexDesc})`
									: +record.taxAuthVertex,
								taxType: record.taxTypeDesc
									? `${record.taxType} (${record.taxTypeDesc})`
									: +record.taxType,
							};
						});
					})
					.finally(() => {
						this.billingPageDataLoading = false;
					});
			}

			if (this.billingAndTaxData.taxExemtion) {
				this.billingPageDataLoading = true;

				RepositoryFactory.get('repoAttachment')
					.get(this.billingAndTaxData.taxExemtion)
					.then((response) => {
						this.showError = response.status !== 200;
						if (response.data) {
							this.attachmentFile = response.data;
							this.getTableData();
						}
					})
					.finally(() => {
						this.billingPageDataLoading = false;
					});
			}
			if (this.billingAndTaxData.brandShortNames) {
				this.billingAndTaxData.brandShortNames?.split(';').forEach((item) => {
					const brand = item?.split(',');
					this.billingAndTaxData[brand?.[1]?.toUpperCase()] = brand[0];
				});
			}
		},
		billingsuspendMRCValuesAllowedDefaultValue(nonAllowedCategory) {
			return !isEmpty(this.partnerBilling)
				? this.partnerBilling?.suspendMRCValuesAllowed
				: nonAllowedCategory &&
				  this.billingAndTaxData?.delayedBilling &&
				  !this.billingAndTaxData?.suspendMRCValuesAllowed &&
				  !this.setSloSuspendMRC().length
				? [SUSPEND_MRC_VALUES_ALLOWED.no, SUSPEND_MRC_VALUES_ALLOWED.yes]
				: this.billingAndTaxData?.suspendMRCValuesAllowed || this.setSloSuspendMRC();
		},
		setSloSuspendMRC() {
			const sloValues = [];
			this.slosSuspendMrcValues?.map((el) => {
				if (el.name === 'N' && !sloValues.includes(SUSPEND_MRC_VALUES_ALLOWED.no)) {
					sloValues.push(SUSPEND_MRC_VALUES_ALLOWED.no);
				}
				if (el.name === 'Y' && !sloValues.includes(SUSPEND_MRC_VALUES_ALLOWED.yes)) {
					sloValues.push(SUSPEND_MRC_VALUES_ALLOWED.yes);
				}
			});
			return sloValues;
		},
		setDataToChangeRequest(isPostChangeRequest = true) {
			if (!this.changesAppliedToForm) {
				return;
			}

			const { id } = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_BILLING_TAX) ?? {};

			if (id) {
				const entityDelta = this.isModifyBillingAndTax
					? this.$refs.billingTaxComponent.entityDelta
					: this.$refs.billingTaxComponent.entity;
				this.updateChangeRequest(entityDelta, id, isPostChangeRequest);
				return;
			}

			if (this.isModifyBillingAndTax) {
				const billingId = this.partnerBilling?.id ? this.partnerBilling?.id : this.partner?.id;
				this.updateChangeRequest(
					this.$refs.billingTaxComponent.entityDelta,
					billingId,
					isPostChangeRequest
				);
				return;
			}

			this.updateChangeRequest(
				this.$refs.billingTaxComponent.entity,
				this.uniqueId,
				isPostChangeRequest
			);
		},
		validateErrors() {
			this.$refs.billingTaxComponent.$refs?.observer?.validate().then((_) => {
				this.$refs.billingTaxComponent.$refs?.observer?.validate()?.then((valid) => {
					this.$emit('validateEntityForm', valid);
				});
			});
		},
		fetch() {
			this.partnerBilling = cloneDeep(this.getPartnerBilling);
			if (!isEmpty(this.partnerBilling)) {
				this.partnerBilling.mrc = !!this.partnerBilling?.brandSelectionValue
					?.toUpperCase()
					?.includes('MRC');
				this.partnerBilling.usage = !!this.partnerBilling?.brandSelectionValue
					?.toUpperCase()
					?.includes('USAGE');
				if (this.partnerBilling?.shortName?.includes(',')) {
					this.partnerBilling?.shortName?.split(';').forEach((brand) => {
						const splitBrand = brand?.split(',');
						this.partnerBilling[splitBrand[1]?.toUpperCase()] = splitBrand[0];
					});
					this.partnerBilling.oldShortName = this.partnerBilling?.shortName;
					this.partnerBilling.shortName = null;
				}
			}
			this.addDynamicFields();
		},
		addedFile(event) {
			this.showError = false;
			let file = new FormData();
			file.append('file', event);
			if (event) {
				this.$store.dispatch('loadingState/addLoading');
				this.fileLoading = true;
				const crType = this.isModifyBillingAndTax ? 'modify' : 'new';
				RepositoryFactory.get('repoAttachment')
					.addAttachment(
						this.getChangeRequest.id,
						file,
						'TAX_EXEMPTIONS',
						crType,
						this.getCurrentPartner?.rbmBillingAccountNbr
					)
					.then((response) => {
						if (response.data) {
							this.attachmentFile = response.data;
							this.getTableData();
						}
						this.$store.dispatch('loadingState/deleteLoading');
						this.changesAppliedToForm = true;
						this.showError = false;
						if (response?.data?.errors?.length) {
							this.errorsMessages = response?.data?.errors;
							this.showError = true;
						}
					})
					.catch((error) => {
						if (error.errors?.length > 0) {
							this.errorsMessages = error.errors;
						} else if (error.message) {
							this.errorsMessages = [{ message: error.message }];
						} else {
							this.errorsMessages = [{ message: this.$t('app.error.ATTACH_FILE_ERROR') }];
						}
						this.showError = true;
						this.$store.dispatch('loadingState/deleteLoading');
					})
					.finally(() => {
						this.fileLoading = false;
					});
			}
		},
		getTableData() {
			this.billingPageDataLoading = true;

			RepositoryFactory.get('repoAttachment')
				.getTableInformation(this.attachmentFile?.id)
				.then((response) => {
					const totalCount = response?.headers?.['x-total-count'];
					this.crTaxExemptionList = response.data.map((record) => {
						return {
							...record,
							taxAuthRBM: record.taxAuthRbmDesc
								? `${record.taxAuthRBM} (${record.taxAuthRbmDesc})`
								: +record.taxAuthRBM,
							taxAuthVertex: record.taxAuthVertexDesc
								? `${record.taxAuthVertex} (${record.taxAuthVertexDesc})`
								: +record.taxAuthVertex,
							taxType: record.taxTypeDesc
								? `${record.taxType} (${record.taxTypeDesc})`
								: +record.taxType,
						};
					});
					this.hasExtraExemptionRecords = totalCount && totalCount > this.crTaxExemptionList.length;
				})
				.finally(() => {
					this.billingPageDataLoading = false;
				});
		},
		cancelImportDialog() {
			this.showError = true;
		},
		downloadFile() {
			if (this.disabledDelete) return;
			this.billingPageDataLoading = true;

			RepositoryFactory.get('repoAttachment')
				.downloadAttachment(this.attachmentFile.id)
				.then((response) => {
					const url = window.URL.createObjectURL(new Blob([response.data]));
					const link = document.createElement('a');
					link.href = url;
					link.setAttribute('download', this.attachmentFile.name);
					document.body.appendChild(link);
					link.click();
				})
				.finally(() => {
					this.billingPageDataLoading = false;
				});
		},
		deleteAttachment() {
			this.billingPageDataLoading = true;

			RepositoryFactory.get('repoAttachment')
				.deleteAttachment(this.getChangeRequest.id, this.attachmentFile.id)
				.then(async (response) => {
					if (response.status === 200) {
						this.attachmentFile = null;
						this.crTaxExemptionList = null;
						this.hasExtraExemptionRecords = false;
						this.errorsMessages = [];
						await this.removeTaxExemption();
					}
				})
				.finally(() => {
					this.billingPageDataLoading = false;
				});
		},
		async removeTaxExemption() {
			const billingPayload = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_BILLING_TAX);
			const action = {
				action: WIZARD_ACTIONS.UPSERT_BILLING_TAX,
				payload: { ...billingPayload, taxExemtion: null },
			};
			await this.$store.dispatch('changeRequest/updateChangeSetAction', action);
			await this.$store.dispatch('changeRequest/postChangeRequest', {
				id: this.getChangeRequest.id,
				entity: this.getChangeRequest,
			});
			await this.$store.dispatch('changeRequest/fetchChangeRequestById', this.getChangeRequest.id);
		},
		updateChangeRequest(entity, id, isPostChangeRequest) {
			let payload = {
				...entity,
				id,
			};
			if (this.attachmentFile?.id) {
				payload = {
					...payload,
					taxExemtion: this.attachmentFile?.id,
				};
			}
			const brands = this.isModifyBillingAndTax
				? this.getChangeRequestBrands()
				: this.upsertPartner.brand;
			if (brands) {
				let brandShortNames = '';
				brands.forEach((brand, index) => {
					brand = entity[brand] ? brand : brand.toLocaleUpperCase();
					if (!this.partner?.brand?.includes(brand))
						brandShortNames += entity[brand]
							? `${entity[brand]?.toUpperCase()},${brand}${brands.length - 1 !== index ? ';' : ''}`
							: '';
					delete payload[brand];
					delete this.billingAndTaxData[brand];
				});
				if (
					this.upsertPartner?.brand?.length &&
					!isEqual(
						this.getBrandsSort(this.partnerBilling?.oldShortName),
						this.getBrandsSort(brandShortNames)
					)
				) {
					payload.brandShortNames = brandShortNames;
				}
			}
			if (this.isModifyBillingAndTax) {
				if (payload.brandShortNames) {
					const formEntity = this.$refs.billingTaxComponent.entity;
					payload.invByBrand =
						formEntity?.usage && formEntity?.mrc
							? 'MRC and Usage'
							: formEntity?.usage
							? 'Usage'
							: 'No';
				} else if (entity.usage === false) {
					payload.invByBrand = 'No';
				}
			} else {
				payload.invByBrand =
					entity.usage && entity.mrc ? 'MRC and Usage' : entity.usage ? 'Usage' : 'No';
			}

			if (!this.isModifyBillingAndTax) {
				if (this.formEntity?.sameAsBilling || payload?.sameAsBilling) {
					this.addressFields.forEach((key) => {
						if (entity[`billing${key}`]) {
							payload[`rating${key}`] = entity[`billing${key}`];
						} else {
							delete payload[`rating${key}`];
						}
					});
				}
				if (this.formEntity?.delayedBilling === false) {
					delete payload.ratingAcctMrcSuspendThrDays;
					delete payload.ratingAcctSuspendThrMOU;
					delete payload.ratingAcctSuspendThrGPRS;
					delete payload.ratingAcctSuspendThrSMS;
				}
			}
			if (this.isModifyBillingAndTax) {
				payload = {
					id: payload.id,
					...this.getUpdatedValues(this.partnerBilling, {
						...this.$refs.billingTaxComponent.entity,
						...payload,
					}),
				};
				if (!payload?.hasOwnProperty('billPeriodCloseDateId')) {
					delete payload.actualBillDate;
				}
			}
			if (isEmpty(omit(payload, ['id']))) {
				if (!isEmpty(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_BILLING_TAX)))
					this.$store.dispatch('changeRequest/deleteChangeSetAction', {
						action: WIZARD_ACTIONS.UPSERT_BILLING_TAX,
						id: payload?.id,
					});

				return;
			}
			const action = {
				action: WIZARD_ACTIONS.UPSERT_BILLING_TAX,
				payload,
			};
			payload.isEmptyShortName = payload.hasOwnProperty('shortName') && isEmpty(payload?.shortName);
			if (
				isEmpty(this.billingAndTaxData) &&
				isEmpty(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_BILLING_TAX))
			) {
				this.$store
					.dispatch('changeRequest/addToChangeSet', action)
					.then(() => isPostChangeRequest && this.postChangeRequest());
			} else {
				if (
					!isEqual(this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_BILLING_TAX), payload)
				) {
					if (this.isModifyBillingAndTax) {
						this.$store
							.dispatch('changeRequest/updateBillingAndTaxChangeSetAction', action)
							.then(() => isPostChangeRequest && this.postChangeRequest());
					} else {
						this.$store
							.dispatch('changeRequest/updateChangeSetAction', action)
							.then(() => isPostChangeRequest && this.postChangeRequest());
					}
				}
			}
		},
		getBrandsSort(brands) {
			let finalArray = [];
			brands?.split(';')?.forEach((brand) => {
				let brands = brand?.split(',').filter((el) => el.length);
				if (brands.length) {
					brands.forEach((el) => {
						finalArray.push(el);
					});
				}
			});
			return finalArray.sort();
		},
		getUpdatedValues(oldData, newData) {
			const payload = {};
			const data = uniq([...Object.keys(oldData), ...Object.keys(newData)]);
			for (const key of data) {
				if (!isEqual(this.checkValue(oldData, key), this.checkValue(newData, key))) {
					if (newData.hasOwnProperty(key)) {
						payload[key] = newData[key];
					}
				}
			}

			return payload;
		},
		checkValue(value, key) {
			const checkKeys = ['ratingContactNumber', 'billingAcctCCPC', 'billingContactNumber'];
			if (checkKeys.includes(key)) {
				return value[key]?.toString()?.replace(/\D/g, '');
			}
			return value[key];
		},
		postChangeRequest() {
			this.$store
				.dispatch('changeRequest/postChangeRequest', {
					id: this.getChangeRequest.id,
					entity: this.getChangeRequest,
				})
				.then(() => {
					this.billingAndTaxData = {};
					this.attachmentFile = null;
					this.crTaxExemptionList = null;
					this.hasExtraExemptionRecords = false;
				});
		},
		dynamicHideFunction(field, action, entity) {
			if (
				this.upsertPartner.brand?.length &&
				this.upsertPartner.brand.includes(field.value) &&
				!this.isModifyBillingAndTax
			) {
				return !entity.usage;
			}
		},
		addDynamicFields() {
			if (this.partnerBilling && this.partnerBilling?.invByBrand) {
				this.billingUpsert.usage = true;
			}
			if (!this.billingUpsert?.usage) {
				this.billingUpsert = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_BILLING_TAX);
			}
			let formFields = ConfigurationFactory.get(this.detailsFieldsName, 'ui');

			if (!this.partner?.brand && !this.isITAPartner) {
				const index = this.$refs.billingTaxComponent.fields.formRows.findIndex(
					(x) => x.title === 'Invoice by Brand'
				);
				this.$refs.billingTaxComponent.fields.formRows[index].formRowCols = [];
				this.$refs.billingTaxComponent.fields.formRows[index].hideIfEmpty = true;
			}

			formFields.formRows.forEach((formRow) => {
				if (
					formRow.title === 'Delayed Billing Parameters' ||
					formRow.name === 'brandShortName' ||
					formRow.title === 'Invoice by Brand'
				) {
					formRow.hidden = this.isITAPartner;
				}
				if (!formRow.title && formRow.formRowCols?.length) {
					formRow.formRowCols.forEach((formCol) => {
						formCol.formFields.forEach((formField) => {
							if (formField.value === 'delayedBilling' || formField.value === 'defaultSuspendMRC') {
								formField.hidden = this.isITAPartner;
							}
						});
					});
				}

				if (formRow.name === 'brandShortName') {
					formRow.formRowCols = [{ formFields: [] }, { formFields: [] }, { formFields: [] }];
					const changeRequestBrand = this.getChangeRequestBrands();
					if (changeRequestBrand) {
						changeRequestBrand.forEach((brand, index) => {
							let brandName = brand?.toUpperCase();
							formRow.formRowCols[index % 3].formFields.push({
								value: brandName,
								text: brandName,
								type: 'text-input',
								vee: 'required|max:5',
								defaultValue: null,
								serverValidationAction: 'UPSERT_BILLING_TAX',
								dynamic: true,
								isServerValidationByName: true,
								name: 'brandShortNames',
								tooltipMessageCode: 'formBillingAccountingTax.brandShortNames',
								alwaysDisabled:
									this.getSystemInfo?.oosRestriction === 'true' &&
									!this.isUserAllowedToChangeField(
										'formBillingTax',
										'shortName',
										null,
										this.TAB_RESTRICTION_BILLING
									)
										? true
										: this.billingUpsert?.usage || this.formEntity?.usage
										? this.partner?.brand?.some(
												(brand) => brand.toLowerCase() === brandName.toLowerCase()
										  )
										: true,
							});
						});
					}
				}
			});
			this.uniqueKey += 1;
			this.$nextTick().then(async () => {
				this.filterValuesBCRun();
			});
		},
		getChangeRequestBrands() {
			if (!isEmpty(this.upsertPartner?.brand)) {
				return this.getCurrentPartner?.brand
					? this.getCurrentPartner?.brand.concat(this.upsertPartner.brand)
					: this.upsertPartner.brand;
			}
			if (!isEmpty(this.getCurrentPartner?.brand)) {
				return this.getCurrentPartner.brand;
			}
			return null;
		},
		filterValuesBCRun() {
			if (!this.isModifyBillingAndTax) {
				const restrictedBillingCycle = this.getSystemInfo?.mwInfo?.restrictedBillingCycles;
				if (restrictedBillingCycle) {
					const filterString = restrictedBillingCycle.map((el) => `(value!="${el}")`).join(';');
					this.$refs?.billingTaxComponent.editFieldConfiguration(
						'billCycleRunDateId',
						'filterExpression',
						filterString,
						false
					);
				}
			}
			if (this.getSystemInfo?.billCylceEnabled === 'false') {
				const filterString =
					'(value!="9170642216713486500";value!="9153537325113732800";value!="9153537326113732800";value!="9153537327113732800")';
				this.$refs?.billingTaxComponent.editFieldConfiguration(
					'billPeriodCloseDateId',
					'filterExpression',
					filterString,
					false
				);
				this.$refs?.billingTaxComponent.editFieldConfiguration(
					'billPeriodCloseDateId',
					'tooltipMessageCode',
					'formBillingAccountingTax.billPeriodCloseDateIdForDisabledBillCycle',
					false
				);
			}
			if (this.getSystemInfo?.billCylceEnabled === 'true') {
				const filterString =
					'(value!="9151256592013716916";value!="9153537325113732800";value!="9153537326113732800";value!="9153537327113732800")';
				this.$refs?.billingTaxComponent.editFieldConfiguration(
					'billPeriodCloseDateId',
					'filterExpression',
					filterString,
					false
				);
			}
		},
		async handleEntityUpdated({ formFieldValue, entity }) {
			this.changesAppliedToForm = true;
			const formRef = this.$refs.billingTaxComponent;
			const partnerCategory = this.partner?.partnerCategory ?? this.upsertPartner?.partnerCategory;
			const nonAllowedCategory = this.PARTNER_CATEGORY.includes(partnerCategory?.name);

			if (
				formFieldValue === 'billPeriodCloseDateId' &&
				this.getSystemInfo?.billCylceEnabled === 'true'
			) {
				let actualBillDate = 0;
				if (entity['billPeriodCloseDateId'] !== '9170642216713486500') {
					actualBillDate = this.getDictionaryListValues('RequestedBillPeriodCloseDate')?.find(
						(x) => x.dictionaryValue === entity[formFieldValue]
					)?.text;
				}
				formRef.simpleSetter('actualBillDate', ++actualBillDate);
				const billCycleRunDate = this.getDictionaryListValues('RequestedBillCycleRunDate')?.find(
					(x) => x.text == actualBillDate
				)?.value;
				formRef.simpleSetter('billCycleRunDateId', billCycleRunDate);
			}

			if (formFieldValue === 'delayedBilling' && !entity[formFieldValue]) {
				formRef.simpleSetter('ratingAcctMrcSuspendThrDays', '');
				formRef.simpleSetter('ratingAcctSuspendThrGPRS', '');
				formRef.simpleSetter('ratingAcctSuspendThrMOU', '');
				formRef.simpleSetter('ratingAcctSuspendThrSMS', '');
			}

			if (formFieldValue === 'usage') {
				this.billingUpsert.usage = entity?.usage;
				const cols = formRef?.fields?.formRows?.filter((x) => x.name === 'brandShortName')[0]
					?.formRowCols;
				if (cols) {
					const partnerInfo = this.partner;
					cols.forEach((x) => {
						if (x.formFields?.length) {
							x.formFields.forEach((y) => {
								if (
									partnerInfo?.brand?.some(
										(brand) =>
											brand.toLowerCase() === y.text.toLowerCase() &&
											!isEmpty(this.billingAndTaxData[brand])
									)
								) {
									y.alwaysDisabled = true;
								} else {
									y.alwaysDisabled = !entity.usage;
								}
							});
						}
					});
				}
				formRef.simpleSetter('shortName', entity.usage ? null : entity.shortName);
			}

			if (formFieldValue === 'delayedBilling' && nonAllowedCategory) {
				if (!entity?.delayedBilling) {
					this.getActionsByName(WIZARD_ACTIONS.UPSERT_CHAR)
						.filter((item) => {
							return item?.offeringCharacteristic?.name === 'Suspend MRC Flag';
						})
						.map((el) => {
							this.$store.dispatch('changeRequest/deleteChangeSetAction', {
								action: WIZARD_ACTIONS.UPSERT_CHAR,
								id: el.id,
							});
						});
					formRef.simpleSetter('suspendMRCValuesAllowed', []);
				}
				if (entity?.delayedBilling && !this.slosSuspendMrcValues.length) {
					formRef.simpleSetter('suspendMRCValuesAllowed', [
						SUSPEND_MRC_VALUES_ALLOWED.yes,
						SUSPEND_MRC_VALUES_ALLOWED.no,
					]);
				}
			}

			let allBrands = this.partner?.brand ?? [];
			if (this.upsertPartner?.brand) {
				allBrands = [...allBrands, ...this.upsertPartner?.brand];
			}
			allBrands = allBrands?.map((brand) => brand?.toUpperCase());

			if (allBrands?.includes(formFieldValue)) {
				entity[formFieldValue] = entity[formFieldValue]?.toUpperCase();
			}

			if (
				(formFieldValue === 'billingContactNumber' || formFieldValue === 'ratingContactNumber') &&
				entity[formFieldValue]
			) {
				const identifier = formFieldValue.includes('billing') ? 'billing' : 'rating';

				const codes = await RepositoryFactory.get('repoCcpcCodes').getCustomCcpcCodes(
					entity[formFieldValue],
					partnerCategory?.id
				);

				if (codes.data) {
					formRef.simpleSetter(identifier + 'AcctCCPC', codes.data.ccpcCode.trim());
					formRef.simpleSetter(identifier + 'AcctCompanyCode', codes.data.companyCode.trim());
					return;
				}
				EventBus.$emit('global-warning', this.$t('app.label.tmo.UNKNOWN_NPA-NXX_CCPC_MATCH'));
			}
		},
		handleFileDownload(name) {
			this.currentDownload = name;
			let filename = name;
			RepositoryFactory.get('repoAttachment')
				.downloadTaxTemplate(name)
				.then((response) => {
					const disposition = response.headers['content-disposition'];
					const date = moment(response.headers?.['date']).format('MM-DD-YYYY');
					if (disposition && disposition.indexOf('attachment') !== -1) {
						const filenameRegex = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/;
						const matches = filenameRegex.exec(disposition);
						if (matches !== null && matches[1]) {
							filename = matches[1].replace(/['"]/g, '');
						}
					}
					filename = `${filename?.split('.')?.[0]} ${date}.${filename?.split('.')?.[1]}`;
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
		},
	},
};
</script>

<style lang="scss">
.change-request-billing-tax-component {
	&-banner {
		.theme--light.v-icon {
			color: #0068ff !important;
		}
	}
	&-error-banner {
		.theme--light.v-icon {
			color: #ff5260 !important;
		}
	}
	&-download {
		cursor: pointer;
		color: #0068ff;
		.v-icon {
			color: #0068ff;
		}
	}
}
</style>
