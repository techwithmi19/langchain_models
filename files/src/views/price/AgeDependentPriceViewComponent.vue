<template>
	<v-container v-if="ageDependentPrice" fluid>
		<v-row>
			<v-col class="d-flex flex-row align-center justify-space-between">
				<entity-details-view-header :entity="ageDependentPrice" />
			</v-col>
		</v-row>
		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>
					<v-tab-item>
						<v-expansion-panels v-model="panel" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.DETAILS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										details-fields-name="formProdOfferingPriceAgeDependentPrice"
										entity-repository-name="repoProdOfferingPriceAgeDependentPrice"
										:input-entity="ageDependentPrice"
										permission-type="ProdOfferingPriceАgeDependentPrice"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.AGE_DEPENDENT_PRICE_ITEMS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-list
										v-if="ageDependentPrice"
										entity-name="Аge Dependent Price Item"
										entity-short-name="Аge Dependent Price Item"
										entity-type="immutable"
										permission-type="ProdOfferingPriceAgeDependentPriceItem"
										:parent-entity-id="ageDependentPrice.id"
										:parent-entity-change-request-id="ageDependentPrice.changeRequestId"
										parent-entity-id-key="adpId"
										disable-router-link
										:card-wrapper="false"
										:table-no-padding="true"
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
import EntityList from '@/components/commons/EntityList';

export default {
	name: 'AgeDependentPriceViewComponent',
	components: {
		EntityList,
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
	data() {
		return {
			panel: [0, 1],
			ageDependentPrice: null,
			selectionFetchMode: null,
			selectionFetchModeId: null,
		};
	},
	computed: {
		...mapGetters('config', {
			getUiDebugMode: 'getUiDebugMode',
			getAdvancedMode: 'getAdvancedMode',
		}),
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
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
			value: this.ageDependentPrice,
		});
	},
	methods: {
		fetch() {
			RepositoryFactory.get('repoProdOfferingPriceAgeDependentPrice')
				.get(this.id, this.changeRequestId)
				.then((response) => {
					if (response.data && response.data.length > 1) {
						EventBus.$emit(
							'global-info',
							'More than one Age Dependent Prices was fetched - the first one is picked'
						);
					}
					this.ageDependentPrice = response.data[0];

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

<style scoped></style>
