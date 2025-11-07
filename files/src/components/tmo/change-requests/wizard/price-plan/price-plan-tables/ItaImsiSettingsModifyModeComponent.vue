<template>
	<ita-imsi-settings-create-mode-component
		:partner-price-plans="partnerPricePlans"
		:partner-imsi-settings="partnerImsiSettings"
		:partner="partner"
	/>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';
import ItaImsiSettingsCreateModeComponent from '@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/ItaImsiSettingsCreateModeComponent.vue';

@Component({
	components: {
		ItaImsiSettingsCreateModeComponent,
	},
})
export default class ItaImsiSettingsModifyModeComponent extends Vue {
	@Prop({ type: Object })
	partner!: any;

	@Prop({ type: Array })
	partnerPricePlans!: any;

	@Prop({ type: Object })
	partnerImsiSettings!: any;
}
</script>

<style scoped></style>
