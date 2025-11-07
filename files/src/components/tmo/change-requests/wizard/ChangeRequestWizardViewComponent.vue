<template>
	<div class="tmo-change-request-wizard">
		<entity-wizard
			v-show="showMainWizard"
			ref="changeRequestWizard"
			:steps="computedSteps"
			:disabled-next="!this.changeRequestFormValid"
			:disabled-submit="checkTaxRole"
			:step="getCurrentStep"
			:summaryStep="summaryStep"
			:custom-tab-name="customTabName"
			pure
			@cancelClick="$router.push('/change-requests')"
			@submit="openChangeRequestPopup"
			@validate="handleValidateChangeRequest"
			@changeStep="onChangeStep"
		>
			<template v-slot:changeRequest="{ step }">
				<change-request-form-component
					:change-request="changeRequest"
					:partner="partner"
					:step="step"
					@validateEntityForm="validateChangeRequestForm"
				/>
			</template>
			<template v-slot:changeRequestInfo="{ step }">
				<change-request-info-form-component
					:partner="partner"
					:step="step"
					:loading="loading"
					@validateEntityForm="validateChangeRequestInfoForm"
					@validateCategory="validateInfoPartnerCategory"
				/>
			</template>
			<template v-slot:imsiRange="{ step }">
				<change-request-imsi-form-component
					ref="imsi"
					:change-request="changeRequest"
					:partner="partner"
					:step="step"
					@validateEntityForm="validateChangeRequestImsiForm"
				/>
			</template>
			<template v-slot:offerings="{ step }">
				<change-request-offering-tab-component
					ref="offer"
					:partner="partner"
					:step="step"
					@setCustomTabName="setCustomTabName"
					@openOfferingWizard="handleOpenOfferingWizard"
					@openSloOfferingWizard="handleOpenSloOfferingWizard"
					@validateEntityForm="validateChangeRequestOfferingForm"
				/>
			</template>
			<template v-slot:pricing="{ step }">
				<change-request-price-plan-form-component
					ref="pricePlanForm"
					:partner="partner"
					:step="step"
					@navigateToPricePlanWizard="openPricePlanWizard"
					@openSloPricingWizard="openSloPricingWizard"
					@allSlosPricePlan="allSlosPricePlan"
					@setCustomTabName="setCustomTabName"
					@navigateToOTC="navigateToOTC"
					@editOtc="editOtc"
					@existingOTCS="setExistingOTCS"
					@navigateToIrgPricingWizard="openIrgPricingWizard"
					@navigateToServiceFee="openServiceFeeWizard"
					@navigateToPlatformFee="openPlatformFeeWizard"
				/>
			</template>
			<template v-slot:promotionDiscounts="{ step }">
				<change-request-promos-and-discounts-component
					:partner="partner"
					ref="promos"
					:step="step"
					@handleEditPromotionEvent="setPromotionToBeEdited"
					@navigateToPromosWizard="openPromosWizard"
				/>
			</template>
			<template v-slot:reports="{ step }">
				<change-request-reports-view-component :partner="partner" :step="step" />
			</template>
			<template v-slot:billingTax="{ step }">
				<change-request-billing-tax-component
					:partner="partner"
					:step="step"
					@validateEntityForm="validateChangeRequestBillingTaxForm"
				/>
			</template>
			<template v-slot:mpg="{ step }">
				<ChangeRequestMPGFormComponent
					:partner="partner"
					:step="step"
					:mpgStep="mpgStep"
					@navigateToMpgWizard="openMpgWizard"
					@validateEntityForm="validateChangeRequestMPGForm"
				/>
			</template>
			<template v-slot:brps="{ step }">
				<ChangeRequestBrpsFormComponent
					:partner="partner"
					:step="step"
					:brpsStep="brpsStep"
					@navigateToBrpsWizard="openBrpsWizard"
					@validateEntityForm="validateChangeRequestBRPSForm"
				/>
			</template>
			<template v-slot:summary="{ step }">
				<change-request-expansion-view-component
					v-if="changeRequest"
					:step="step"
					:summaryStep="summaryStep"
					:change-request="changeRequest"
					:validation-errors="validationErrors"
					:price-default-values="priceDefaultValues"
					@navigateToCurrentStepByEntity="handleNavigateToCurrentStepByEntity"
				/>
			</template>
		</entity-wizard>
		<change-request-slo-offering-wizard
			v-if="offeringSloWizardOpened"
			ref="offeringSloWizard"
			:slo-offering="sloOffering"
			:slo-offering-id="activeSloOfferingId"
			@cancelClick="offeringSloWizardOpened = false"
			@sloOfferingWizardSave="handleSloOfferingWizardSave"
			@sloId="setCreatingSloOfferingId"
		/>
		<change-request-slo-pricing-wizard
			v-if="sloPricingWizardOpened"
			ref="sloPricingWizard"
			:slo-price-plan="sloPricePlan"
			:slos-price-plan="slosPricePlan"
			@cancelClick="sloPricingWizardOpened = false"
		/>
		<entity-wizard
			v-if="offeringWizardOpened"
			ref="offeringWizard"
			:steps="getOfferingSteps(offeringSteps)"
			:disabled-next="disabledNextButton"
			@save="handleOfferingWizardSave"
			@cancelClick="handleOfferingWizardClose"
		>
			<template v-slot:tloConfiguration="{ step }">
				<change-request-tlo-configuration-component
					ref="tloConfiguration"
					:change-request-id="changeRequest.id"
					:offering="offering"
					:offering-id="activeOfferingId"
					:step="step"
					:default-offering-modify="defaultOfferingModify"
					:partner="partner"
					@tloId="setCreatingOfferingId"
					@setTemplateCharacteristic="setTemplateCharacteristic"
					@setIdsCharacteristic="setIdsCharacteristic"
					@nextStepValidationChange="setValidateNext"
				/>
			</template>
			<template v-slot:tloCharacteristics="{ step }">
				<change-request-tlo-characteristics-component
					:template="offering?.involvements ? offering : selectedTemplate"
					:selected-offerings-id="selectedIds"
					:offering-id="activeOfferingId"
					:characteristic-mode="offering ? 'edit' : 'new'"
					:step="step"
					:partner="partner"
					:slo-config-data="sloConfigurationData"
					@nextStepValidationChange="setValidateNext"
				/>
			</template>
			<template v-slot:sloConfiguration="{ step }">
				<change-request-slo-configuration-component
					:change-request="changeRequest"
					:selected-template="selectedTemplate"
					:parent-id="activeOfferingId"
					:partner-slo-configuration-list="sloConfigurationData"
					:step="step"
					@sloList="updateSloList"
				/>
			</template>
			<template v-slot:businessRules="{ step }">
				<ChangeRequestTloBusinessRulesComponent
					:parent-id="activeOfferingId"
					:partner-slo-configuration-list="sloConfigurationData"
					:slo-list="sloList"
					:step="step"
				/>
			</template>
		</entity-wizard>
		<change-request-price-plan-wizard
			v-if="pricePlanWizardOpened"
			ref="pricePlanWizard"
			@closeWizard="pricePlanWizardOpened = false"
			@goToSuspendDormancyFee="goToSuspendDormancyFee"
		></change-request-price-plan-wizard>

		<ChangeRequestOTCWizard
			v-if="openOTCWizard"
			ref="pricePlan"
			@closeWizard="openOTCWizard = false"
			:partner="partner"
			:editOtcId="editOtcId"
			:editOtcName="editOtcName"
			:existingOTCS="existingOTCS"
		>
		</ChangeRequestOTCWizard>
		<ChangeRequestIrgPricingWizard
			v-if="irgPricingWizardOpened"
			:partner="partner"
			:editIrgPricing="editIrgPricing"
			@closeWizard="irgPricingWizardOpened = false"
		></ChangeRequestIrgPricingWizard>
		<ChangeRequestServiceFeeChargesWizard
			v-if="servicePricingWizardOpened"
			:partner="partner"
			:editServiceFeePricing="editServicePricing"
			@closeWizard="servicePricingWizardOpened = false"
		></ChangeRequestServiceFeeChargesWizard>
		<ChangeRequestPlaformFeeWizard
			v-if="platformFeePricingWizardOpened"
			:partner="partner"
			:editPlatformFeePricing="editPlatformFeePricing"
			@closeWizard="platformFeePricingWizardOpened = false"
		></ChangeRequestPlaformFeeWizard>
		<change-request-promos-wizard
			v-if="promosWizardOpened"
			:partner="partner"
			ref="promos"
			:promotion="promotionToBeEdited"
			@closeWizard="promosWizardOpened = false"
		></change-request-promos-wizard>
		<change-request-mpg-wizard
			v-if="mpgWizardOpened"
			:partner="partner"
			@mpgWizardSave="postChangeRequest"
			@closeWizard="mpgWizardOpened = false"
		></change-request-mpg-wizard>
		<change-request-brps-wizard
			v-if="brpsWizardOpened"
			@brpsWizardSave="postChangeRequest"
			@closeWizard="brpsWizardOpened = false"
		></change-request-brps-wizard>
		<entity-dialog
			v-if="showPopup"
			v-model="showPopup"
			:width="580"
			:title="computedTitle"
			@close="showPopup = false"
		>
			<div class="py-3 body-1">{{ computedMessage }}</div>
			<div class="d-flex justify-space-between">
				<v-btn class="mr-2" color="primary" @click="reviewWarnings">
					{{ reviewWarningsBtnLabel }}
				</v-btn>
				<v-btn class="mr-2" color="#353C4E" outlined @click="postChangeRequestAction">
					{{ submitBtnLabel }}
				</v-btn>
			</div>
		</entity-dialog>
		<template>
			<tmo-entity-simple-dialog
				:show-dialog="showDialog"
				:message="computedMessagePopup"
				button-name="continue"
				:title="computedTitlePopup"
				button-type="primary"
				@onOk="handleSubmitChangeRequest"
				@onCancel="cancelChangePopup"
			/>
		</template>
		<template>
			<tmo-entity-simple-dialog
				:show-dialog="showStepPopup"
				:title="$t('app.notification.CONFIRM_CHANGE_STEP')"
				:message="$t('app.notification.CONFIRM_PARTNER_CATEGORY')"
				button-name="continue"
				button-type="primary"
				@onOk="confirmStepPopup"
				@onCancel="cancelStep"
			/>
		</template>
	</div>
