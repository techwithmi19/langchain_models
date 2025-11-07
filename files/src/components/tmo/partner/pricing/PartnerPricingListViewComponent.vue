<template>
	<v-tabs show-arrows class="elevation-0" color="primary">
		<v-tabs-slider color="primary" />

		<v-tab v-if="!itaType">{{ $t('app.tab.tmo.SUSPEND_DORMANCY_FEE') }}</v-tab>
		<v-tab>{{ $t('app.tab.tmo.TLO_PRICING') }}</v-tab>
		<v-tab v-if="!itaType">{{ $t('app.tab.tmo.SLO_PRICING') }}</v-tab>
		<v-tab v-if="itaType">{{ $t('app.tab.tmo.ITA_IMSI_SETTINGS') }}</v-tab>
		<v-tab v-if="!itaType">{{ $t('app.tab.tmo.ONE_TIME_CHARGES') }}</v-tab>
		<v-tab v-if="!itaType">{{ $t('app.tab.tmo.IRG_PRICING') }}</v-tab>
		<v-tab v-if="!itaType && waasPartner">{{
			$t('app.tab.tmo.CONFIGURE_SERVICE_FEE_CHARGES')
		}}</v-tab>
		<v-tab v-if="!itaType && waasPartnerPlatformFee">{{
			$t('app.tab.tmo.PLATFORM_FEE_CHARGES')
		}}</v-tab>

		<v-tab-item v-if="!itaType">
			<partner-suspend-dormancy-fee-view-component :parent-entity-id="parentEntityId" />
		</v-tab-item>

		<v-tab-item>
			<partner-pricing-tlo-view-component :parent-entity-id="parentEntityId" />
		</v-tab-item>

		<v-tab-item v-if="!itaType">
			<entity-list
				hide-creation-button
				permission-type="SLOPricePlans"
				:auto-inject-actions="false"
				:parent-entity-id="parentEntityId"
		/></v-tab-item>

		<v-tab-item v-if="itaType">
			<partner-pricing-ita-setting-view-component :partner="partner" />
		</v-tab-item>
		<v-tab-item v-if="!itaType">
			<partner-pricing-o-t-c-list-view-component :parent-entity-id="parentEntityId" />
		</v-tab-item>
		<v-tab-item v-if="!itaType">
			<partner-pricing-irg-view-component :parent-entity-id="parentEntityId" :partner="partner" />
		</v-tab-item>
		<v-tab-item v-if="!itaType && waasPartner">
			<partner-pricing-service-fee-view-component
				:parent-entity-id="parentEntityId"
				:partner="partner"
			/>
		</v-tab-item>
		<v-tab-item v-if="!itaType && waasPartnerPlatformFee">
			<partner-pricing-platform-fee-view-component
				:parent-entity-id="parentEntityId"
				:partner="partner"
			/>
		</v-tab-item>
	</v-tabs>
</template>

<script>
import EntityList from '@/components/commons/EntityList';
import PartnerPricingTloViewComponent from '@/components/tmo/partner/pricing/PartnerPricingTloViewComponent';
import PartnerPricingItaSettingViewComponent from '@/components/tmo/partner/pricing/PartnerPricingItaSettingViewComponent';
import PartnerPricingOTCListViewComponent from '@/components/tmo/partner/pricing/PartnerPricingOTCListViewComponent';
import PartnerSuspendDormancyFeeViewComponent from '@/components/tmo/partner/pricing/PartnerSuspendDormancyFeeViewComponent';
import PartnerPricingPlatformFeeViewComponent from '@/components/tmo/partner/pricing/PartnerPricingPlatformFeeViewComponent';
import PartnerPricingIrgViewComponent from '@/components/tmo/partner/pricing/PartnerPricingIrgViewComponent';
import PartnerPricingServiceFeeViewComponent from '@/components/tmo/partner/pricing/PartnerPricingServiceFeeViewComponent';
import { mapGetters } from 'vuex';
export default {
	name: 'PartnerPricingListViewComponent',
	components: {
		PartnerPricingItaSettingViewComponent,
		PartnerPricingOTCListViewComponent,
		EntityList,
		PartnerPricingTloViewComponent,
		PartnerSuspendDormancyFeeViewComponent,
		PartnerPricingPlatformFeeViewComponent,
		PartnerPricingIrgViewComponent,
		PartnerPricingServiceFeeViewComponent,
	},
	props: {
		parentEntityId: {
			type: String,
		},
		partner: {
			type: Object,
		},
	},
	computed: {
		...mapGetters('config', ['getSystemInfo']),

		waasPartner() {
			return this.getSystemInfo?.sfcEnabled === 'true' && this.partner?.waasPartner;
		},
		waasPartnerPlatformFee() {
			return (
				this.getSystemInfo?.toggleInfo?.toggleConfig.find((el) => el.key === 'PLATFORM_FEE_CHARGE')
					?.value && this.partner?.waasPartner
			);
		},
	},
	data() {
		return {
			itaType: null,
		};
	},
	mounted() {
		if (this.partner?.id) {
			this.itaType = this.partner?.itaPartner;
		}
	},
};
</script>

<style scoped></style>
