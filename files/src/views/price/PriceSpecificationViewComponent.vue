<template>
	<v-container v-if="priceSpec" fluid>
		<v-row>
			<v-col class="d-flex flex-row align-center justify-space-between">
				<entity-details-view-header :entity="priceSpec" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>

					<v-tab-item>
						<v-expansion-panels v-model="panel">
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.DETAILS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										details-fields-name="formProdOfferingPriceSpecification"
										entity-repository-name="repoProdOfferingPriceSpecification"
										:input-entity="priceSpec"
										permission-type="ProdOfferingPriceSpecification"
										:disable-actions="isDisableActions"
										@entitySaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import { mapGetters } from 'vuex';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityForm from '@/components/commons/EntityForm';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntitySelectionFetchMode from '../../utils/mixins/EntitySelectionFetchMode';

export default {
	name: 'PriceSpecificationViewComponent',
	components: {
		EntityForm,
		EntityViewLoader,
		EntityDetailsViewHeader,
	},
	mixins: [EntitySelectionFetchMode],
	props: {
		id: {
			type: String,
			required: true,
		},
		changeRequestId: {
			type: String,
		},
	},
	data: () => ({
		panel: 0,
		priceSpec: null,
		selectionFetchMode: null,
		selectionFetchModeId: null,
	}),
	computed: {
		...mapGetters('config', {
			getAdvancedMode: 'getAdvancedMode',
		}),
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
		...mapGetters('applicationState', {
			getFeatureState: 'getFeatureState',
		}),
		isDisableActions() {
			return !this.getFeatureState('isAllowPriceSpecificationModification');
		},
	},
	watch: {
		id() {
			this.fetch();
		},
		changeRequestId() {
			this.fetch();
		},
	},
	mounted() {
		this.fetch();
	},
	activated() {
		this.$store.dispatch('catalog/setContextEntity', {
			id: this.id,
			value: this.priceSpec,
		});
	},
	methods: {
		fetch() {
			RepositoryFactory.get('repoProdOfferingPriceSpecification')
				.get(this.id, this.changeRequestId)
				.then((response) => {
					if (response.data && response.data.length > 1) {
						EventBus.$emit(
							'global-info',
							'More than one Price Specifications was fetched - the first one is picked'
						);
					}
					this.priceSpec = response.data[0];

					let fetchMode = this.calculateSelectionFetchMode(response.data[0]);
					if (fetchMode) {
						this.selectionFetchMode = fetchMode.selectionFetchMode;
						this.selectionFetchModeId = fetchMode.selectionFetchModeId;
					}

					this.$store.dispatch('catalog/setContextEntity', {
						id: this.id,
						value: response.data[0],
					});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		entitySaved() {
			this.fetch();
		},
	},
};
</script>