</template>

<script>
import EntityWizard from '@/components/commons/EntityWizard';
import WizardConfigurationMixin from '@/components/tmo/change-requests/mixins/WizardConfigurationMixin';
import WizardValidationNavigationMixin from '@/components/tmo/change-requests/mixins/WizardValidationNavigationMixin';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { USER_ROLES } from '@/utils/mixins/enums/permissions/userRoles';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import { WIZARD_ENTITY_CONFIG } from '@/utils/mixins/enums/tmo/wizard-entity-config';
import { isEmpty } from 'lodash-es';
import ChangeRequestPricePlanWizard from './price-plan/ChangeRequestPricePlanWizard';
import ChangeRequestOTCWizard from './price-plan/ChangeRequestPricePlanOTCWizard';
import TmoEntitySimpleDialog from '@/components/commons/tmo/TmoEntitySimpleDialog';
import EntityDialog from '@/components/commons/EntityDialog';
import ChangeRequestSloPricingWizard from '@/components/tmo/change-requests/wizard/price-plan/ChangeRequestSloPricingWizard';
import { CATEGORY_NAMES } from '@/utils/mixins/enums/tmo/change-request-constants';
import { WIZARD_IOTCC_ENTITY_CONFIG } from '@/utils/mixins/enums/tmo/wizard-entity-config';
import { ROLE_LIST } from '@/utils/mixins/enums/tmo/common-constants';

