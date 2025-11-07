<template>
	<v-expansion-panels v-model="panels" multiple>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.tab.BILLING_STATIC_CONFIGURATION') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<v-alert type="info" color="winter_sky" text>
					<div class="black--text body-2">
						{{ `${$t('app.hint.BILLING_SYNC_CONFIGURATION_HINT')}` }}
					</div>
				</v-alert>
				<configuration-form :is-default-configuration="true" :configuration-keys="defaults" />
			</v-expansion-panel-content>
		</v-expansion-panel>
	</v-expansion-panels>
</template>

<script>
import ConfigurationForm from '../../commons/ConfigurationForm';

export default {
	name: 'BRCIDefaultConfiguration',
	components: { ConfigurationForm },
	data() {
		return {
			panels: [0],
			defaults: [
				{
					value: 'BRCIDefault_ICO',
					text: 'Default Invoicing Company',
					type: 'reference',
					referenceRepositoryName: 'repoInvoicingCompany',
				},
				{
					value: 'BRCIDefault_RevenueCode',
					text: 'Default Revenue Code',
					type: 'reference',
					referenceRepositoryName: 'repoRevenueCode',
				},
				{
					value: 'BRCIDefault_RevenueRecognitionClass',
					text: 'Default Revenue Recognition Class',
					type: 'reference',
					referenceRepositoryName: 'repoRevenueRecognitionClass',
				},
				{
					value: 'BRCIDefault_ReceivableClass',
					text: 'Default Receivable Class',
					type: 'reference',
					referenceRepositoryName: 'repoReceivableClass',
				},
				{
					value: 'BRCIDefault_ProductFamily',
					text: 'Subscriptions Product Family',
					type: 'text',
				},
				{
					value: 'BRCIDefault_DiscountProductFamily',
					text: 'Discount Product Family',
					type: 'text',
				},
				{
					value: 'BRCIDefault_AccountSpecificEventFilterProduct',
					text: 'Account Specific Event Filter on Product Instance',
					type: 'text',
				},
				{
					value: 'BRCIDefault_AccountSpecificEventFilterOTC',
					text: 'Account Specific Event Filter on OTC Instance',
					type: 'text',
				},
				{
					value: 'BRCIDefault_TaxType',
					text: 'Tax Type',
					type: 'text',
				},
				{
					value: 'BRCIDefault_RatingCatalog',
					text: 'Rating Catalog',
					type: 'text',
				},
				{
					value: 'BRCIDefault_BillStyles',
					text: 'Bill Styles',
					type: 'text',
					hint: 'use ; as separator for multiple values',
				},
				{
					value: 'BRCIDefault_PaymentMethods',
					text: 'Payment Methods',
					type: 'text',
					hint: 'use ; as separator for multiple values',
				},
				{
					value: 'BRCIDefault_BundleSubscription',
					text: 'Bundle Subscription',
					type: 'reference',
					referenceRepositoryName: 'repoBillingSpecification',
					filterExpression: 'billingProductType=="SUBSCRIPTION"',
				},
				{
					value: 'BRCIDefault_BundleTariff',
					text: 'Bundle Tariff',
					type: 'text',
				},
				{
					value: 'BRCIDefault_BundleCPS',
					text: 'Bundle CPS',
					type: 'text',
				},
			],
		};
	},
	computed: {},
	methods: {},
};
</script>

<style scoped></style>
