<template>
	<div>
		<change-request-irg-pricing-form-modify-mode-component
			v-if="partner && partner.id"
			ref="modifyIrg"
			:editIrgPricing="editIrgPricing"
		></change-request-irg-pricing-form-modify-mode-component>
		<change-request-irg-pricing-form-create-mode-component
			v-else
			:editIrgPricing="editIrgPricing"
		></change-request-irg-pricing-form-create-mode-component>
	</div>
</template>

<script lang="ts">
import { Component, Prop, Vue } from 'vue-property-decorator';
import ChangeRequestIrgPricingFormCreateModeComponent from '@/components/tmo/change-requests/wizard/change-request-irg-pricing/ChangeRequestIrgPricingFormCreateModeComponent.vue';
import ChangeRequestIrgPricingFormModifyModeComponent from '@/components/tmo/change-requests/wizard/change-request-irg-pricing/ChangeRequestIrgPricingFormModifyModeComponent.vue';
import { namespace } from 'vuex-class';

const changeRequest = namespace('changeRequest');

@Component({
	components: {
		ChangeRequestIrgPricingFormCreateModeComponent,
		ChangeRequestIrgPricingFormModifyModeComponent,
	},
})
export default class ChangeRequestIrgPricingFormComponent extends Vue {
	@Prop({ type: Object })
	public readonly partner!: any;

	@Prop({ type: Object })
	public readonly editIrgPricing!: any;

	@changeRequest.Getter
	getChangeRequest!: any;

	async saveModifyIrg() {
		if (this.partner) {
			await this.$refs?.modifyIrg?.saveIrg();
		}
		this.$store.dispatch('changeRequest/postChangeRequest', {
			id: this.getChangeRequest.id,
			entity: this.getChangeRequest,
		});
	}
}
</script>

<style scoped></style>