export default {
	name: 'ChangeRequestWizardViewComponent',
	components: {
		ChangeRequestSloPricingWizard,
		ChangeRequestPricePlanWizard,
		TmoEntitySimpleDialog,
		ChangeRequestOTCWizard,
		EntityWizard,
		EntityDialog,
		ChangeRequestServiceFeeChargesWizard: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-service-fee-charges/ChangeRequestServiceFeeChargesWizard.vue'
			),
		ChangeRequestPlaformFeeWizard: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-platform-fee-charges/ChangeRequestPlatformFeeWizard.vue'
			),
		ChangeRequestBrpsWizard: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-brps/ChangeRequestBrpsWizard.vue'
			),
		ChangeRequestReportsViewComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-reports/ChangeRequestReportsViewComponent'
			),
		ChangeRequestExpansionViewComponent: () =>
			import('@/components/tmo/change-requests/panels/ChangeRequestExpansionViewComponent'),
		ChangeRequestSloConfigurationComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-tlo/ChangeRequestSloConfigurationComponent'
			),
		ChangeRequestTloBusinessRulesComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-tlo/ChangeRequestTloBusinessRulesComponent'
			),
		ChangeRequestMPGFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-mpg/ChangeRequestMPGFormComponent'
			),
		ChangeRequestBrpsFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-brps/ChangeRequestBrpsFormComponent.vue'
			),
		ChangeRequestPricePlanFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/ChangeRequestPricePlanFormComponent'
			),
		ChangeRequestInfoFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-info/ChangeRequestInfoFormComponent'
			),
		ChangeRequestFormComponent: () =>
			import('@/components/tmo/change-requests/wizard/change-request/ChangeRequestFormComponent'),
		ChangeRequestImsiFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-imsi/ChangeRequestImsiFormComponent'
			),
		ChangeRequestOfferingTabComponent: () =>
			import('@/components/tmo/change-requests/wizard/offerings/ChangeRequestOfferingTabComponent'),
		ChangeRequestTloConfigurationComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-tlo/ChangeRequestTloConfigurationComponent'
			),
		ChangeRequestTloCharacteristicsComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-tlo/ChangeRequestTloCharacteristicsComponent'
			),
		ChangeRequestBillingTaxComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-billing-tax/ChangeRequestBillingTaxComponent'
			),
		ChangeRequestSloOfferingWizard: () =>
			import('@/components/tmo/change-requests/wizard/offerings/ChangeRequestSloOfferingWizard'),
		ChangeRequestPromosAndDiscountsComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-promos-and-discounts/ChangeRequestPromosAndDiscountsComponent'
			),
		ChangeRequestPromosWizard: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-promos-and-discounts/ChangeRequestPromosWizard'
			),
		ChangeRequestMpgWizard: () =>
			import('@/components/tmo/change-requests/wizard/change-request-mpg/ChangeRequestMpgWizard'),
		ChangeRequestIrgPricingWizard: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-irg-pricing/ChangeRequestIrgPricingWizard'
			),
	},
	mixins: [WizardConfigurationMixin, WizardValidationNavigationMixin],
	props: {
		changeRequest: {
			type: Object,
		},
		partner: {
			type: Object,
		},
		loading: {
			type: Boolean,
		},
	},
	data() {
		return {
			disabledNextButton: false,
			openOTCWizard: false,
			irgPricingWizardOpened: false,
			servicePricingWizardOpened: false,
			platformFeePricingWizardOpened: false,
			showStepPopup: false,
			confirmStep: false,
			validateDormancyFee: false,
			validateSuspendFee: false,
			nextStep: 0,
			changeRequestFormValid: true,
			changeRequestInfoValid: true,
			promotionToBeEdited: null,
			validateChangeRequestBillingTaxValid: true,
			validateChangeRequestImsiValid: true,
			validateChangeRequestOfferingValid: true,
			changeRequestImsiValid: true,
			changeRequestMPGValid: true,
			changeRequestBRPSValid: true,
			changeRequestOfferingsValid: true,
			changeRequestPricingValid: true,
			changeRequestPromoValid: true,
			changeRequestReportValid: true,
			changeRequestBillingValid: true,
			offeringWizardOpened: false,
			offeringSloWizardOpened: false,
			pricePlanWizardOpened: false,
			promosWizardOpened: false,
			sloPricingWizardOpened: false,
			mpgWizardOpened: false,
			brpsWizardOpened: false,
			offering: null,
			defaultOfferingModify: null,
			sloOffering: null,
			sloPricePlan: null,
			activeOfferingId: null,
			activeSloOfferingId: null,
			selectedTemplate: null,
			selectedIds: null,
			slosPricePlan: [],
			parentEntity: null,
			editOtcId: null,
			editOtcName: null,
			customTabName: null,
			editIrgPricing: null,
			editServicePricing: null,
			editPlatformFeePricing: null,
			existingOTCS: null,
			validationErrors: [],
			validationWarnings: [],
			sloList: [],
			showPopup: false,
			noOfWarings: 0,
			priceDefaultValues: [],
			tloCopyId: null,
			showDialog: false,
			sloConfigurationData: [],
			mpgStep: 9,
			brpsStep: 10,
			summaryStep: 11,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getChangeRequest',
			'getChangeSetPayloadByAction',
			'getChangeSetPayloadByActionAndId',
			'getCurrentStep',
		]),
		...mapGetters('wizardState', [
			'getInfoErrors',
			'getImsiErrors',
			'getMPGErrors',
			'getOfferingsErrors',
			'getPricingErrors',
			'getPromosErrors',
			'getReportsErrors',
			'getBillingErrors',
			'getAllErrors',
			'getBRPSErrors',
		]),
		...mapGetters('offerings', ['getOfferingById', 'getOfferings']),
		...mapGetters('permission', ['isEditLocked', 'getMainUserRole']),
		...mapGetters('config', ['getSystemInfo']),
		...mapGetters('applicationState', ['getUser']),
		showMainWizard() {
			return (
				!this.openOTCWizard &&
				!this.irgPricingWizardOpened &&
				!this.servicePricingWizardOpened &&
				!this.platformFeePricingWizardOpened &&
				!this.offeringWizardOpened &&
				!this.pricePlanWizardOpened &&
				!this.offeringSloWizardOpened &&
				!this.sloPricingWizardOpened &&
				!this.promosWizardOpened &&
				!this.mpgWizardOpened &&
				!this.brpsWizardOpened
			);
		},
		computedTitle() {
			return this.$t('app.label.CR_WARNINGS');
		},
		isBusinessAvailable() {
			return this.getSystemInfo?.acrEnabled === 'true';
		},
		computedTitlePopup() {
			return this.$t('app.label.CONFIRM_CR');
		},
		computedMessagePopup() {
			return this.$t('app.label.MESSAGE_CR_POPUP', {
				action: 'submit',
				name: this.changeRequest.name || null,
			});
		},
		computedMessage() {
			return this.$t('app.label.CR_WARNINGS_MESSAGE', {
				warningsCount: this.noOfWarings,
			});
		},
		computedSteps() {
			if (this.partner?.partnerCategory?.name === CATEGORY_NAMES.IOTCC) {
				const filteredSteps = this.steps.filter((step) =>
					Object.values(WIZARD_IOTCC_ENTITY_CONFIG).includes(step.name)
				);
				return filteredSteps.map((tab, index) => ({ ...tab, step: index + 1 }));
			}
			return this.steps;
		},
		reviewWarningsBtnLabel() {
			return this.$t('app.label.REVIEW_WARNINGS');
		},
		submitBtnLabel() {
			return this.$t('app.label.SUBMIT_WITH_OUT_REVIEWING');
		},
		checkTaxRole() {
			if (this.getUser?.roleNames?.includes(ROLE_LIST.PCW_TAX_EXEMPTION)) {
				return !this.getSystemInfo?.toggleInfo?.toggleConfig.find(
					(el) => el.key === 'wizard.tax.exemption.team.create.cr.enabled'
				)?.value;
			}

			if (this.getUser?.roleNames?.includes(ROLE_LIST.PCW_TAX_USER)) {
				return !this.getSystemInfo?.toggleInfo?.toggleConfig.find(
					(el) => el.key === 'wizard.tax.user.create.cr.enabled'
				)?.value;
			}
			return false;
		},
	},
	watch: {
		changeRequest: {
			handler(changeRequest) {
				if (changeRequest?.id) {
					this.fetchChangeRequestErrors(changeRequest.id).then(() => this.validateSteps());
				}
			},
		},
		computedSteps(steps) {
			this.mpgStep =
				steps.findIndex((step) => step.name === WIZARD_IOTCC_ENTITY_CONFIG.MPG) + 1 ?? 9;
			this.summaryStep =
				steps.findIndex((step) => step.name === WIZARD_IOTCC_ENTITY_CONFIG.SUMMARY) + 1 ?? 11;
		},
	},
	methods: {
		onChangeStep({ nextStep, prevStep }) {
			if (!this.loading) {
				if (
					prevStep === 1 &&
					(this.getMainUserRole?.id === USER_ROLES.WHSL_OPS ||
						this.getMainUserRole?.id === USER_ROLES.WHSL_OPS_DEPLOY) &&
					nextStep < this.mpgStep
				) {
					this.nextStep = this.mpgStep;
					this.$store.dispatch('changeRequest/setCurrentStep', this.mpgStep);
				} else if (
					prevStep === 1 &&
					(this.getMainUserRole?.id === USER_ROLES.WHSL_OPS ||
						this.getMainUserRole?.id === USER_ROLES.WHSL_OPS_DEPLOY) &&
					nextStep < this.brpsStep
				) {
					this.nextStep = this.brpsStep;
					this.$store.dispatch('changeRequest/setCurrentStep', this.brpsStep);
				} else {
					if (this.confirmStep) {
						this.showStepPopup = true;
						this.nextStep = nextStep;
					} else {
						this.$store.dispatch('changeRequest/setCurrentStep', nextStep);
					}
				}
			}
		},
		setValidateNext(valid) {
			this.disabledNextButton = !valid;
		},
		updateSloList(list) {
			this.sloList = list;
		},
		confirmStepPopup() {
			this.showStepPopup = false;
			this.$store.dispatch('changeRequest/setCurrentStep', this.nextStep);
			this.confirmStep = false;
		},
		validateInfoPartnerCategory(isInvalid) {
			this.confirmStep = isInvalid;
		},
		async fetchChangeRequestErrors(changeRequestId) {
			await this.$store.dispatch('wizardState/fetchChangeRequestErrors', changeRequestId);
		},
		validateSteps() {
			this.changeRequestInfoValid = !this.getInfoErrors.length;
			this.changeRequestImsiValid = !this.getImsiErrors.length;
			this.changeRequestMPGValid = !this.getMPGErrors.length;
			this.changeRequestOfferingsValid = !this.getOfferingsErrors.length;
			this.changeRequestPricingValid = !this.getPricingErrors.length;
			this.changeRequestPromoValid = !this.getPromosErrors.length;
			this.changeRequestReportValid = !this.getReportsErrors.length;
			this.changeRequestBillingValid = !this.getBillingErrors.length;
			this.changeRequestBRPSValid = !this.getBRPSErrors.length;
		},
		validateChangeRequestForm(valid) {
			this.changeRequestFormValid = valid;
		},
		validateChangeRequestInfoForm(valid) {
			this.changeRequestInfoValid = valid;
		},
		validateChangeRequestImsiForm(valid) {
			this.changeRequestImsiValid = valid;
		},
		validateChangeRequestMPGForm(valid) {
			this.changeRequestMPGValid = valid;
		},
		validateChangeRequestBRPSForm(valid) {
			this.changeRequestBRPSValid = valid;
		},
		validateChangeRequestOfferingForm(valid) {
			this.changeRequestOfferingsValid = valid;
		},
		validateChangeRequestBillingTaxForm(valid) {
			this.changeRequestBillingValid = valid;
		},
		async handleOpenOfferingWizard(id, tloCopyId, defaultOffering) {
			this.tloCopyId = tloCopyId;
			this.offering = null;
			this.defaultOfferingModify = defaultOffering;
			if (id) {
				const upsertTloPayload = this.getChangeSetPayloadByActionAndId(
					id,
					WIZARD_ACTIONS.UPSERT_TLO
				);

				this.setCreatingOfferingId(id);

				if (isEmpty(upsertTloPayload)) {
					this.$store.dispatch('changeRequest/fetchOffering', { id }).then((offer) => {
						this.offering = this.filterOfferingCharacteristicWithModifyPermission(offer);
					});
				} else if (upsertTloPayload && upsertTloPayload.templateId) {
					this.offering = upsertTloPayload;
				} else if (upsertTloPayload && upsertTloPayload.sourceObjectId) {
					this.$store
						.dispatch('changeRequest/fetchOffering', {
							id: upsertTloPayload.sourceObjectId,
							deltaData: upsertTloPayload,
						})
						.then((offer) => {
							this.offering = this.filterOfferingCharacteristicWithModifyPermission(offer);
						});
				} else {
					this.$store
						.dispatch('changeRequest/fetchOffering', { id, deltaData: upsertTloPayload })
						.then((offer) => {
							this.offering = this.filterOfferingCharacteristicWithModifyPermission(offer);
						});
				}
			}

			if (this.activeOfferingId && this.getOfferingById(this.activeOfferingId)) {
				this.sloConfigurationData = await this.fetchSloConfigurationData(this.activeOfferingId);
			}

			this.offeringWizardOpened = true;
		},

		async fetchSloConfigurationData(tloId) {
			const { data } = await RepositoryFactory.get('repoSLOConfiguration').list({
				parentId: tloId,
			});
			return data;
		},

		filterOfferingCharacteristicWithModifyPermission(offer) {
			if (offer?.involvements) {
				offer.involvements = offer.involvements.map((characteristic) => ({
					...characteristic,
					tooltipMessageCode:
						'formTLOCharacteristics.' + this.getTloConfigurationFieldTooltip(characteristic),
				}));
			}
			const modifiedOnlyInvolvements = offer?.involvements.filter((involvements) => {
				return involvements.displayOnWizardModify ? involvements.displayOnWizardModify : false;
			});
			return { ...offer, involvements: modifiedOnlyInvolvements };
		},
		setCreatingOfferingId(id) {
			this.activeOfferingId = id;
		},
		setTemplateCharacteristic(template) {
			this.selectedTemplate = template;
		},
		setCustomTabName(tabName) {
			this.customTabName = tabName;
		},
		setIdsCharacteristic(offeringsIds) {
			this.selectedIds = offeringsIds;
		},
		handleOpenSloOfferingWizard(id) {
			this.sloOffering = null;
			if (id) {
				const upsertSloPayload = this.getChangeSetPayloadByActionAndId(
					id,
					WIZARD_ACTIONS.UPSERT_EXCLUSIVE_SLO
				);
				this.setCreatingSloOfferingId(id);
				if (isEmpty(upsertSloPayload)) {
					this.$store.dispatch('changeRequest/fetchSloOffering', { id }).then((sloOffer) => {
						this.sloOffering = sloOffer;
					});
				} else if (upsertSloPayload && upsertSloPayload.templateId) {
					this.sloOffering = {
						...upsertSloPayload,
						templateId: { id: upsertSloPayload.templateId, name: upsertSloPayload.templateName },
					};
				} else if (upsertSloPayload && upsertSloPayload.sourceObjectId) {
					this.$store
						.dispatch('changeRequest/fetchSloOffering', { id: upsertSloPayload.sourceObjectId })
						.then((sloOffer) => {
							this.sloOffering = { ...sloOffer, ...upsertSloPayload };
						});
				} else {
					this.$store
						.dispatch('changeRequest/fetchSloOffering', { id, deltaData: upsertSloPayload })
						.then((sloOffer) => {
							this.sloOffering = sloOffer;
						});
				}
			}
			this.offeringSloWizardOpened = true;
		},
		setCreatingSloOfferingId(id) {
			this.activeSloOfferingId = id;
		},
		handleSloOfferingWizardSave() {
			this.handleSloOfferingWizardClose();
			this.postChangeRequest();
		},
		handleSloOfferingWizardClose() {
			this.activeSloOfferingId = null;
			this.offeringSloWizardOpened = false;
		},
		handleOfferingWizardSave() {
			this.handleOfferingWizardClose();
			this.postChangeRequest();
		},
		handleOfferingWizardClose() {
			this.activeOfferingId = null;
			this.selectedTemplate = null;
			this.offeringWizardOpened = false;
			this.sloConfigurationData = [];
		},
		openPricePlanWizard() {
			this.pricePlanWizardOpened = true;
		},
		openPromosWizard() {
			this.promosWizardOpened = true;
		},
		openBrpsWizard() {
			this.brpsWizardOpened = true;
		},
		openMpgWizard() {
			this.mpgWizardOpened = true;
		},
		setPromotionToBeEdited(entity) {
			this.promotionToBeEdited = entity;
		},
		openSloPricingWizard(entity) {
			this.sloPricePlan = entity;
			this.sloPricingWizardOpened = true;
		},
		navigateToOTC() {
			this.openOTCWizard = true;
		},
		editOtc(otc) {
			this.editOtcId = otc?.id;
			this.editOtcName = otc?.name;
		},
		setExistingOTCS(entity) {
			this.existingOTCS = entity;
		},
		allSlosPricePlan(entity) {
			this.slosPricePlan = entity;
		},
		openIrgPricingWizard(data) {
			this.irgPricingWizardOpened = true;
			this.editIrgPricing = data;
		},
		openServiceFeeWizard(data) {
			this.servicePricingWizardOpened = true;
			this.editServicePricing = data;
		},
		openPlatformFeeWizard(data) {
			this.platformFeePricingWizardOpened = true;
			this.editPlatformFeePricing = data;
		},
		postChangeRequest() {
			if (this.changeRequest.changeSet?.length && !this.isEditLocked) {
				this.$store.dispatch('changeRequest/postChangeRequest', {
					id: this.changeRequest.id,
					entity: this.getChangeRequest,
				});
			}
		},
		getOfferingSteps(steps) {
			if (this.isBusinessAvailable) {
				return steps;
			}
			return steps.filter((el) => el.name !== WIZARD_ENTITY_CONFIG.BUSINESS_RULES);
		},
		handleValidateChangeRequest() {
			if (this.changeRequest?.id) {
				RepositoryFactory.get('repoChangeRequestValidate')
					.validateChangeRequest(
						this.changeRequest.id,
						true,
						this.getSystemInfo?.crValidationTimeout
					)
					.then(({ data: validationErrors }) => {
						if (validationErrors && validationErrors.length) {
							if (validationErrors.find((el) => el.level === 'ERROR' || el.level === 'WARNING')) {
								this.validationErrors = validationErrors;
								window.scrollTo(0, 0);
							}
						} else {
							this.validationErrors = [];
							EventBus.$emit('global-success', this.$t('app.label.tmo.VALIDATION_SUCCESSFUL'));
						}
					})
					.catch((error) => {
						EventBus.$emit('global-errors', error);
					})
					.finally(() => {
						this.resetValidationLoading();
					});
			} else {
				this.resetValidationLoading();
			}
		},
		openChangeRequestPopup() {
			this.$refs.changeRequestWizard.loadingSubmit = false;
			this.showDialog = true;
		},
		cancelChangePopup() {
			this.showDialog = false;
			this.resetSubmitLoading();
		},
		cancelStep() {
			this.showStepPopup = false;
		},
		handleSubmitChangeRequest() {
			this.$refs.changeRequestWizard.loadingSubmit = true;
			this.showDialog = false;
			if (this.changeRequest && this.changeRequest.id) {
				RepositoryFactory.get('repoChangeRequestValidate')
					.validateChangeRequest(
						this.changeRequest.id,
						true,
						this.getSystemInfo?.crValidationTimeout
					)
					.then(({ data: validationErrors }) => {
						if (validationErrors && validationErrors.length) {
							if (validationErrors.find((el) => el.level === 'ERROR')) {
								this.validationErrors = validationErrors;
								window.scrollTo(0, 0);
								this.resetSubmitLoading();
								return;
							}
							if (validationErrors.every((el) => el.level === 'WARNING')) {
								this.validationWarnings = [...validationErrors];
								this.noOfWarings = this.validationWarnings.length;
								this.showPopup = true;
								return;
							}
							this.postChangeRequestAction();
						} else {
							this.postChangeRequestAction();
						}
					})
					.catch((error) => {
						EventBus.$emit('global-errors', error);
						this.resetSubmitLoading();
					});
			} else {
				this.resetSubmitLoading();
			}
		},
		resetSubmitLoading() {
			this.$refs.changeRequestWizard.disabled = false;
			this.$refs.changeRequestWizard.loadingSubmit = false;
		},
		resetValidationLoading() {
			this.$refs.changeRequestWizard.disabled = false;
			this.$refs.changeRequestWizard.loadingValidation = false;
		},
		postChangeRequestAction() {
			if (this.showPopup) this.showPopup = false;
			this.$store
				.dispatch('changeRequest/postChangeRequestAction', {
					action: 'submit',
					id: this.changeRequest.id,
				})
				.then(() => {
					this.$emit('submitChangeRequestSuccessfully', this.$route);
					this.$router.push({
						name: 'change-request-view',
						params: {
							id: this.changeRequest.id,
						},
					});
				})
				.catch((error) => {
					EventBus.$emit('global-errors', error);
				})
				.finally(() => {
					this.$refs.changeRequestWizard.disabled = false;
					this.$refs.changeRequestWizard.loadingSubmit = false;
				});
		},
		reviewWarnings() {
			this.showPopup = false;
			this.validationErrors = [...this.validationWarnings];
			window.scrollTo(0, 0);
			this.resetSubmitLoading();
		},
		goToSuspendDormancyFee() {
			this.pricePlanWizardOpened = false;
			this.$refs.pricePlanForm.currentTab = 0;
		},
		getTloConfigurationFieldTooltip(characteristic) {
			const splittedChars = characteristic?.name.split(' ');
			if (splittedChars.length) {
				return splittedChars[0].toLowerCase() + splittedChars.slice(1).join('');
			}
			return;
		},
	},
};
</script>

<style scoped></style>
