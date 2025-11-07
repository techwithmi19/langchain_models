<template>
	<div class="tmo-ir-voice-price-component">
		<intl-roaming-price-form-modify-mode-component
			ref="intl"
			v-if="isModifyPricePlan"
			:intlEventType="intlEventType"
			:is-mid-cycle-rerates="isMidCycleRerates"
			:tab-restriction="tabRestriction"
			:active="checkPermission"
		/>
		<intl-roaming-price-form-create-mode-component
			v-else
			ref="createIntlRoamingEvent"
			:intlEventType="intlEventType"
			:tab-restriction="tabRestriction"
			:active="checkPermission"
		/>
	</div>
</template>
<script lang="ts">
import { Component, Prop, Vue } from 'vue-property-decorator';
import IntlRoamingPriceFormModifyModeComponent from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/international-roaming/modify/IntlRoamingPriceFormModifyModeComponent.vue';
import IntlRoamingPriceFormCreateModeComponent from '@/components/tmo/change-requests/wizard/price-plan/price-plan-wizard-steps/pricing-subtubs/international-roaming/create/IntlRoamingPriceFormCreateModeComponent.vue';
import { namespace } from 'vuex-class';
import { PERMISSION_KEYS_ENUM } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

const pricing = namespace('pricing');
const user = namespace('applicationState');

@Component({
	components: {
		IntlRoamingPriceFormCreateModeComponent,
		IntlRoamingPriceFormModifyModeComponent,
	},
})
export default class IntlRoamingPriceFormComponent extends Vue {
	@pricing.Getter
	public isModifyPricePlan!: boolean;

	@user.Getter
	getUser!: any;

	@Prop() readonly intlEventType!: string;
	@Prop({ default: false }) readonly isMidCycleRerates!: boolean;
	@Prop() public readonly tabRestriction!: string;

	get checkPermission() {
		return !this.getUser?.permissions?.buttons?.includes(PERMISSION_KEYS_ENUM.PRICE_MODIFY);
	}
}
</script>
