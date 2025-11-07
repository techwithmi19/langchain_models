<template>
	<v-container v-if="productOfferingCharacteristic" fluid>
		<v-row dense>
			<v-col>
				<entity-details-view-header :entity="productOfferingCharacteristic" />
			</v-col>
		</v-row>
		<v-row dense align="start" align-content="start" justify="start">
			<v-col class="pt-5">
				<v-tabs v-model="currentTab" show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>
						{{ $t('app.label.DETAILS') }}
					</v-tab>
					<v-tab-item>
						<v-expansion-panels v-model="panel">
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.DETAILS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										v-if="productOfferingCharacteristic"
										details-fields-name="formProductOfferingCharacteristic"
										entity-repository-name="repoProductOfferingCharacteristic"
										permission-type="ProductOfferingCharacteristic"
										:input-entity="productOfferingCharacteristic"
										@entitySaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel v-if="getLocalizationState">
								<v-expansion-panel-header>
									<span>
										{{ $t('app.label.LOCALIZATION') }}
										<v-icon small>{{ globalIcons.actions.localize }}</v-icon>
									</span>
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-localization-form
										v-if="productOfferingCharacteristic"
										:input-entity="productOfferingCharacteristic"
										entity-repository-name="repoProductOfferingCharacteristic"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab v-show="productOfferingCharacteristic.isList">
						{{ $t('app.entity.CHARACTERISTIC_VALUES') }}
					</v-tab>
					<v-tab-item>
						<v-container fluid class="pr-0 pl-0">
							<v-row>
								<product-offering-characteristic-value-list-component
									v-if="productOfferingCharacteristic"
									:product-offering-characteristic="productOfferingCharacteristic"
								/>
							</v-row>
						</v-container>
					</v-tab-item>

					<v-tab>{{ $t('app.tab.CHARACTERISTIC_INVOLVEMENTS') }}</v-tab>
					<v-tab-item>
						<product-offering-characteristic-to-involvements-list-component
							:product-offering-characteristic-id="id"
						/>
					</v-tab-item>
					<v-tab>{{ $t('app.tab.OFFER_BY_CHAR_VALUE') }}</v-tab>
					<v-tab-item>
						<product-offering-by-characteristic-value-list-component
							:characteristic="productOfferingCharacteristic"
						/>
					</v-tab-item>

					<v-tab>
						{{ $t('app.label.EXTENSIONS') }}
					</v-tab>
					<v-tab-item>
						<entity-extensions-wrapper
							v-if="productOfferingCharacteristic"
							:input-entity="productOfferingCharacteristic"
							input-entity-repo-name="repoProductOfferingCharacteristic"
							reference-type="ProductOfferingCharacteristic"
							@extendedParametersUpdated="fetch"
							@extendedParametersDeleted="fetch"
							@refresh="fetch"
						/>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
	<entity-view-loader v-else />
</template>

<script>
import { mapGetters } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntityForm from '@/components/commons/EntityForm';
import ProductOfferingCharacteristicValueListComponent from '@/components/product-offering-characteristic/components/ProductOfferingCharacteristicValueListComponent';
import EntityLocalizationForm from '@/components/commons/EntityLocalizationForm';
import { EventBus } from '@/plugins/event-bus';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import ProductOfferingCharacteristicToInvolvementsListComponent from '@/components/product-offering-characteristic/components/ProductOfferingCharacteristicToInvolvementsListComponent';
import ProductOfferingByCharacteristicValueListComponent from '@/components/product-offering-characteristic/components/ProductOfferingByCharacteristicValueListComponent';
import EntityExtensionsWrapper from '@/components/commons/utils/EntityExtensionsWrapper';

export default {
	name: 'ProductOfferingCharacteristicView',
	components: {
		EntityExtensionsWrapper,
		ProductOfferingByCharacteristicValueListComponent,
		ProductOfferingCharacteristicToInvolvementsListComponent,
		EntityForm,
		EntityViewLoader,
		EntityDetailsViewHeader,
		ProductOfferingCharacteristicValueListComponent,
		EntityLocalizationForm,
	},
	mixins: [EntitySelectionFetchMode],
	props: {
		id: {
			type: String,
		},
		changeRequestId: {
			type: String,
		},
	},
	data() {
		return {
			panel: 0,
			extensionsPanels: [0, 1],
			productOfferingCharacteristic: null,
			selectionFetchMode: null,
			selectionFetchModeId: null,
			currentTab: 0,
		};
	},
	computed: {
		...mapGetters('config', {
			getLocalizationState: 'getLocalizationState',
		}),
	},
	watch: {
		id(newVal, oldVal) {
			this.currentTab = 0;
			this.fetch();
		},
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			let promise = RepositoryFactory.get('repoProductOfferingCharacteristic').get(
				this.id,
				this.changeRequestId
			);
			promise
				.then((response) => {
					this.productOfferingCharacteristic = response.data[0];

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
			this.$store.dispatch('catalog/refreshReferenceByType', 'ProductOfferingCharacteristic');
			this.$store.dispatch('catalog/refreshReferenceByType', 'ProductOfferingCharacteristicValue');
		},
	},
};
</script>

<style scoped></style>
