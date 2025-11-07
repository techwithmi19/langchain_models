<template>
	<v-container v-if="_entity" :key="`otcDetailsView-${otcFeeId}`" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="entityFormattedForHeader" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary" />

					<v-tab>{{ $t('app.tab.tmo.OTC_FEE_CONFIGURATION') }}</v-tab>
					<v-tab>{{ $t('app.tab.tmo.OTC_FEE_TIERS') }}</v-tab>
					<v-tab>{{ $t('app.tab.tmo.OTC_FEE_EXCEPTIONS') }}</v-tab>

					<v-tab-item>
						<o-t-c-fee-configuration-view-component
							:partner-id="partnerId"
							:otc-fee-id="otcFeeId"
							:rating-account-num="ratingAccountNum"
						/>
					</v-tab-item>
					<v-tab-item>
						<o-t-c-fee-tiers-view-component
							:partner-id="partnerId"
							:otc-fee-id="otcFeeId"
							:rating-account-num="ratingAccountNum"
					/></v-tab-item>
					<v-tab-item>
						<o-t-c-fee-exceptions-view-component
							:partner-id="partnerId"
							:otc-fee-id="otcFeeId"
							:rating-account-num="ratingAccountNum"
							:billing-account-num="billingAccountNum"
					/></v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>

<script lang="ts">
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader.vue';
import EntityViewLoader from '@/components/commons/EntityViewLoader.vue';
import OTCFeeConfigurationViewComponent from '@/components/tmo/prices/price-plans/price-configuration/price/OTCFeeConfigurationViewComponent.vue';
import OTCFeeTiersViewComponent from '@/components/tmo/prices/price-plans/price-configuration/price/OTCFeeTiersViewComponent.vue';
import OTCFeeExceptionsViewComponent from '@/components/tmo/prices/price-plans/price-configuration/price/OTCFeeExceptionsViewComponent.vue';

import { Component, Prop, Vue, Watch } from 'vue-property-decorator';

@Component({
	components: {
		EntityDetailsViewHeader,
		EntityViewLoader,
		OTCFeeConfigurationViewComponent,
		OTCFeeTiersViewComponent,
		OTCFeeExceptionsViewComponent,
	},
})
export default class OneTimeChargeDetailsViewComponent extends Vue {
	public entityFormattedForHeader: unknown = {};

	@Prop({ type: String })
	public readonly partnerId!: any;

	@Prop({ type: String })
	public readonly ratingAccountNum!: any;

	@Prop({ type: String })
	public readonly billingAccountNum!: any;

	@Prop({ type: String })
	public readonly otcFeeId!: any;

	@Prop({ type: Object })
	public readonly _entity!: any;

	@Watch('_entity')
	handleNewOTCfeeEntity(newOtcEntity) {
		this.entityFormattedForHeader = {
			name: newOtcEntity.configuration.otcFee.name,
		};
	}

	created() {
		this.entityFormattedForHeader = {
			name: this._entity.configuration.otcFee.name,
		};
	}
}
</script>

<style scoped></style>
