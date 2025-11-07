<template>
	<v-container v-if="partner" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header
					:entity="partner"
					:enable-history="false"
					show-modify-button
					:is-iotcc="isIotcc"
					:isDecommission="isDecommission"
				/>
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs v-model="currentTab" show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary" />

					<v-tab>{{ $t('app.tab.tmo.INFO') }}</v-tab>
					<v-tab v-if="!isIotcc">{{ $t('app.tab.tmo.IMSI_RANGES') }}</v-tab>
					<v-tab v-if="!isIotcc">{{ $t('app.tab.tmo.OFFERINGS') }}</v-tab>
					<v-tab v-if="!isIotcc">{{ $t('app.tab.tmo.PRICING') }}</v-tab>
					<v-tab v-if="!isIotcc">{{ $t('app.tab.tmo.PROMOS_AND_DISCOUNTS') }}</v-tab>
					<v-tab v-if="!isIotcc">{{ $t('app.tab.tmo.REPORTS') }}</v-tab>
					<v-tab>{{ $t('app.tab.tmo.BILLING_ACCOUNTING_TAX') }}</v-tab>
					<v-tab>{{ $t('app.tab.tmo.MPG') }}</v-tab>
					<v-tab>{{ $t('app.tab.tmo.BRPS') }}</v-tab>
					<v-tab v-if="!isIotcc">{{ $t('app.tab.tmo.TAX_EXEMPTION') }}</v-tab>

					<v-tab-item>
						<partner-details-info-view-component
							:partner="partner"
							@decommissionData="setDecommissionValues"
						/>
					</v-tab-item>
					<v-tab-item v-if="!isIotcc">
						<imsi-range-list-view-component
							:partner="partner"
							:parent-entity-id="partner.id"
							:auto-inject-actions="false"
						/>
					</v-tab-item>
					<v-tab-item v-if="!isIotcc">
						<partner-offerings-list-component
							:partner="partner"
							:parent-entity-id="partner.id"
							:auto-inject-actions="false"
						/>
					</v-tab-item>
					<v-tab-item v-if="!isIotcc">
						<partner-pricing-list-view-component
							:parent-entity-id="partner.id"
							:partner="partner"
						/>
					</v-tab-item>
					<v-tab-item v-if="!isIotcc">
						<promos-and-discounts-list-view-component
							:partner="partner"
							:parent-entity-id="partner.id"
						/>
					</v-tab-item>
					<v-tab-item v-if="!isIotcc">
						<report-list-view-component :parent-entity-id="partner.id" />
					</v-tab-item>
					<v-tab-item>
						<partner-billing-tax-component
							:partner="partner"
							:id="partner.id"
							:is-ita-partner="partner.itaPartner"
						/>
					</v-tab-item>
					<v-tab-item>
						<mpg-list-view-component :parent-entity-id="partner.id" />
					</v-tab-item>
					<v-tab-item>
						<brps-list-view-component :parent-entity-id="partner.id" />
					</v-tab-item>
					<v-tab-item v-if="!isIotcc">
						<tax-exemption-list-component :parent-entity-id="partner.id" />
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';
import { getUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import { CATEGORY_NAMES } from '@/utils/mixins/enums/tmo/change-request-constants';

export default {
	name: 'PartnerDetailsViewComponent',
	components: {
		PartnerPricingListViewComponent: () =>
			import('@/components/tmo/partner/pricing/PartnerPricingListViewComponent'),
		PartnerDetailsInfoViewComponent: () =>
			import('@/components/tmo/partner/info/PartnerDetailsInfoViewComponent'),
		PartnerOfferingsListComponent: () =>
			import('@/components/tmo/partner/offering/PartnerOfferingsListViewComponent'),
		ImsiRangeListViewComponent: () =>
			import('@/components/tmo/imsi-ranges/IMSIRangeListViewComponent'),
		PromosAndDiscountsListViewComponent: () =>
			import('@/components/tmo/partner/promos-and-discounts/PromosAndDiscountsListViewComponent'),
		ReportListViewComponent: () =>
			import('@/components/tmo/partner/reports/ReportsListViewComponent'),
		PartnerBillingTaxComponent: () =>
			import('@/components/tmo/partner/billing/PartnerBillingTaxComponent'),
		TaxExemptionListComponent: () =>
			import('@/components/tmo/partner/tax/TaxExemptionListComponent'),
		MpgListViewComponent: () => import('@/components/tmo/partner/mpg/PartnerMpgListViewComponent'),
		BrpsListViewComponent: () =>
			import('@/components/tmo/partner/brps/PartnerBrpsListViewComponent'),
		EntityViewLoader,
		EntityDetailsViewHeader,
	},
	props: {
		id: {
			type: String,
		},
		partnerId: {
			type: String,
		},
	},
	data() {
		return {
			isDecommission: false,
			currentTab: 0,
			partner: null,
			repoPartnerAccount: RepositoryFactory.get('repoPartnerAccount'),
			repoPartnerBilling: RepositoryFactory.get('repoPartnerBilling'),
		};
	},
	computed: {
		isIotcc() {
			return this.partner?.partnerCategory?.name === CATEGORY_NAMES.IOTCC;
		},
	},
	created() {
		this.fetch();
		this.setViewPartnerId();
	},

	activated() {
		this.$store.dispatch('catalog/setContextEntity', {
			id: this.id,
			value: this.partner,
		});
	},
	methods: {
		async setViewPartnerId() {
			await this.$store.dispatch('pricePlans/setViewPartnerId', this.id);
		},
		setDecommissionValues() {
			this.isDecommission = true;
		},
		fetch() {
			this.repoPartnerAccount
				.get(this.partnerId ? this.partnerId : this.id)
				.then(({ data: partner }) => {
					this.partner = partner;
					this.repoPartnerBilling
						.list({
							parentId: this.partner.id,
						})
						.then(({ data: billing }) => {
							if (!this.partner.itaPartner) {
								this.partner.itaPartner = billing?.itaPartner;
							}
							this.$store.dispatch(
								'pricing/setIsITA',
								this.partner?.itaPartner ? this.partner.itaPartner : false
							);
						});
					this.$store.dispatch('catalog/setContextEntity', {
						id: this.id,
						value: partner,
					});

					this.$store.dispatch('partnerLevel/setRbmBillingAccountNum', {
						rbmBillingAccountNum: this.partner?.rbmBillingAccountNbr,
					});

					this.$store.dispatch(
						'partnerLevel/removePricePlanItemsData',
						PRICE_PLAN_TYPE.SUSPEND_FEE
					);
					this.$store.dispatch(
						'partnerLevel/removePricePlanItemsData',
						PRICE_PLAN_TYPE.DORMANCY_FEE
					);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
	},
};
</script>

<style scoped></style>
