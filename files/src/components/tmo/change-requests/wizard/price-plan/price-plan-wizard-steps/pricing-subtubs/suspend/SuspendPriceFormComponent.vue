<template>
	<div v-if="!hasSuspendDormancyFee && !hasSuspendDormancyFeeCheck">
		<suspend-price-form-create-mode-component
			v-if="mode === pricePlanMode.CREATE"
			ref="suspendPriceFormCreateMode"
			:input-entity="pricePlanSuspend"
			@delete="onDelete"
			details-fields-name="formPricePlanSuspend"
		/>

		<suspend-price-form-modify-mode-component
			v-else-if="mode === pricePlanMode.MODIFY"
			:price-plan-id="getPricePlanId"
			:input-entity="pricePlanSuspend"
			details-fields-name="formPricePlanSuspend"
		/>
	</div>
	<div v-else>
		<entity-banner
			class="mb-2"
			:banner-text="$t(`app.notification.FEE_TYPE_EXIST_ALERT`, { feeType: hasSuspendDormancyFee })"
			:icon="globalIcons.label.alert"
			:icon-color="'#FFB02E'"
			:banner-color="'#FFF4CC'"
			banner-width="100%"
		>
			<template v-slot:bannerText="{ text }">
				<span class="change-request-expansion-view tmo-typography-13px-regular">{{ text }}</span>
				<template v-if="hasSuspendDormancyFee">
					<a
						class="hyperlink change-request-expansion-view tmo-typography-13px-medium"
						@click="handleWizardNavigation()"
						>{{ $t('app.label.tmo.GO_TO_SUSPEND_DORMANCY_FEE') }}</a
					>
				</template>
			</template>
		</entity-banner>
	</div>
</template>

<script>
import {
	PRICE_PLAN_MODE,
	PRICE_PLAN_TYPE,
	SUSPEND_DORMANCY_CONFIGURATION_TYPE,
} from '@/utils/mixins/enums/price/pricePlansEnum';
import { mapGetters } from 'vuex';
import SuspendPriceFormModifyModeComponent from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/suspend/modify/SuspendPriceFormModifyModeComponent';
import SuspendPriceFormCreateModeComponent from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/suspend/create/SuspendPriceFormCreateModeComponent';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { cloneDeep } from 'lodash-es';
import EntityBanner from '@/components/commons/EntityBanner.vue';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

export default {
	name: 'SuspendPriceFormComponent',
	components: {
		SuspendPriceFormModifyModeComponent,
		SuspendPriceFormCreateModeComponent,
		EntityBanner,
	},
	props: {
		inputEntity: {
			type: Object,
		},
		hasDormancyFee: {
			type: Boolean,
		},
		hasSuspendDormancyFee: {
			type: String,
		},
		partner: {
			type: Object,
		},
	},
	data() {
		return {
			mode: PRICE_PLAN_MODE.CREATE,
			pricePlanMode: { ...PRICE_PLAN_MODE },
			pricePlanSuspend: null,
			hasSuspendDormancyFeeCheck: null,
		};
	},
	computed: {
		...mapGetters('pricing', ['getPricePlanId', 'isModifyPricePlan']),
		...mapGetters('changeRequest', ['getChangeSetPayloadByActionAndId']),
		computedPricePlanById() {
			return this.getChangeSetPayloadByActionAndId(
				this.getPricePlanId,
				WIZARD_ACTIONS.UPSERT_PRICE_PLAN
			);
		},
	},
	created() {
		if (this.partner?.id) {
			this.checkSuspendFee();
		}
		this.mode = this.isModifyPricePlan ? PRICE_PLAN_MODE.MODIFY : PRICE_PLAN_MODE.CREATE;

		const pricePlan = this.computedPricePlanById;

		if (pricePlan.suspend) {
			this.pricePlanSuspend = cloneDeep({
				suspendFees: pricePlan.suspend.suspendFees,
				category: pricePlan.suspend.category,
				codeTaxCategory: pricePlan.suspend.codeTaxCategory,
				validFrom: pricePlan.suspend.validFrom,
			});
		} else {
			this.pricePlanSuspend = {};
		}
	},
	methods: {
		onDelete() {
			this.pricePlanSuspend = {};
		},
		async checkSuspendFee() {
			const { data: data } = await RepositoryFactory.get(
				'repoSuspendFee'
			).checkSuspendFeeConfiguration(
				this.partner.id,
				SUSPEND_DORMANCY_CONFIGURATION_TYPE.PLAN_LEVEL_SUSPEND
			);

			const { data: dataDormancy } = await RepositoryFactory.get(
				'repoSuspendFee'
			).checkSuspendFeeConfiguration(this.partner.id, SUSPEND_DORMANCY_CONFIGURATION_TYPE.DORMANCY);

			const { data: dataSuspend } = await RepositoryFactory.get(
				'repoSuspendFee'
			).checkSuspendFeeConfiguration(
				this.partner.id,
				SUSPEND_DORMANCY_CONFIGURATION_TYPE.PARTNER_SUSPEND
			);
			this.hasSuspendDormancyFeeCheck =
				data?.canBeConfigured && dataDormancy?.canBeConfigured && dataSuspend?.canBeConfigured
					? null
					: dataDormancy?.canBeConfigured
					? PRICE_PLAN_TYPE.DORMANCY
					: dataSuspend?.canBeConfigured
					? PRICE_PLAN_TYPE.SUSPEND
					: null;
		},
		handleWizardNavigation() {
			this.$emit('navigateToSuspendDormancyFee');
		},
	},
};
</script>

<style scoped></style>
