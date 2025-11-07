<template>
	<v-container fluid>
		<v-row>
			<v-col>
				<entity-details-view-header
					:entity="headerData"
					:enable-status="true"
					:enable-history="false"
				/>
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs v-model="currentTab" show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary" />
					<v-tab>{{ $t('app.tab.tmo.BRPS_TERMS') }}</v-tab>
					<v-tab>{{ $t('app.tab.tmo.BRPS_REVENUE') }}</v-tab>

					<v-tab-item>
						<brps-terms :id="id" @headerData="handleHeaderData"></brps-terms>
					</v-tab-item>
					<v-tab-item>
						<brps-revenue :id="id" :partnerCategory="partnerCategory"></brps-revenue>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import { mapGetters } from 'vuex';
import BrpsTerms from './brps-tabs/BrpsTerms';
import BrpsRevenue from './brps-tabs/BrpsRevenue';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';

export default {
	name: 'BrpsWizardView',
	components: {
		EntityDetailsViewHeader,
		BrpsTerms,
		BrpsRevenue,
	},
	props: {
		id: {
			type: String,
		},
	},
	data() {
		return {
			headerData: {},
			currentTab: 0,
			partnerCategory: null,
		};
	},
	computed: {
		...mapGetters('dictionary', ['getDictionaryListValueText']),
	},
	methods: {
		handleHeaderData(entity) {
			if (!entity.name) {
				entity.name = entity.brpsName;
			}
			if (!entity.status) {
				entity.status = {
					value: entity.brpsStatus,
					dictionary: 'mpgStatusList',
				};
			}
			this.headerData = entity;
			this.partnerCategory = entity.partnerCategory;
		},
	},
};
</script>

<style scoped></style>
