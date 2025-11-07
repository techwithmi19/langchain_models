<template>
	<access-price-form-create-mode-component
		v-if="mode === pricePlanMode.CREATE"
		ref="accessPriceFormCreateMode"
		:input-entity="pricePlanAccess"
		@delete="onDelete"
		details-fields-name="formPricePlanAccess"
	/>

	<access-price-form-modify-mode-component
		v-else-if="mode === pricePlanMode.MODIFY"
		:price-plan-id="getPricePlanId"
		:input-entity="pricePlanAccess"
		details-fields-name="formPricePlanAccess"
	/>
</template>

<script>
import { PRICE_PLAN_MODE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { mapGetters } from 'vuex';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { cloneDeep } from 'lodash-es';
import AccessPriceFormCreateModeComponent from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/access/create/AccessPriceFormCreateModeComponent';
import AccessPriceFormModifyModeComponent from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/access/modify/AccessPriceFormModifyModeComponent';

export default {
	name: 'AccessPriceFormComponent',
	components: {
		AccessPriceFormModifyModeComponent,
		AccessPriceFormCreateModeComponent,
	},
	props: {
		inputEntity: {
			type: Object,
		},
	},
	data() {
		return {
			mode: PRICE_PLAN_MODE.CREATE,
			pricePlanMode: { ...PRICE_PLAN_MODE },
			pricePlanAccess: null,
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
		this.mode = this.isModifyPricePlan ? PRICE_PLAN_MODE.MODIFY : PRICE_PLAN_MODE.CREATE;

		const pricePlan = this.computedPricePlanById;

		if (pricePlan.access) {
			this.pricePlanAccess = cloneDeep({
				accessFee: pricePlan.access.accessFee,
				category: pricePlan.access.category,
				codeTaxCategory: pricePlan.access.codeTaxCategory,
				validFrom: pricePlan.access.validFrom,
			});
		} else {
			this.pricePlanAccess = {};
		}
	},
	methods: {
		onDelete() {
			this.pricePlanAccess = {};
		},
	},
};
</script>

<style scoped></style>
