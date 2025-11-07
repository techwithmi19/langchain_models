<template>
	<v-expansion-panels v-model="panels" multiple accordion>
		<v-expansion-panel v-for="(panel, index) in panelMetaData" :key="index">
			<template v-if="showPanelForIotcc(panel.title)">
				<v-expansion-panel-header>{{ panel.title }}</v-expansion-panel-header>
				<v-expansion-panel-content>
					<entity-form
						v-if="billingTax"
						:details-fields-name="panel.configuration"
						:input-entity="billingTax"
						disable-actions
					/> </v-expansion-panel-content
			></template>
		</v-expansion-panel>
	</v-expansion-panels>
</template>

<script>
import EntityForm from '@/components/commons/EntityForm';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import { ConfigurationFactory } from '@/utils/configuration/ConfigurationFactory';
import { omit } from 'lodash-es';
import { CATEGORY_NAMES } from '@/utils/mixins/enums/tmo/change-request-constants';

export default {
	name: 'PartnerBillingTaxComponent',
	components: { EntityForm },
	props: {
		partner: {
			type: Object,
		},
		id: {
			type: String,
		},
		isItaPartner: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			panels: [0, 1, 2, 3, 4, 5],
			allowedItaPanels: [0, 1, 4, 5],
			panelMetaData: [
				{
					title: this.$t('app.label.tmo.PARTNER_BILLING_ACCOUNTING_INFORMATION'),
					configuration: 'formViewPartnerBillingAccountInformation',
				},
				{
					title: this.$t('app.label.tmo.PARTNER_BILLING_INFORMATION'),
					configuration: 'formViewBillingInformation',
				},
				{
					title: this.$t('app.label.tmo.GL_EXCEPTION_INFORMATION'),
					configuration: 'formViewPartnerGlExceptionInformation',
				},
				{
					title: this.$t('app.label.tmo.PARTNER_DELAYED_BILLING_PARAMETERS'),
					configuration: 'formViewDelayedBillingParameters',
				},
				{
					title: this.$t('app.label.tmo.PARTNER_BILLING_BRAND_SHORT_NAME'),
					configuration: 'formViewBillingBrandShortName',
				},
				{
					title: this.$t('app.label.tmo.PARTNER_BILLING_ADDRESS_INFORMATION'),
					configuration: 'formViewBillingAddressInformation',
				},
				{
					title: this.$t('app.label.tmo.PARTNER_BILLING_DATA_CENTER_INFORMATION'),
					configuration: 'formViewBillingDataCenterInformation',
				},
			],
			repoPartnerBilling: RepositoryFactory.get('repoPartnerBilling'),
			billingTax: null,
		};
	},
	created() {
		this.fetch();
		if (this.isItaPartner) {
			this.panels = this.panels.filter((panel) => this.allowedItaPanels.includes(panel));
			this.panelMetaData = this.panelMetaData.filter(
				(data) =>
					data.title !== this.$t('app.label.tmo.PARTNER_DELAYED_BILLING_PARAMETERS') &&
					data.title !== this.$t('app.label.tmo.PARTNER_BILLING_BRAND_SHORT_NAME')
			);
		}
	},
	methods: {
		addDynamicFields(brands) {
			if (brands.length) {
				const formFields = ConfigurationFactory.get('formViewBillingBrandShortName', 'ui');
				formFields.formRows[0].formRowCols = [
					{ formFields: [] },
					{ formFields: [] },
					{ formFields: [] },
				];
				brands?.forEach((brand, index) => {
					formFields.formRows[0].formRowCols[index % 3].formFields.push({
						value: brand,
						text: brand,
						type: 'text',
					});
				});
			} else {
				const formFields = ConfigurationFactory.get('formViewBillingBrandShortName', 'ui');
				formFields.formRows.forEach((formRow) => {
					formRow.formRowCols = [{ formFields: [] }, { formFields: [] }, { formFields: [] }];
				});
			}
		},
		removeNonITAFields() {
			let formFields = ConfigurationFactory.get('formViewBillingInformation', 'ui');
			if (formFields.formRows && formFields.formRows.length) {
				formFields.formRows.forEach((eachRow) => {
					eachRow.formRowCols[0].formFields = eachRow.formRowCols[0].formFields.filter(
						(eachField) =>
							eachField.value != 'defaultSuspendMRC' &&
							eachField.value != 'brandSelectionValue' &&
							eachField.value != 'delayedBilling'
					);
				});
			}
		},
		fetch() {
			this.repoPartnerBilling
				.list({
					parentId: this.id,
				})
				.then(({ data: billing }) => {
					if (this.isItaPartner) {
						billing = {
							...omit(billing, ['delayedBilling', 'defaultSuspendMRC', 'brandSelectionValue']),
						};
						this.removeNonITAFields();
						this.billingTax = billing;
					} else {
						this.billingTax = billing;
					}

					if (billing.brandSelectionValue?.includes('MRC')) {
						this.billingTax.mrc = 'Yes';
					}
					if (billing.brandSelectionValue?.includes('Usage')) {
						this.billingTax.usage = 'Yes';
					}
					if (billing.shortName?.includes(',')) {
						const brands = [];
						billing.shortName.split(';').forEach((brand) => {
							const splitBrand = brand.split(',');
							brands.push(splitBrand[1]);
							this.billingTax[splitBrand[1]] = splitBrand[0];
						});
						this.addDynamicFields(brands);
					} else {
						let emptyBrand = [];
						this.addDynamicFields(emptyBrand);
						this.billingTax.partnerShortName = this.billingTax.shortName;
					}
					this.billingTax.glAccountException = billing.glAccountException ? 'On' : 'Off';
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		showPanelForIotcc(panel) {
			return this.partner?.partnerCategory?.name === CATEGORY_NAMES.IOTCC
				? panel === this.$t('app.label.tmo.PARTNER_BILLING_ACCOUNTING_INFORMATION') ||
						panel === this.$t('app.label.tmo.PARTNER_BILLING_INFORMATION') ||
						panel === this.$t('app.label.tmo.GL_EXCEPTION_INFORMATION') ||
						panel === this.$t('app.label.tmo.PARTNER_BILLING_ADDRESS_INFORMATION') ||
						panel === this.$t('app.label.tmo.PARTNER_BILLING_DATA_CENTER_INFORMATION')
				: true;
		},
	},
};
</script>

<style scoped></style>
