<template>
	<v-expansion-panels v-model="panels" multiple>
		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.BUSINESS_BARRING_SPECIFICATIONS') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					permission-type="BusinessBarringSpecification"
					:card-wrapper="false"
					table-no-padding
					entity-type="temporal"
					temporal-entity-allow-delete-only-first-version
					fetch-references
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>

		<v-expansion-panel>
			<v-expansion-panel-header>
				{{ $t('app.label.TECHNICAL_BARRING_SPECIFICATIONS') }}
			</v-expansion-panel-header>
			<v-expansion-panel-content>
				<entity-list
					permission-type="ProductTechnicalBarringSpecification"
					:card-wrapper="false"
					table-no-padding
					entity-type="immutable"
					fetch-references
				/>
			</v-expansion-panel-content>
		</v-expansion-panel>
	</v-expansion-panels>
</template>

<script>
import { mapGetters } from 'vuex';
import EntityList from '@/components/commons/EntityList';

export default {
	name: 'BarringSpecificationsListView',
	components: { EntityList },
	data() {
		return {
			panels: [0, 1],
		};
	},
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
			getReadableFetchMode: 'getReadableFetchMode',
		}),
	},
};
</script>

<style scoped></style>
