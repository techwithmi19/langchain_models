<template>
	<div class="tmo-data-price-component">
		<combined-units-form-modify-mode-component
			v-if="isModifyPricePlan"
			:input-entity="pricePlanCombinedUnits"
			:price-plan-id="getPricePlanId"
		/>

		<combined-units-form-create-mode-component
			v-else
			ref="createCombinedUnit"
			:input-entity="pricePlanCombinedUnits"
		/>
	</div>
</template>

<script lang="ts">
import { Component, Vue } from 'vue-property-decorator';
import CombinedUnitsFormCreateModeComponent from './create/CombinedUnitsFormCreateModeComponent.vue';
import CombinedUnitsFormModifyModeComponent from './modify/CombinedUnitsFormModifyModeComponent.vue';
import { namespace } from 'vuex-class';
import { WIZARD_ACTIONS } from '@/utils/mixins/enums/tmo/wizard-actions';
import { CombinedUnitsModel } from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/combinedUnits/CombinedUnits.model';
import { transformToCombinedUnitsModel } from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/combinedUnits/CombinedUnits.helper';

const pricing = namespace('pricing');
const changeRequest = namespace('changeRequest');

@Component({
	components: { CombinedUnitsFormCreateModeComponent, CombinedUnitsFormModifyModeComponent },
})
export default class CombinedUnitsFormComponent extends Vue {
	@pricing.Getter
	public isModifyPricePlan!: boolean;

	@pricing.Getter
	public getPricePlanId!: any;

	@changeRequest.Getter
	public getChangeSetPayloadByActionAndId!: any;

	public pricePlanCombinedUnits!: CombinedUnitsModel;

	get computedPricePlanById(): any {
		return this.getChangeSetPayloadByActionAndId(
			this.getPricePlanId,
			WIZARD_ACTIONS.UPSERT_PRICE_PLAN
		);
	}

	public resetEntityDelta() {
		const pricePlan = this.computedPricePlanById;

		if (pricePlan.combinedUnits) {
			this.pricePlanCombinedUnits = transformToCombinedUnitsModel({ ...pricePlan.combinedUnits });
		} else {
			this.pricePlanCombinedUnits = {};
		}
	}

	created() {
		this.resetEntityDelta();
	}
}
</script>

<style scoped></style>
