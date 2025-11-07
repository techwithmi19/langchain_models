import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { WIZARD_ENTITY_CONFIG } from '@/utils/mixins/enums/tmo/wizard-entity-config';
import { isEmpty } from 'lodash-es';
import WizardConfigurationMixin from './WizardConfigurationMixin';

export default {
	computed: {
		changeRequestWizardStepNames() {
			return this.steps.map((step) => step.errorActions);
		},
	},
	methods: {
		handleNavigateToCurrentStepByEntity(errorEntity) {
			const payload = this.getChangeSetPayloadByActionAndId(errorEntity.id, errorEntity.actionType);

			if (errorEntity.actionType === WIZARD_ACTIONS.UPSERT_IMSI && payload?.itaType) {
				this.changeStepByTabNameAndComponentReference(
					WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
					this.referenceNames.CHANGE_REQUEST_WIZARD
				);
				return;
			}

			this.changeStepByTabNameAndComponentReference(
				errorEntity.actionType,
				this.referenceNames.CHANGE_REQUEST_WIZARD
			);

			switch (errorEntity.actionType) {
				case WIZARD_ACTIONS.UPSERT_IMSI:
					this.initIMSIRangeValidation(payload);
					break;
				case WIZARD_ACTIONS.UPSERT_TLO:
					this.initOfferingValidation(payload, 'id', WIZARD_ENTITY_CONFIG.TLO_CONFIGURATION);
					break;
				case WIZARD_ACTIONS.UPSERT_CHAR:
					this.initOfferingValidation(
						payload,
						'parentId',
						WIZARD_ENTITY_CONFIG.TLO_CHARACTERISTICS
					);
					break;
				case WIZARD_ACTIONS.UPSERT_SLO:
					this.initOfferingValidation(
						payload,
						'parentProductOfferingId',
						WIZARD_ENTITY_CONFIG.SLO_CONFIGURATION
					);
					break;
				case WIZARD_ACTIONS.UPSERT_EXCLUSIVE_SLO:
					this.initSloOfferingValidation(payload, 'id');
					break;
				case WIZARD_ACTIONS.UPSERT_PRICE_PLAN:
					this.initPricePlanValidation(payload, errorEntity.propertyPath);
					break;
				case WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES:
					this.$refs.pricePlanForm.currentTab = 2;
					break;
				case WIZARD_ACTIONS.UPSERT_BULK_ROAMING_RATES:
					this.$refs.pricePlanForm.currentTab = 3;
					break;
				case WIZARD_ACTIONS.UPSERT_DORMANCY_FEE:
					this.$refs.pricePlanForm.currentTab = 3;
					break;
			}
		},

		initIMSIRangeValidation(payload) {
			if (isEmpty(payload)) return;

			this.$nextTick().then(() => {
				this.$refs.imsi.openEditRangeDialog(payload);
			});
		},

		initOfferingValidation(payload, attrName, stepName) {
			if (isEmpty(payload)) return;

			this.handleOpenOfferingWizard(payload[attrName]);
			this.$nextTick().then(() => {
				this.changeStepByTabNameAndComponentReference(
					stepName,
					this.referenceNames.OFFERING_WIZARD
				);
			});
		},

		initSloOfferingValidation(payload, attrName) {
			if (isEmpty(payload)) return;

			this.handleOpenSloOfferingWizard(payload[attrName]);
		},

		async initPricePlanValidation(payload, errorPropertyPath) {
			if (isEmpty(payload)) return;

			const { ratingAccoutNum, ratingAccountTariffID, tariffName, tariffDesc } = payload;
			await Promise.all([
				this.$store.dispatch('pricing/setPricePlanId', payload.id),
				this.$store.dispatch('pricing/setModifyPricePlan', payload.id.includes('-')),
				this.$store.dispatch('pricing/setPricePlanApiData', {
					ratingAccoutNum,
					ratingAccountTariffID,
					tariffName,
					tariffDesc,
				}),
				this.$refs.pricePlanForm.handleNavigateToPricePlanWizard(payload),
			]);
			let errorPropertyPathExtracted = errorPropertyPath.split('.')[0];
			switch (errorPropertyPathExtracted) {
				case 'name':
				case 'tloNames':
				case 'pricePlanDefaultedToTLOs':
				case 'invoiceLineItems':
				case 'billingProductFamily':
					this.$store.dispatch('pricing/setCurrentStep', 1);
					break;
				case 'mrcGLAllocation':
				case 'data':
				case 'voice':
				case 'sms':
				case 'daVoice':
				case 'irpData':
				case 'irpSms':
				case 'irpVoice':
				case 'ildVoice':
					this.$store.dispatch('pricing/setCurrentStep', 3);
					break;
				default:
					this.$store.dispatch('pricing/setCurrentStep', 2);
					break;
			}
		},

		changeStepByTabNameAndComponentReference(stepTabAction, reference) {
			const stepNumber =
				this.changeRequestWizardStepNames.findIndex((stepErrorActions) =>
					stepErrorActions?.includes(stepTabAction)
				) + 1;
			this.$store.dispatch('changeRequest/setCurrentStep', stepNumber);
		},
	},
};
