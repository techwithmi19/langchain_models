<template>
	<entity-wizard
		ref="pricePlanWizard"
		:steps="steps"
		pure
		:step="getCurrentStep"
		:disabled-next="hasLoading || hasLoadingPrice || isNextButtonDisable"
		:disabled-back="isNextButtonDisable"
		:disabled-save="isNextButtonDisable"
		:disabled-steps="isNextButtonDisable"
		:custom-tab-name="computedCustomTabName"
		:save-button-loading="saveButtonLoading"
		@save="savePricePlan"
		@create="savePricePlan"
		@cancelClick="closePricePlanWizard"
		@changeStep="onChangeStep"
	>
		<template v-slot:pricePlanConfiguration="{ step }">
			<price-plan-configuration-form-component
				:step="step"
				:partner-price-plan="partnerPricePlan"
				@disabledNext="disableNextButton"
			/>
		</template>
		<template v-slot:dailyRatingPrices="{ step }">
			<price-form-component-daily-rating
				ref="form"
				:step="step"
				:partner-price-plan="partnerPricePlan"
				@setCustomTabName="setCustomTabName"
				@disabledNext="disableNextButton"
			/>
		</template>
		<template v-slot:billingPricing="{ step }">
			<price-form-component-billing
				:step="step"
				:partner-price-plan="partnerPricePlan"
				@setCustomTabNameBilling="setCustomTabBilling"
				@handleSuspendDormancyLink="handleSuspendDormancyLink"
				@disabledNext="disableNextButton"
			/>
		</template>
	</entity-wizard>
</template>

<script>
import EntityWizard from '@/components/commons/EntityWizard';
import PricingWizardConfigurationMixin from '@/utils/mixins/PricingWizardConfigurationMixin';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';

export default {
	name: 'ChangeRequestPricePlanWizard',
	components: {
		EntityWizard,
		PriceFormComponentDailyRating: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/PriceFormComponentDailyRating'
			),
		PriceFormComponentBilling: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/PriceFormComponentBilling'
			),
		PricePlanConfigurationFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/PricePlanConfigurationFormComponent'
			),
	},
	mixins: [PricingWizardConfigurationMixin],
	data() {
		return {
			partnerPricePlan: null,
			saveButtonLoading: false,
			customTabName: null,
			customTabBilling: null,
			isNextButtonDisable: false,
		};
	},
	computed: {
		...mapGetters('pricing', [
			'getPricePlanId',
			'isModifyPricePlan',
			'getCurrentStep',
			'getPoolGroupRestricted',
		]),
		...mapGetters('loadingState', ['hasLoading', 'hasLoadingPrice']),

		computedCustomTabName() {
			let tabname;
			switch (this.getCurrentStep) {
				case 3:
					tabname = this.customTabName;
					break;

				case 2:
					tabname = this.customTabBilling;
					break;

				default:
					tabname = null;
					break;
			}
			return tabname;
		},
	},

	created() {
		if (this.isModifyPricePlan) this.fetchPricePlanByPartnerId();
	},
	methods: {
		async fetchPricePlanByPartnerId() {
			this.$store.commit('loadingState/addLoading');

			RepositoryFactory.get('repoPricePlanList')
				.get(this.getPricePlanId)
				.then(async ({ data }) => {
					data.data = data.data?.toFixed(1);
					data.voice = data.voice?.toFixed(1);
					data.sms = data.sms?.toFixed(1);
					this.partnerPricePlan = data;
					await this.$store.dispatch('pricePlans/setPenaltyFee', data?.penaltyFee ? 'T' : 'F');
					await this.$store.dispatch('pricePlans/setIsConfigureDataOnly', data?.configureDataOnly);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => this.$store.commit('loadingState/deleteLoading'));
		},
		savePricePlan() {
			const formRef = this.$refs.form;

			if (formRef) {
				this.saveButtonLoading = true;
				formRef.updateChangeRequest();
			}
			this.closePricePlanWizard();
		},
		closePricePlanWizard() {
			this.$store.dispatch('pricing/setPoolGroupRestricted', false);
			this.$store.commit('pricing/removePricePlanData');
			this.$emit('closeWizard');
			this.saveButtonLoading = false;
		},
		onChangeStep({ nextStep, prevStep }) {
			this.$store.dispatch('pricing/setCurrentStep', nextStep);
		},
		setCustomTabName(tab) {
			this.customTabName = tab;
		},
		setCustomTabBilling(tab) {
			this.customTabBilling = tab;
		},
		handleSuspendDormancyLink() {
			this.$store.commit('pricing/removePricePlanData');
			this.$emit('goToSuspendDormancyFee');
			this.saveButtonLoading = false;
		},
		disableNextButton(value) {
			this.isNextButtonDisable = this.getPoolGroupRestricted || value;
		},
	},
};
</script>

<style scoped></style>
