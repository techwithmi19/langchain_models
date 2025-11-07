import {
	SLO_PRICING_CONFIG,
	WIZARD_ENTITY_CONFIG,
	WIZARD_SLO_OFFERING_CONFIG,
} from '@/utils/mixins/enums/tmo/wizard-entity-config';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

export default {
	data() {
		return {
			steps: [
				{
					step: 1,
					title: this.$t('app.tab.tmo.CHANGE_REQUEST'),
					name: WIZARD_ENTITY_CONFIG.CHANGE_REQUEST,
					errorActions: [''],
					tabRestriction: TAB_RESTRICTION_KEYS.CHANGE_RESQUEST,
					rules: [
						() => {
							return this.changeRequestFormValid;
						},
					],
					complete: () => {
						return (
							this.changeRequestFormValid &&
							this.getChangeRequest.name &&
							this.getChangeRequest.plannedLaunchDate
						);
					},
				},
				{
					step: 2,
					title: this.$t('app.tab.tmo.INFO'),
					name: WIZARD_ENTITY_CONFIG.CHANGE_REQUEST_INFO,
					errorActions: [WIZARD_ACTIONS.UPSERT_PARTNER],
					tabRestriction: TAB_RESTRICTION_KEYS.INFO,
					rules: [
						() => {
							return (
								this.changeRequestInfoValid ||
								!this.getChangeRequest.changeSet.find(
									(changeSet) => changeSet.action === WIZARD_ACTIONS.UPSERT_PARTNER
								)
							);
						},
					],
					complete: () => {
						return (
							this.changeRequestInfoValid &&
							this.getChangeRequest.changeSet.find(
								(changeSet) => changeSet.action === WIZARD_ACTIONS.UPSERT_PARTNER
							)
						);
					},
				},
				{
					step: 3,
					title: this.$t('app.tab.tmo.IMSI_RANGES'),
					name: WIZARD_ENTITY_CONFIG.IMSI_RANGE,
					errorActions: [WIZARD_ACTIONS.UPSERT_IMSI],
					tabRestriction: TAB_RESTRICTION_KEYS.IMSI_RANGES,
					rules: [
						() => {
							return this.changeRequestImsiValid;
						},
					],
					complete: () => {
						return (
							this.changeRequestImsiValid &&
							this.getChangeRequest.changeSet.find(
								(changeSet) => changeSet.action === WIZARD_ACTIONS.UPSERT_IMSI
							)
						);
					},
				},
				{
					step: 4,
					title: this.$t('app.tab.tmo.OFFERINGS'),
					name: WIZARD_ENTITY_CONFIG.OFFERINGS,
					tabRestriction: TAB_RESTRICTION_KEYS.TLO_OFFERINGS,
					errorActions: [
						WIZARD_ACTIONS.UPSERT_TLO,
						WIZARD_ACTIONS.UPSERT_CHAR,
						WIZARD_ACTIONS.UPSERT_SLO,
						WIZARD_ACTIONS.UPSERT_EXCLUSIVE_SLO,
					],
					rules: [
						() => {
							return this.changeRequestOfferingsValid;
						},
					],
					complete: () => {
						return (
							this.changeRequestOfferingsValid &&
							this.getChangeRequest.changeSet.find(
								(changeSet) =>
									changeSet.action ===
									(WIZARD_ACTIONS.UPSERT_TLO ||
										WIZARD_ACTIONS.UPSERT_SLO ||
										WIZARD_ACTIONS.UPSERT_CHAR ||
										WIZARD_ACTIONS.UPSERT_EXCLUSIVE_SLO)
							)
						);
					},
				},
				{
					step: 5,
					title: this.$t('app.tab.tmo.PRICING'),
					name: WIZARD_ENTITY_CONFIG.PRICING,
					errorActions: [
						WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
						WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES,
						WIZARD_ACTIONS.UPSERT_DORMANCY_FEE,
						WIZARD_ACTIONS.UPSERT_BULK_ROAMING_RATES,
					],
					rules: [
						() => {
							return this.changeRequestPricingValid;
						},
					],
					complete: () => {
						return (
							this.changeRequestPricingValid &&
							this.getChangeRequest.changeSet.find((changeSet) =>
								[
									WIZARD_ACTIONS.UPSERT_PRICE_PLAN,
									WIZARD_ACTIONS.UPSERT_PRICE_PLAN_DATA_RATE,
									WIZARD_ACTIONS.UPSERT_PRICE_PLAN_VOICE_RATE,
									WIZARD_ACTIONS.UPSERT_PRICE_PLAN_SMS_RATE,
									WIZARD_ACTIONS.UPSERT_PRICE_PLAN_MMS_RATE,
									WIZARD_ACTIONS.UPSERT_PRICE_PLAN_MRC_RATE,
									WIZARD_ACTIONS.UPSERT_PRICE_PLAN_SUSPEND_RATE,
									WIZARD_ACTIONS.UPSERT_PRICE_PLAN_ACCESS_RATE,
									WIZARD_ACTIONS.UPSERT_SLO_PRICE_PLAN,
								].includes(changeSet.action)
							)
						);
					},
				},

				{
					step: 6,
					title: this.$t('app.tab.tmo.PROMOS_AND_DISCOUNTS'),
					name: WIZARD_ENTITY_CONFIG.PROMOTION_AND_DISCOUNT,
					tabRestriction: TAB_RESTRICTION_KEYS.PROMOS_AND_DISCOUNTS,
					errorActions: [WIZARD_ACTIONS.UPSERT_PROMOTION],
					rules: [
						() => {
							return this.changeRequestPromoValid;
						},
					],
					complete: () => {
						return (
							this.changeRequestPromoValid &&
							this.getChangeRequest.changeSet.find(
								(changeSet) => changeSet.action === WIZARD_ACTIONS.UPSERT_PROMOTION
							)
						);
					},
				},
				{
					step: 7,
					title: this.$t('app.tab.tmo.REPORTS'),
					name: WIZARD_ENTITY_CONFIG.REPORTS,
					errorActions: [WIZARD_ACTIONS.REPORTS],
					tabRestriction: TAB_RESTRICTION_KEYS.REPORTS,
					rules: [
						() => {
							return this.changeRequestReportValid;
						},
					],
					complete: () => {
						return (
							this.changeRequestReportValid &&
							this.getChangeRequest.changeSet.find(
								(changeSet) =>
									changeSet.action ===
									(WIZARD_ACTIONS.UPSERT_REPORT || WIZARD_ACTIONS.DELETE_REPORT)
							)
						);
					},
				},
				{
					step: 8,
					title: this.$t('app.tab.tmo.BILLING_ACCOUNTING_TAX'),
					name: WIZARD_ENTITY_CONFIG.BILLING_AND_TAX,
					errorActions: [WIZARD_ACTIONS.UPSERT_BILLING_TAX],
					tabRestriction: TAB_RESTRICTION_KEYS.BILLING_ACCOUNTING_TAX,
					rules: [
						() => {
							return this.changeRequestBillingValid;
						},
					],
					complete: () => {
						return (
							this.changeRequestBillingValid &&
							this.getChangeRequest.changeSet.find(
								(changeSet) =>
									changeSet.action ===
									(WIZARD_ACTIONS.UPSERT_BILLING_TAX ||
										WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES)
							)
						);
					},
				},
				{
					step: 9,
					title: this.$t('app.tab.tmo.MPG_TAB'),
					name: WIZARD_ENTITY_CONFIG.MPG,
					tabRestriction: TAB_RESTRICTION_KEYS.MPG_TAB,
					errorActions: [WIZARD_ACTIONS.UPSERT_MPG],
					rules: [
						() => {
							return this.changeRequestMPGValid;
						},
					],
					complete: () => {
						return (
							this.changeRequestMPGValid &&
							this.getChangeRequest.changeSet.find(
								(changeSet) => changeSet.action === WIZARD_ACTIONS.UPSERT_MPG
							)
						);
					},
				},
				{
					step: 10,
					title: this.$t('app.tab.tmo.BRPS_TAB'),
					name: WIZARD_ENTITY_CONFIG.BRPS,
					tabRestriction: TAB_RESTRICTION_KEYS.BRPS_TAB,
					errorActions: [WIZARD_ACTIONS.UPSERT_BRPS],
					rules: [
						() => {
							return this.changeRequestBRPSValid;
						},
					],
					complete: () => {
						return (
							this.changeRequestBRPSValid &&
							this.getChangeRequest.changeSet.find(
								(changeSet) => changeSet.action === WIZARD_ACTIONS.UPSERT_BRPS
							)
						);
					},
				},
				{
					step: 11,
					title: this.$t('app.tab.tmo.SUMMARY'),
					name: WIZARD_ENTITY_CONFIG.SUMMARY,
					rules: [
						() => {
							return !Object.entries(this.getAllErrors).some(
								(stepErrors) => stepErrors[1].length > 0
							);
						},
					],
				},
			],
			offeringSteps: [
				{
					step: 1,
					title: this.$t('app.tab.tmo.TLO_CONFIGURATION'),
					name: WIZARD_ENTITY_CONFIG.TLO_CONFIGURATION,
					tabRestriction: TAB_RESTRICTION_KEYS.TLO_CONFIGURATION,
					rules: [
						() => {
							return true;
						},
					],
				},
				{
					step: 2,
					title: this.$t('app.tab.tmo.TLO_CHARACTERISTICS'),
					name: WIZARD_ENTITY_CONFIG.TLO_CHARACTERISTICS,
					tabRestriction: TAB_RESTRICTION_KEYS.TLO_CHARACTERISTICS,
					rules: [
						() => {
							return true;
						},
					],
				},
				{
					step: 3,
					title: this.$t('app.tab.tmo.SLO_CONFIGURATION'),
					name: WIZARD_ENTITY_CONFIG.SLO_CONFIGURATION,
					tabRestriction: TAB_RESTRICTION_KEYS.TLO_OFFERINGS_SLO_CONFIGURATION,
					rules: [
						() => {
							return true;
						},
					],
				},
				{
					step: 4,
					title: this.$t('app.tab.tmo.BUSINESS_RULES'),
					name: WIZARD_ENTITY_CONFIG.BUSINESS_RULES,
					tabRestriction: TAB_RESTRICTION_KEYS.BUSINESS_RULES,
					rules: [
						() => {
							return true;
						},
					],
				},
			],
			slOfferingSteps: [
				{
					step: 1,
					title: this.$t('app.tab.tmo.SLO_CONFIGURATION'),
					name: WIZARD_SLO_OFFERING_CONFIG.SLO_OFFERING_CONFIGURATION,
					tabRestriction: TAB_RESTRICTION_KEYS.SLO_OFFERINGS_SLO_CONFIGURATION,
					rules: [
						() => {
							return true;
						},
					],
				},
				{
					step: 2,
					title: this.$t('app.tab.tmo.SLO_CHARACTERISTICS'),
					name: WIZARD_SLO_OFFERING_CONFIG.SLO_CHARACTERISTICS,
					tabRestriction: TAB_RESTRICTION_KEYS.SLO_CHARACTERISTICS,
					rules: [
						() => {
							return true;
						},
					],
				},
			],
			sloPricingSteps: [
				{
					step: 1,
					title: this.$t('app.tab.tmo.SLO_PRICING'),
					name: SLO_PRICING_CONFIG.SLO_PRICING_CONFIGURATION,
					tabRestriction: TAB_RESTRICTION_KEYS.SLO_PRICING,
					rules: [
						() => {
							return true;
						},
					],
				},
			],
			referenceNames: {
				CHANGE_REQUEST_WIZARD: 'changeRequestWizard',
				OFFERING_WIZARD: 'offeringWizard',
				PRICE_PLAN_WIZARD: 'pricePlanWizard',
				PRICE_PLAN: 'pricePlan',
				IMSI: 'imsi',
			},
		};
	},
};
