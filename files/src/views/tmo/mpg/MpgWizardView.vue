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
					<v-tab>{{ $t('app.tab.tmo.MPG_TERMS') }}</v-tab>
					<v-tab>{{ $t('app.tab.tmo.MPG_COMMITMENT_CHARGE') }}</v-tab>
					<v-tab>{{ $t('app.tab.tmo.MPG_QUALIFYING_REVENUE') }}</v-tab>

					<v-tab-item>
						<mpg-terms :id="id" @headerData="handleHeaderData"></mpg-terms>
					</v-tab-item>
					<v-tab-item>
						<mpg-commitment-charge-period-component
							:id="id"
						></mpg-commitment-charge-period-component>
					</v-tab-item>
					<v-tab-item>
						<mpg-qualifying-revenue-component
							:id="id"
							:partnerCategory="partnerCategory"
						></mpg-qualifying-revenue-component>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import { mapGetters } from 'vuex';
import MpgTerms from './mpg-tabs/MpgTerms';
import MpgCommitmentChargePeriodComponent from '@/components/tmo/partner/mpg/MpgCommitmentChargePeriodComponent.vue';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';

export default {
	name: 'MpgWizardView',
	components: {
		EntityDetailsViewHeader,
		MpgTerms,
		MpgCommitmentChargePeriodComponent,
		MpgQualifyingRevenueComponent: () =>
			import('@/views/tmo/mpg/mpg-tabs/MpgQualifyingRevenueComponent'),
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
				entity.name = entity.mpgName;
			}
			if (!entity.status) {
				entity.status = {
					value: entity.mpgStatus,
					dictionary: 'mpgStatusList',
				};
			}
			this.headerData = entity;
			this.partnerCategory = entity.acctType;
		},
	},
};
</script>

<style scoped></style>
