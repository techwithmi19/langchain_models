<template>
	<v-container v-if="pricePlan" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="pricePlan" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary" />

					<v-tab>{{ $t('app.tab.tmo.PRICING_CONFIGURATION') }}</v-tab>
					<v-tab>{{ $t('app.tab.tmo.BILLING_PRICING') }}</v-tab>
					<v-tab>{{ $t('app.tab.tmo.DAILY_RATING_PRICES') }}</v-tab>

					<v-tab-item>
						<v-card class="px-5 py-5">
							<entity-form
								details-fields-name="formViewPricePlanConfigurationForm"
								:input-entity="pricePlan"
								disable-actions
								:dynamic-hide-config="dynamicHideConfig"
								hide-unmodified-fields
							>
								<template v-slot:custom.view.tloNames="{ entityToView: { tloNames } }">
									<div v-for="item in tloNames" :key="item.id">
										{{ item.name }}
									</div>
									<template v-if="tloNames === null || tloNames === undefined || pricePlan.isITA"
										>—</template
									>
								</template>
								<template
									v-slot:custom.view.pricePlanDefaultedToTLOs="{
										entityToView: { pricePlanDefaultedToTLOs },
									}"
								>
									<div v-for="item in pricePlanDefaultedToTLOs" :key="item.id">
										{{ item.name }}
									</div>
									<template
										v-if="
											pricePlanDefaultedToTLOs === null ||
											pricePlanDefaultedToTLOs === undefined ||
											pricePlan.isITA
										"
										>—</template
									>
								</template>
								<template v-slot:custom.view.useBpfGlAccount="{ entityToView: { useBpfGlAccount } }"
									>{{ useBpfGlAccount ? 'Yes' : 'No' }}
								</template>
							</entity-form>
							<entity-form
								details-fields-name="formViewMrcGlAllocationForm"
								:input-entity="pricePlan"
								disable-actions
							>
								<template
									v-slot:custom.view.glAccountException="{ entityToView: { glAccountException } }"
								>
									{{ glAccountException ? 'On' : 'Off' }}
								</template>
							</entity-form>
						</v-card>
					</v-tab-item>
					<v-tab-item>
						<v-tabs show-arrows class="elevation-0" color="primary">
							<v-tabs-slider color="primary" />
							<v-tab>{{ $t('app.tab.tmo.MRC') }}</v-tab>
							<v-tab v-if="!isITAPartner">{{ $t('app.tab.tmo.SUSPEND') }}</v-tab>
							<v-tab v-if="isMVNOCategory && !isITAPartner">{{ $t('app.tab.tmo.ACCESS') }}</v-tab>
							<v-tab v-if="!isITAPartner">{{ $t('app.tab.tmo.COMBINED_UNITS') }}</v-tab>

							<v-tab-item>
								<mrc-component />
							</v-tab-item>
							<v-tab-item v-if="!isITAPartner">
								<suspend-component />
							</v-tab-item>
							<v-tab-item v-if="isMVNOCategory && !isITAPartner">
								<access-component />
							</v-tab-item>
							<v-tab-item v-if="!isITAPartner">
								<combined-units-component />
							</v-tab-item>
						</v-tabs>
					</v-tab-item>
					<v-tab-item>
						<v-tabs show-arrows class="elevation-0" color="primary">
							<v-tabs-slider color="primary" />
							<v-tab>{{ $t('app.tab.tmo.DATA') }}</v-tab>
							<v-tab>{{ $t('app.tab.tmo.VOICE') }}</v-tab>
							<v-tab>{{ $t('app.tab.tmo.SMS') }}</v-tab>
							<v-tab v-if="isMVNOCategory && !isITAPartner">{{ $t('app.tab.tmo.MMS') }}</v-tab>
							<v-tab v-if="!isITAPartner">{{ $t('app.tab.tmo.INTL_DATA') }}</v-tab>
							<v-tab v-if="!isITAPartner">{{ $t('app.tab.tmo.INTL_VOICE') }}</v-tab>
							<v-tab v-if="!isITAPartner">{{ $t('app.tab.tmo.INTL_SMS') }}</v-tab>
							<v-tab v-if="!isITAPartner">{{ $t('app.tab.tmo.DA_VOICE') }}</v-tab>
							<v-tab v-if="!isITAPartner">{{ $t('app.tab.tmo.ILD_VOICE') }}</v-tab>

							<v-tab-item>
								<data-component />
							</v-tab-item>
							<v-tab-item>
								<voice-component />
							</v-tab-item>
							<v-tab-item>
								<SMS-component />
							</v-tab-item>
							<v-tab-item v-if="isMVNOCategory && !isITAPartner">
								<MMS-component />
							</v-tab-item>
							<v-tab-item v-if="!isITAPartner">
								<INTLData-component />
							</v-tab-item>
							<v-tab-item v-if="!isITAPartner">
								<INTLVoice-component />
							</v-tab-item>
							<v-tab-item v-if="!isITAPartner">
								<INTLSMS-component />
							</v-tab-item>
							<v-tab-item v-if="!isITAPartner">
								<DAVoice-component />
							</v-tab-item>
							<v-tab-item v-if="!isITAPartner">
								<ILDVoice-component />
							</v-tab-item>
						</v-tabs>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EntityForm from '@/components/commons/EntityForm';
