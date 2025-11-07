<template>
	<v-container v-if="offering" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="offering" :enable-history="false" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs v-model="currentTab" show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary" />
					<v-tab>{{ $t('app.tab.tmo.TLO_CONFIGURATION') }}</v-tab>
					<v-tab>{{ $t('app.tab.tmo.TLO_CHARACTERISTICS') }}</v-tab>
					<v-tab>{{ $t('app.tab.tmo.SLO_CONFIGURATION') }}</v-tab>
					<v-tab v-if="isBusinessAvailable">{{ $t('app.tab.tmo.BUSINESS_RULES') }}</v-tab>
					<v-tab-item>
						<top-level-offering-configuration-view :entity="offering" />
					</v-tab-item>

					<v-tab-item>
						<top-level-offering-characteristics-view :involvements="involvements" />
					</v-tab-item>

					<v-tab-item :eager="true">
						<second-level-offering-configuration-view
							:parent-id="id"
							@handleSloList="handleSloList"
						/>
					</v-tab-item>
					<v-tab-item>
						<business-rules-view :parent-id="id" :sloList="sloList" />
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
import TopLevelOfferingConfigurationView from '@/components/tmo/offerings/top-level-offerings/tlo-configuration/TopLevelOfferingConfigurationView';
import TopLevelOfferingCharacteristicsView from '@/components/tmo/offerings/top-level-offerings/characteristic/TopLevelOfferingCharacteristicsView';
import SecondLevelOfferingConfigurationView from '@/components/tmo/offerings/top-level-offerings/slo-configuration/SecondLevelOfferingConfigurationView';
import BusinessRulesView from '@/components/tmo/offerings/top-level-offerings/business-rules/BusinessRulesView';
import { EventBus } from '@/plugins/event-bus';
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';

export default {
	name: 'TopLevelOfferingDetailsViewComponent',
	components: {
		BusinessRulesView,
		EntityDetailsViewHeader,
		EntityViewLoader,
		TopLevelOfferingConfigurationView,
		TopLevelOfferingCharacteristicsView,
		SecondLevelOfferingConfigurationView,
	},
	props: {
		id: {
			type: String,
		},
	},
	computed: {
		...mapGetters('config', ['getSystemInfo']),
		isBusinessAvailable() {
			return this.getSystemInfo?.acrEnabled === 'true';
		},
	},
	data() {
		return {
			offering: null,
			involvements: null,
			currentTab: 0,
			sloList: [],
		};
	},
	created() {
		this.fetch();
	},
	methods: {
		fetch() {
			RepositoryFactory.get('repoTopLevelOffering')
				.get(this.id)
				.then(({ data: offering }) => {
					this.offering = offering;
					this.involvements = this.getOfferingCharacteristicsInvolvement(offering.involvements);

					this.$store.dispatch('catalog/setContextEntity', {
						id: this.id,
						value: offering,
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		handleSloList(list) {
			this.sloList = list;
		},
		getOfferingCharacteristicsInvolvement(involvements) {
			const characteristics = involvements ?? [];
			return characteristics.map(
				({
					id,
					name,
					mandatory,
					modifiable,
					offeringCharacteristic,
					defaultValue,
					defaultListValue,
					defaultOverrides,
					textDefaultValue,
				}) => {
					let charInvolvement = {
						id: id,
						name: name,
						mandatory: mandatory,
						offeringCharacteristic: offeringCharacteristic,
						modifiable: modifiable,
						defaultOverrides: defaultOverrides,
					};
					if (defaultValue) {
						charInvolvement = {
							...charInvolvement,
							defaultValue,
						};
					}

					if (!defaultValue && defaultListValue) {
						charInvolvement = {
							...charInvolvement,
							defaultValue: defaultListValue.name,
						};
					}
					if (!defaultValue && textDefaultValue) {
						charInvolvement = {
							...charInvolvement,
							defaultValue: textDefaultValue,
						};
					}
					return charInvolvement;
				}
			);
		},
	},
};
</script>

<style scoped></style>
