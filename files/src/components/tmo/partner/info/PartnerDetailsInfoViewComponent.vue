<template>
	<v-expansion-panels v-model="panels" multiple accordion>
		<v-expansion-panel v-for="(panel, index) in panelMetaData" :key="index">
			<template v-if="showPanelForIotcc(panel.title ?? panel.configuration)">
				<v-expansion-panel-header>{{ panel.title }}</v-expansion-panel-header>
				<v-expansion-panel-content>
					<entity-form
						:details-fields-name="panel.configuration"
						:input-entity="partnerInfo"
						:read-only-cols="panel.cols"
						:dynamic-hide-config="dynamicHideConfig"
						:default-values="{
							waasPartner: false,
						}"
						disable-actions
					>
						<template v-slot:custom.view.pendingDecommission="{ entityToView }">
							<div v-if="entityToView?.pendingDecommission">
								<div class="tmo-typography-13px-regular">
									<span class="color-decommission">{{ pendingDecommissionText }}</span>
								</div>
							</div>
							<div v-else>&mdash;</div>
						</template>
					</entity-form>
				</v-expansion-panel-content></template
			>
		</v-expansion-panel>
	</v-expansion-panels>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { TMO_ENTITY_STATUS_TYPE } from '@/utils/mixins/enums/tmo/tmoEntityStatusType';
import { EventBus } from '@/plugins/event-bus';
import { CATEGORY_NAMES } from '@/utils/mixins/enums/tmo/change-request-constants';
import { mapGetters } from 'vuex';
export default {
	name: 'PartnerDetailsInfoViewComponent',
	components: { EntityForm },
	props: {
		partner: {
			type: Object,
		},
	},
	data() {
		return {
			panels: [0, 1, 2, 3, 4, 5, 6],
			allowedItaPanels: [0, 1, 2, 4, 5],
			panelMetaData: [
				{
					title: null,
					configuration: 'formDecommissionParameters',
					cols: 3,
				},
				{
					title: this.$t('app.label.tmo.PARTNER_PARAMETERS'),
					configuration: this.isIotcc()
						? 'formViewPartnerParametersIotcc'
						: 'formViewPartnerParameters',
					cols: 3,
				},
				{
					title: this.$t('app.label.tmo.PROVISIONING_PARAMETERS'),
					configuration: 'formViewProvisioningParameters',
					cols: 3,
				},
				{
					title: this.$t('app.label.tmo.NOTIFICATION_URLS'),
					configuration: 'formViewNotificationURLS',
					cols: 3,
				},
				{
					title: this.$t('app.label.tmo.BRAND'),
					configuration: 'formViewBrand',
					cols: 1,
				},
				{
					title: this.$t('app.label.tmo.ALLOW_PARTNER_OPERATIONS'),
					configuration: 'formViewAllowPartnerOperations',
					cols: 1,
				},
				{
					title: this.$t('app.label.tmo.BILLING_PARAMETERS'),
					configuration: this.isIotcc()
						? 'formViewBillingParametersIotcc'
						: 'formViewBillingParameters',
					cols: 2,
				},
			],
			repoPartnerBilling: RepositoryFactory.get('repoPartnerBilling'),
			billingInfo: null,
		};
	},

	computed: {
		...mapGetters('config', ['getSystemInfo']),
		partnerInfo() {
			return {
				...this.partner,
				...this.billingInfo,
			};
		},
		isFormerPartner() {
			return this.partner?.partnerStatus === TMO_ENTITY_STATUS_TYPE.FORMER;
		},
		pendingDecommissionText() {
			return this.isFormerPartner ? 'Decommissioned' : 'Pending Decommission';
		},
		dynamicHideConfig() {
			return {
				['waasPartner']: () => {
					return this.getSystemInfo?.waasEnabled === 'true';
				},
			};
		},
	},

	created() {
		this.fetch();
		if (this.partner?.itaPartner) {
			this.panels = this.panels.filter((panel) => this.allowedItaPanels.includes(panel));
			this.panelMetaData = this.panelMetaData.filter(
				(data) =>
					data.title !== this.$t('app.label.tmo.PROVISIONING_PARAMETERS') &&
					data.title !== this.$t('app.label.tmo.NOTIFICATION_URLS') &&
					data.title !== this.$t('app.label.tmo.BRAND')
			);
		}
	},

	methods: {
		fetch() {
			this.repoPartnerBilling
				.list({
					parentId: this.partner.id,
				})
				.then(({ data: billing }) => {
					this.billingInfo = billing;
					const showDecommission = this.partner?.active ? true : this.isFormerPartner;
					if (!showDecommission || !billing.pendingDecommission) {
						this.panelMetaData = this.panelMetaData.filter(
							(data) => data.configuration !== 'formDecommissionParameters'
						);
					}
					if (billing.pendingDecommission) {
						this.$emit('decommissionData');
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		isIotcc() {
			return this.partner?.partnerCategory?.name === CATEGORY_NAMES.IOTCC;
		},
		showPanelForIotcc(panel) {
			return this.isIotcc()
				? panel === this.$t('app.label.tmo.PARTNER_PARAMETERS') ||
						panel === this.$t('app.label.tmo.BILLING_PARAMETERS') ||
						panel === 'formDecommissionParameters'
				: true;
		},
	},
};
</script>

<style scoped lang="scss">
.color-decommission {
	color: #ff5260;
}
</style>
