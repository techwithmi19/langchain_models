<template>
	<v-expansion-panels v-model="panels" multiple>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.entity.TAX_DEFINITIONS') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					entity-name="Tax Definition"
					entity-short-name="Tax Definition"
					entity-type-name="TaxDefinitionKey"
					permission-type="TaxDefinitionKey"
					entity-type="immutable"
					:show-title="false"
					:card-wrapper="false"
					:table-no-padding="true"
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>

		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.entity.TAX_JURISDICTIONS') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					entity-name="Tax Jurisdiction"
					entity-short-name="Tax Jurisdiction"
					permission-type="TaxJurisdiction"
					entity-type="immutable"
					:show-title="false"
					:card-wrapper="false"
					:table-no-padding="true"
					disable-router-link
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>
	</v-expansion-panels>
</template>

<script>
import EntityList from '@/components/commons/EntityList';

export default {
	name: 'TaxDashboard',
	components: {
		EntityList,
	},
	data() {
		return {
			panels: [0, 1],
		};
	},
};
</script>

<style scoped></style>
