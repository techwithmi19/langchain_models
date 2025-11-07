<template>
	<entity-wizard
		ref="promosWizard"
		:steps="steps"
		pure
		:step="getCurrentStep"
		:disabled-next="disabledNextButton"
		@save="savePromotion"
		@create="savePromotion"
		@cancelClick="closePromosWizard"
		@changeStep="onChangeStep"
	>
		<template v-slot:promotionInformation="{ step }">
			<promotion-info-form-component
				:partner="partner"
				:promotion="promotion"
				:step="step"
				@disableNextButton="handleDisableNextButton"
			/>
		</template>
		<template v-slot:discountStructure="{ step }">
			<discount-structure-form-component :promotion="promotion" :step="step" />
		</template>
		<template v-slot:eligibilityRule="{ step }">
			<eligibility-rule-form-component :partner="partner" :promotion="promotion" :step="step" />
		</template>
		<template v-slot:chargeTypeRule="{ step }">
			<charge-type-rule-form-component
				:promotion="promotion"
				:partner="partner"
				:step="step"
				ref="form"
				@closePricePlanWizard="closePromosWizard"
				@navigateToDiscountStructure="navigateToDiscountStructure"
			/>
		</template>
	</entity-wizard>
</template>

<script>
import EntityWizard from '@/components/commons/EntityWizard';
import { PROMOS_CONFIG } from '@/utils/mixins/enums/tmo/wizard-entity-config';
import { isEmpty } from 'lodash-es';
import { mapGetters } from 'vuex';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import {
	PRICE_PLAN_CONFIGURATION_TYPE,
	PRICE_PLAN_ATTRIBUTES,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';

export default {
	name: 'ChangeRequestPromosWizard',
	components: {
		EntityWizard,
		PromotionInfoFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-promos-and-discounts/promos-and-discounts-wizard-steps/PromotionInfoFormComponent'
			),
		DiscountStructureFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-promos-and-discounts/promos-and-discounts-wizard-steps/DiscountStructureFormComponent'
			),
		EligibilityRuleFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-promos-and-discounts/promos-and-discounts-wizard-steps/EligibilityRuleFormComponent'
			),
		ChargeTypeRuleFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-promos-and-discounts/promos-and-discounts-wizard-steps/ChargeTypeRuleFormComponent'
			),
	},
	props: {
		partner: {
			type: Object,
		},
		promotion: {
			type: Object,
		},
	},
	data() {
		return {
			steps: [
				{
					step: 1,
					title: this.$t('app.tab.tmo.PROMOTION_INFO'),
					name: PROMOS_CONFIG.PROMOTION_INFORMATION,
					tabRestriction: TAB_RESTRICTION_KEYS.PROMOTION_INFO,
					rules: [
						() => {
							return true;
						},
					],
				},
				{
					step: 2,
					title: this.$t('app.tab.tmo.DISCOUNT_STRUCTURE'),
					name: PROMOS_CONFIG.DISCOUNT_STRUCTURE,
					tabRestriction: TAB_RESTRICTION_KEYS.DISCOUNT_STRUCTURE,
					rules: [
						() => {
							return true;
						},
					],
				},
				{
					step: 3,
					title: this.$t('app.tab.tmo.ELIGIBILITY_RULE'),
					name: PROMOS_CONFIG.ELIGIBILITY_RULE,
					tabRestriction: TAB_RESTRICTION_KEYS.ELIGIBILITY_RULE,
					rules: [
						() => {
							return true;
						},
					],
				},
				{
					step: 4,
					title: this.$t('app.tab.tmo.CHARGE_TYPE_RULE'),
					name: PROMOS_CONFIG.CHARGE_TYPE_RULE,
					tabRestriction: TAB_RESTRICTION_KEYS.CHARGE_TYPE_RULE,
					rules: [
						() => {
							return true;
						},
					],
				},
			],
			partnerPricePlan: null,
			ppaValues: [],
			disabledNextButton: false,
		};
	},
	computed: {
		...mapGetters('changeRequest', [
			'getCurrentPartner',
			'getChangeSetPayloadsByAction',
			'getChangeSetPayloadByAction',
			'getAllPricePlanPayloads',
			'getPartnerPricePlan',
		]),
		...mapGetters('promotion', ['getCurrentStep']),
		isModifyPartner() {
			return !isEmpty(this.getCurrentPartner);
		},
		isITAPartner() {
			const partnerInfo = this.getChangeSetPayloadByAction(WIZARD_ACTIONS.UPSERT_PARTNER) ?? {};
			return partnerInfo?.itaPartner || this.getCurrentPartner?.itaPartner;
		},
	},
	methods: {
		savePromotion() {
			const formRef = this.$refs.form;
			if (formRef) formRef.save();
			this.closePromosWizard();
		},
		handleDisableNextButton(disableNextAction) {
			this.disabledNextButton = disableNextAction;
		},
		closePromosWizard() {
			this.$emit('closeWizard');
		},
		navigateToDiscountStructure() {
			this.$store.dispatch('promotion/setCurrentStep', 2);
		},
		setStoreValues() {
			this.$store.dispatch('promotion/fetchPromotion');
			this.ppaValues = [];
			if (this.isModifyPartner) {
				if (this.getPartnerPricePlan && this.getPartnerPricePlan.length) {
					this.setPPAValues();
				} else {
					RepositoryFactory.get('repoPricePlans')
						.list({ parentId: this.partner.id })
						.then(async ({ data: pricePlans }) => {
							pricePlans = pricePlans?.map((item) => {
								return { ...item, name: item?.tariffDesc ?? item?.name };
							});
							await this.$store.dispatch('changeRequest/setPartnerPricePlan', pricePlans);
							this.setPPAValues();
						})
						.catch((error) => {
							EventBus.$emit('global-error', error);
						});
				}
			} else {
				this.newPricePlanPPAValues();
			}
		},
		setPPAValues() {
			let promises = [];
			if (!this.isITAPartner) {
				this.getPartnerPricePlan.forEach((eachPricePlan) => {
					if (
						eachPricePlan?.tariffName &&
						eachPricePlan.tariffName.split('||') &&
						eachPricePlan.tariffName.split('||').length
					) {
						promises.push(
							RepositoryFactory.get('repoPromotion').getProduct(
								eachPricePlan.tariffName.split('||')[1]?.trim()
							)
						);
					}
				});
				Promise.all(promises).then((promiseData) => {
					if (promiseData && promiseData.length) {
						promiseData.forEach((values) => {
							if (values.data && values.data.length) {
								this.ppaValues = [...this.ppaValues, ...values.data];
							}
						});
						this.ppaValues = this.ppaValues.filter((ppa, index) => {
							return this.ppaValues.indexOf(ppa) === index;
						});

						this.$store.dispatch('promotion/refreshProduct', this.ppaValues);
					}
					this.newPricePlanPPAValues();
				});
			} else {
				this.getPartnerPricePlan.forEach((eachPricePlan) => {
					this.ppaValues.push({
						id:
							eachPricePlan.penaltyFee == true || eachPricePlan.penaltyFee == 'T'
								? 'IMSI Penalty'
								: eachPricePlan.name,
						name:
							eachPricePlan.penaltTFee == true || eachPricePlan.penaltyFee == 'T'
								? 'IMSI Penalty'
								: eachPricePlan.name,
					});
				});

				this.ppaValues = this.ppaValues.filter((ppa, index) => {
					return this.ppaValues.indexOf(ppa) === index;
				});

				this.$store.dispatch('promotion/refreshProduct', this.ppaValues);
				this.newPricePlanPPAValues();
			}
		},
		newPricePlanPPAValues() {
			const otc = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_ONE_TIME_FEE) ?? {};
			if (otc && otc.length) {
				otc.forEach((item) => {
					const otcName = item?.configuration?.otcFee?.name;
					if (
						[
							'Activation Fee',
							'Port-In Fee',
							'Port-Out Fee',
							'Reactivation Fee',
							'Deactivation Fee',
							'eSIM Fee',
							'eSIM Platform Charge',
						].includes(otcName)
					) {
						this.ppaValues.push({
							id: otcName,
							name: otcName,
						});
					}
				});
			}

			const pricePlans = this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_PRICE_PLAN) ?? {};
			if (pricePlans && pricePlans.length) {
				pricePlans.forEach((eachPricePlan, index) => {
					if (eachPricePlan.hasOwnProperty('suspend')) {
						this.ppaValues.push({
							id: PRICE_PLAN_ATTRIBUTES.PRICING_STD_SUSPEND_MRC,
							name: 'STD-Suspend',
						});
					}

					if (eachPricePlan.hasOwnProperty('access')) {
						this.ppaValues.push({
							id: PRICE_PLAN_ATTRIBUTES.PRICING_ACCESS_MRC,
							name: 'Access Fee',
						});
					}
					if (
						eachPricePlan.hasOwnProperty('mrc') &&
						eachPricePlan?.mrc?.frequency === 'Monthly' &&
						eachPricePlan?.mrc?.pricingType === 'Non-Tiered' &&
						!this.isITAPartner
					) {
						this.ppaValues.push({ id: PRICE_PLAN_ATTRIBUTES.PRICING_MRC, name: 'STD-Recurring' });
					}

					if (this.isITAPartner) {
						this.ppaValues.push({
							id: eachPricePlan?.penaltyFee ? 'IMSI Penalty' : eachPricePlan.name,
							name: eachPricePlan?.penaltyFee ? 'IMSI Penalty' : eachPricePlan.name,
						});
					}

					if (eachPricePlan?.pricePlanType === PRICE_PLAN_CONFIGURATION_TYPE.ANNUAL_TYPE) {
						this.ppaValues.push({
							id: PRICE_PLAN_ATTRIBUTES.PRICING_MRC,
							name: 'Annual Recurring Charge',
						});
					}
				});
			}

			if (
				this.getChangeSetPayloadsByAction(WIZARD_ACTIONS.UPSERT_SUSPEND_FEE_ROAMING_RATES)?.length
			) {
				this.ppaValues.push({ id: PRICE_PLAN_ATTRIBUTES.PRICING_SUSPEND_MRC, name: 'Suspend' });
			}

			const upsertDormancyFee = this.getChangeSetPayloadsByAction(
				WIZARD_ACTIONS.UPSERT_DORMANCY_FEE
			);
			if (upsertDormancyFee?.length) {
				const name = upsertDormancyFee[0]?.pricing.id;
				this.ppaValues.push({ id: PRICE_PLAN_ATTRIBUTES.DORMANCY_FEE_MRC, name: name });
			}
			this.ppaValues = this.ppaValues.filter((ppa, index) => {
				return this.ppaValues.indexOf(ppa) === index;
			});

			this.$store.dispatch('promotion/refreshProduct', this.ppaValues);
		},
		onChangeStep({ nextStep, prevStep }) {
			this.$store.dispatch('promotion/setCurrentStep', nextStep);
		},
	},
	mounted() {
		this.setStoreValues();
	},
};
</script>

<style scoped></style>
