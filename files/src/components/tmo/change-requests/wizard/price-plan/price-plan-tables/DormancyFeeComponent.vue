<template>
	<div v-if="!hasSuspendFee || (hasDormancyFee && hasSuspendFee)">
		<dormancy-fee-modify-mode-component v-if="partner && partner.id" ref="dormancyFee" />
		<dormancy-fee-create-mode-component v-else ref="dormancyFee" />
	</div>
	<div v-else>
		<entity-banner
			class="mb-2"
			:banner-text="$t(`app.notification.SUSPEND_FEE_EXISTS_ALERT`)"
			:icon="globalIcons.label.alert"
			:icon-color="'#FFB02E'"
			:banner-color="'#FFF4CC'"
			banner-width="100%"
		>
		</entity-banner>
	</div>
</template>

<script lang="ts">
import { Component, Vue, Prop } from 'vue-property-decorator';
import DormancyFeeModifyModeComponent from '@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/DormancyFeeModifyModeComponent.vue';
import DormancyFeeCreateModeComponent from '@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/DormancyFeeCreateModeComponent.vue';
import EntityBanner from '@/components/commons/EntityBanner.vue';

@Component({
	components: {
		DormancyFeeCreateModeComponent,
		DormancyFeeModifyModeComponent,
		EntityBanner,
	},
})
export default class DormancyFeeComponent extends Vue {
	@Prop({ type: Object })
	partner!: any;
	@Prop() hasSuspendFee!: boolean;
	@Prop() hasDormancyFee!: boolean;
}
</script>

<style scoped></style>
