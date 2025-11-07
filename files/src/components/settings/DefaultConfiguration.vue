<template>
	<v-expansion-panels v-model="panels" multiple>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.DEFAULTS') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<configuration-form :is-default-configuration="true" :configuration-keys="defaults" />
			</v-expansion-panel-content>
		</v-expansion-panel>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.CONFIGURATION') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<configuration-form :is-default-configuration="true" :configuration-keys="configs">
					<template v-slot:custom="{ item, setter, applier, value, permitted }">
						<v-combobox
							v-if="item.value === 'defaultTimezone'"
							:value="value"
							:label="$t(item['localizationKey'])"
							:items="availableTimezones"
							hide-details
							filled
							rounded
							:disabled="!permitted"
							@change="changeTimezone(setter, item, $event)"
						>
							<template v-slot:append-outer>
								<entity-secure-button
									action="update"
									:permission-type="enums.PERMISSIONS.DEFAULT_CONFIGURATION"
									icon="mdi-check"
									:disabled="timezoneUpdateDisabled"
									:disabled-message="$t('app.error.DEFAULT_VALUE_MANDATORY')"
									:button-name="item.value"
									@click="applyNewTimeZone(applier, item)"
								/>
							</template>
						</v-combobox>
					</template>
				</configuration-form>
			</v-expansion-panel-content>
		</v-expansion-panel>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.FAST_TRACK_CONFIGURATION') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<configuration-form
					:configuration-keys="fastTrackConfigs"
					:is-default-configuration="true"
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.BUSINESS_CONFIGURATION') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<configuration-form
					:is-default-configuration="true"
					:configuration-keys="businessConfigs"
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.LOCAL_CONFIGURATION') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<configuration-form :configuration-keys="localConfigs" />
			</v-expansion-panel-content>
		</v-expansion-panel>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.USER_INTERFACE_CACHE') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<v-btn color="primary" @click="purgeUiCache">
					{{ $t('app.label.PURGE_CACHE') }}
				</v-btn>
			</v-expansion-panel-content>
		</v-expansion-panel>
	</v-expansion-panels>
</template>

<script>
import ConfigurationForm from '../commons/ConfigurationForm';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import { globalEnums as enums } from '@/utils/mixins/enums/enums-configuration';

