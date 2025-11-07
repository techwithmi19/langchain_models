<template>
	<ita-imsi-settings-modify-mode-component
		v-if="partner && partner.id"
		:partner="partner"
		:partner-price-plans="partnerPricePlans"
		:partner-imsi-settings="partnerImsiSettings"
		ref="itaImsiSettingsForm"
	/>
	<ita-imsi-settings-create-mode-component v-else :partner="partner" ref="itaImsiSettingsForm" />
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';
import ItaImsiSettingsModifyModeComponent from '@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/ItaImsiSettingsModifyModeComponent.vue';
import ItaImsiSettingsCreateModeComponent from '@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/ItaImsiSettingsCreateModeComponent.vue';

@Component({
	components: {
		ItaImsiSettingsCreateModeComponent,
		ItaImsiSettingsModifyModeComponent,
	},
})
export default class ItaImsiSettingsComponent extends Vue {
	@Prop({ type: Object })
	partner!: any;

	@Prop({ type: Array })
	partnerPricePlans!: any;

	@Prop({ type: Object })
	partnerImsiSettings!: any;
}
</script>

<style scoped></style>
