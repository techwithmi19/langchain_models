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

					<v-tab>{{ $t('app.tab.tmo.SLO_CONFIGURATION') }}</v-tab>
					<v-tab>{{ $t('app.tab.tmo.SLO_CHARACTERISTICS') }}</v-tab>
					<v-tab v-if="offering && offering.billable">{{ $t('app.tab.tmo.SLO_PRICING') }}</v-tab>

					<v-tab-item>
						<second-level-offering-configuration-view-component :offering="offering" />
					</v-tab-item>

					<v-tab-item>
						<second-level-offering-characteristics-involvement-component
							:offering-characteristics="offeringCharacteristics"
						/>
					</v-tab-item>

					<v-tab-item>
						<entity-list
							hide-creation-button
							permission-type="SLOOfferingsPricePlans"
							:auto-inject-actions="false"
							:parent-entity-id="offering.id"
						/>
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
import SecondLevelOfferingCharacteristicsInvolvementComponent from '@/components/tmo/offerings/second-level-offerings/characteristics-involvement/SecondLevelOfferingCharacteristicsInvolvementComponent';
import SecondLevelOfferingConfigurationViewComponent from '@/components/tmo/offerings/second-level-offerings/configuration/SecondLevelOfferingConfigurationViewComponent';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityList from '@/components/commons/EntityList';

export default {
	name: 'SecondLevelOfferingDetailsViewComponent',
	components: {
		SecondLevelOfferingCharacteristicsInvolvementComponent,
		SecondLevelOfferingConfigurationViewComponent,
		EntityDetailsViewHeader,
		EntityViewLoader,
		EntityList,
	},
	props: {
		id: {
			type: String,
		},
	},
	data() {
		return {
			currentTab: 0,
			offering: null,
			offeringCharacteristics: [],
		};
	},
	created() {
		this.fetch();
	},
	activated() {
		this.$store.dispatch('catalog/setContextEntity', {
			id: this.id,
			value: this.offering,
		});
	},
	methods: {
		fetch() {
			RepositoryFactory.get('repoSecondLevelOffering')
				.get(this.id)
				.then(({ data: offering }) => {
					this.offering = offering;
					this.offeringCharacteristics = this.getOfferingCharacteristicsInvolvement(offering);

					this.$store.dispatch('catalog/setContextEntity', {
						id: this.id,
						value: offering,
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		getOfferingCharacteristicsInvolvement(offering) {
			const characteristics = offering.characteristics ?? [];
			return characteristics.map(
				({
					name,
					offeringCharacteristic,
					defaultValue,
					defaultListValue,
					defaultListValues,
					overrideCharInvolvements,
					defaultOverrides,
				}) => {
					let charInvolvement = {
						name: name,
						defaultListValues: defaultListValues,
						defaultOverrides: defaultOverrides,
					};
					if (offeringCharacteristic) {
						charInvolvement = {
							...charInvolvement,
							characteristicValues: overrideCharInvolvements
								? offeringCharacteristic.characteristicValues
								: null,
							min: overrideCharInvolvements ? offeringCharacteristic.min : null,
							max: overrideCharInvolvements ? offeringCharacteristic.max : null,
							externalName: offeringCharacteristic.externalName,
						};
					}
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
					return charInvolvement;
				}
			);
		},
	},
};
</script>

<style scoped></style>