import SuspendComponent from '@/components/tmo/prices/price-plans/price-configuration/price/SuspendComponent';
import AccessComponent from '@/components/tmo/prices/price-plans/price-configuration/price/AccessComponent';
import MrcComponent from '@/components/tmo/prices/price-plans/price-configuration/price/MrcComponent';
import DataComponent from '@/components/tmo/prices/price-plans/price-configuration/price/DataComponent';
import VoiceComponent from '@/components/tmo/prices/price-plans/price-configuration/price/VoiceComponent';
import SMSComponent from '@/components/tmo/prices/price-plans/price-configuration/price/SMSComponent';
import MMSComponent from '@/components/tmo/prices/price-plans/price-configuration/price/MMSComponent';
import ILDVoiceComponent from '@/components/tmo/prices/price-plans/price-configuration/price/ILDVoiceComponent';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { getUniqueId } from '@/components/tmo/change-requests/PromiseIdsPoll';
import CombinedUnitsComponent from '@/components/tmo/prices/price-plans/price-configuration/price/CombinedUnitsComponent';
import DAVoiceComponent from '@/components/tmo/prices/price-plans/price-configuration/price/DAVoiceComponent';
import INTLDataComponent from '@/components/tmo/prices/price-plans/price-configuration/price/INTLDataComponent';
import INTLVoiceComponent from '@/components/tmo/prices/price-plans/price-configuration/price/INTLVoiceComponent';
import INTLSMSComponent from '@/components/tmo/prices/price-plans/price-configuration/price/INTLSMSComponent';
import { CATEGORY_NAMES } from '@/utils/mixins/enums/tmo/change-request-constants';
import { mapGetters } from 'vuex';

export default {
	name: 'PricePlanDetailsViewComponent',
	components: {
		EntityDetailsViewHeader,
		EntityViewLoader,
		EntityForm,
		MrcComponent,
		SuspendComponent,
		AccessComponent,
		DataComponent,
		VoiceComponent,
		SMSComponent,
		MMSComponent,
		ILDVoiceComponent,
		CombinedUnitsComponent,
		DAVoiceComponent,
		INTLDataComponent,
		INTLVoiceComponent,
		INTLSMSComponent,
	},
	props: {
		id: {
			type: String,
		},
		partnerId: {
			type: String,
		},
	},
	computed: {
		...mapGetters('pricing', ['isItaType']),
		dynamicHideConfig() {
			return {
				defaultPlan: () => this.pricePlan?.isITA,
				penaltyFee: () => this.pricePlan?.isITA,
			};
		},
		isITAPartner() {
			return this.isItaType;
		},
		isMVNOCategory() {
			return [CATEGORY_NAMES.MVNO, CATEGORY_NAMES.MVNO_IOT].includes(this.partnerCategory);
		},
	},
	data() {
		return {
			pricePlan: null,
			repoPricePlanList: RepositoryFactory.get('repoPricePlanList'),
			repoPartnerAccount: RepositoryFactory.get('repoPartnerAccount'),
			partnerCategory: '',
		};
	},
	created() {
		this.fetchPartner(this.partnerId);
		this.fetch();
		this.setTransactionId();

		this.$store.dispatch('pricePlans/setPricePlanId', this.id);
	},
	beforeDestroy() {
		this.$store.dispatch('pricePlans/clearPricePlans');
	},
	methods: {
		fetch() {
			this.repoPricePlanList
				.get(this.id)
				.then(async ({ data: pricePlan }) => {
					pricePlan.data = pricePlan.data?.toFixed(1);
					pricePlan.voice = pricePlan.voice?.toFixed(1);
					pricePlan.sms = pricePlan.sms?.toFixed(1);
					this.pricePlan = pricePlan;
					if (pricePlan.hasOwnProperty('defaultPlan'))
						this.pricePlan.defaultPlan = pricePlan.defaultPlan ? 'Yes' : 'No';
					if (pricePlan.hasOwnProperty('penaltyFee'))
						this.pricePlan.penaltyFee = pricePlan.penaltyFee ? 'Yes' : 'No';

					this.pricePlan.bpfName = pricePlan?.bpfName ? pricePlan.bpfName : '—';
					await this.$store.dispatch(
						'pricePlans/setPenaltyFee',
						pricePlan?.penaltyFee && pricePlan.penaltyFee !== 'No' ? 'T' : 'F'
					);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		async setTransactionId() {
			const id = await getUniqueId();
			await this.$store.dispatch('pricePlans/setTransactionId', id);
		},
		async fetchPartner(partnerId) {
			await this.repoPartnerAccount.get(partnerId).then(({ data: partner }) => {
				this.partnerCategory = partner.partnerCategory.name;
			});
		},
	},
};
</script>

<style scoped></style>