export default {
	name: 'DefaultConfiguration',
	components: { EntitySecureButton, ConfigurationForm },
	data() {
		return {
			panels: [0, 1, 2, 3],
			defaults: [
				{
					value: 'currency',
					localizationKey: 'app.entity.CURRENCY',
					type: 'reference',
					referenceRepositoryName: 'repoCurrency',
					referenceType: 'Currency',
				},
				{
					value: 'priceList',
					type: 'reference',
					localizationKey: 'app.entity.PRICE_LIST',
					referenceRepositoryName: 'repoProdOfferingPriceList',
					referenceType: 'ProdOfferingPriceList',
				},
				{
					value: 'usagePriceSpecification',
					localizationKey: 'app.entity.USAGE_PRICE_SPECIFICATION',
					type: 'reference',
					referenceRepositoryName: 'repoProdOfferingPriceSpecification',
					referenceType: 'ProdOfferingPriceSpecification',
					filterExpression: 'priceType=="Usage"',
				},
				{
					value: 'eligibilityCondition',
					localizationKey: 'app.entity.ELIGIBILITY_CONDITION',
					type: 'reference',
					referenceRepositoryName: 'repoEligibilityCondition',
					referenceType: 'EligibilityCondition',
				},
				{
					value: 'priceEligibilityCondition',
					localizationKey: 'app.entity.PRICE_ELIGIBILITY_CONDITION',
					type: 'reference',
					referenceRepositoryName: 'repoProdOfferingPriceEligibilityCondition',
					referenceType: 'repoProdOfferingPriceEligibilityCondition',
				},
				{
					value: 'invoicingCompany',
					localizationKey: 'app.entity.INVOICING_COMPANY',
					type: 'reference',
					referenceRepositoryName: 'repoInvoicingCompany',
					referenceType: 'InvoicingCompany',
				},
				{
					value: 'promotionPolicyAction',
					localizationKey: 'app.label.PROMOTION_POLICY_ACTION',
					type: 'reference',
					referenceRepositoryName: 'repoBusinessPolicyAction',
					referenceType: 'BusinessPolicyAction',
				},
			],
			configs: [
				{
					value: 'defaultTimezone',
					localizationKey: 'app.label.DEFAULT_TIMEZONE',
					type: 'custom',
				},
				{
					value: 'defaultLanguageStandard',
					localizationKey: 'app.label.DEFAULT_LANG_STANDARD',
					type: 'list',
					listName: 'defaultLangStandard',
					hint: 'app.hint.LANG_STANDARD',
				},
				{
					value: 'displayFullTimestampInDataTables',
					localizationKey: 'app.label.DISPLAY_FULL_TIMESTAMP_IN_TABLES',
					type: 'bool',
				},
				{
					value: 'hideInformationNotes',
					localizationKey: 'app.label.HIDE_INFO_NOTES',
					type: 'bool',
				},
				{
					value: 'hideEmbeddedHelp',
					localizationKey: 'app.label.HIDE_EMBEDDED_HELP',
					type: 'bool',
				},
				{
					value: 'debugMode',
					localizationKey: 'app.label.DEBUG_MODE',
					type: 'bool',
					hint: 'app.hint.CONFIG_DEBUG_MODE',
				},
				{
					value: 'betaFunctionality',
					localizationKey: 'app.label.BETA_FUNCTIONALITY',
					type: 'bool',
				},
				{
					value: 'slowNetworkUI',
					localizationKey: 'app.label.SLOW_NETWORK_UI_MODE',
					type: 'bool',
				},
				{
					value: 'highlightInaccessibleLinks',
					localizationKey: 'app.label.HIGHLIGHT_INACCESSIBLE_LINKS',
					type: 'bool',
				},
				{
					value: 'referenceFetchLimit',
					localizationKey: 'app.label.REFERENCE_FETCH_LIMIT',
					type: 'number',
					default: 10,
					hint: 'app.hint.CONFIG_REFERENCE_FETCH_LIMIT',
				},
				{
					value: 'allowParallelChangesInDifferentCrs',
					localizationKey: 'app.label.ALLOW_PARALLEL_CHANGES',
					type: 'bool',
					hint: 'app.hint.CONFIG_ALLOW_PARALLEL_CHANGES',
				},
				{
					value: 'defaultPricing',
					localizationKey: 'app.label.DEFAULT_PRICING',
					type: 'list',
					listName: 'defaultPricing',
					hint: 'app.hint.DEFAULT_PRICING',
				},
			],
			fastTrackConfigs: [
				{
					value: 'enableFastProdPublishing',
					localizationKey: 'app.label.ENABLE_FAST_PUBLISHING',
					type: 'bool',
					disabled: true,
				},
				{
					value: 'enableFastBilling',
					localizationKey: 'app.label.ENABLE_FAST_BILLING',
					type: 'bool',
					disabled: true,
				},
				{
					value: 'defaultFastTrackRuntimeEnvironment',
					localizationKey: 'app.label.DEFAULT_FAST_TRACK_RUNTIME_ENV',
					type: 'reference',
					filterExpression: 'type==catalogRuntime',
					referenceRepositoryName: 'repoConfigurationEnvironment',
					filterOnlyByName: true,
				},
				{
					value: 'defaultFastTrackBillingEnvironment',
					localizationKey: 'app.label.DEFAULT_FAST_TRACK_BILLING_ENV',
					type: 'reference',
					filterExpression: 'type==distributionECAEnvironment',
					referenceRepositoryName: 'repoConfigurationEnvironment',
					disabled: true,
					filterOnlyByName: true,
				},
			],
			localConfigs: [
				{
					value: 'advancedMode',
					localizationKey: 'app.label.ADVANCED_MODE',
					type: 'bool',
					isLocalConfig: true,
					hint: 'app.hint.CONFIG_ADVANCED_MODE',
					permission: enums.PERMISSIONS.LOCAL_CONFIGURATION,
				},
				{
					value: 'uiDebugMode',
					localizationKey: 'app.label.UI_DEBUG_MODE',
					type: 'bool',
					isLocalConfig: true,
					hint: 'app.hint.CONFIG_UI_DEBUG_MODE',
					permission: enums.PERMISSIONS.LOCAL_CONFIGURATION,
				},
			],
			businessConfigs: [
				{
					value: 'allowVersionClosedPrice',
					localizationKey: 'app.label.ALLOW_CLOSED_PRICE_VERSIONING',
					type: 'bool',
					hint: 'app.hint.CONFIG_ALLOW_CLOSED_PRICE_VERSIONING',
				},
			],
			defaultTimezoneValue: null,
			timezoneUpdateDisabled: true,
		};
	},
	computed: {
		availableTimezones() {
			return this.$moment.tz.names();
		},
	},
	methods: {
		purgeUiCache() {
			this.$store.dispatch('cache/purgePromiseCache');
		},
		changeTimezone(setter, item, event) {
			setter(item, event);
			this.timezoneUpdateDisabled = !event;
		},
		applyNewTimeZone(applier, item) {
			applier(item);
			this.timezoneUpdateDisabled = true;
		},
	},
};
</script>

<style scoped></style>
