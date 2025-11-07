<template>
	<div v-if="!hasSuspendFee && !isDisableActions">
		<suspend-dormancy-fee-modify-mode-component
			v-if="partner && partner.id"
			ref="suspendDormancyFee"
		></suspend-dormancy-fee-modify-mode-component>

		<suspend-dormancy-fee-create-mode-component
			v-else
			ref="suspendDormancyFee"
		></suspend-dormancy-fee-create-mode-component>
	</div>
	<div v-else>
		<entity-banner
			class="mb-2"
			:banner-text="$t(`app.notification.PARTNER_LEVEL_FEE_TYPE_ALERT`)"
			:icon="globalIcons.label.alert"
			:icon-color="'#FFB02E'"
			:banner-color="'#FFF4CC'"
			banner-width="100%"
		>
			<template v-slot:bannerText="{ text }">
				<span class="change-request-expansion-view tmo-typography-13px-regular">{{ text }}</span>
				<template>
					<a
						class="hyperlink change-request-expansion-view tmo-typography-13px-medium"
						@click="handleWizardNavigation()"
						>{{ $t('app.label.tmo.GO_TO_TLO_PRICING') }}</a
					>
				</template>
			</template>
		</entity-banner>
	</div>
</template>

<script lang="ts">
import { Component, Prop, Vue } from 'vue-property-decorator';
import SuspendDormancyFeeCreateModeComponent from '@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/SuspendDormancyFeeCreateModeComponent.vue';
import SuspendDormancyFeeModifyModeComponent from '@/components/tmo/change-requests/wizard/price-plan/price-plan-tables/SuspendDormancyFeeModifyModeComponent.vue';
import EntityBanner from '@/components/commons/EntityBanner.vue';
import { namespace } from 'vuex-class';

const changeRequest = namespace('changeRequest');

@Component({
	components: {
		SuspendDormancyFeeCreateModeComponent,
		SuspendDormancyFeeModifyModeComponent,
		EntityBanner,
	},
})
export default class SuspendDormancyFeeComponent extends Vue {
	@Prop({ type: Object })
	public readonly partner!: any;

	@Prop({ type: Boolean })
	public readonly hasSuspendFee!: any;

	@changeRequest.Getter
	isDecommissionPartner!: boolean;

	@changeRequest.Getter
	isImsiRealTime!: boolean;

	get isDisableActions() {
		return this.isImsiRealTime || this.isDecommissionPartner;
	}

	handleWizardNavigation() {
		this.$emit('navigateToTloPricing');
	}
}
</script>

<style scoped></style>
