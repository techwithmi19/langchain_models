<template>
	<v-container v-if="productCharacteristic" fluid>
		<v-row dense>
			<v-col>
				<entity-details-view-header :entity="productCharacteristic" />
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
										v-if="productCharacteristic"
										details-fields-name="formProductCharacteristicSpecification"
										entity-repository-name="repoProductCharacteristicSpecification"
										permission-type="ProductCharacteristicSpecification"
										:input-entity="productCharacteristic"
										@entitySaved="entitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>

					<v-tab> {{ $t('app.entity.CHARACTERISTIC_VALUES') }} </v-tab>
					<v-tab-item>
						<v-container fluid class="pr-0 pl-0">
							<v-row>
								<product-characteristic-value-list-component
									:product-characteristic="productCharacteristic"
									:parent-id="productCharacteristic.id"
									:change-request-id="productCharacteristic.changeRequestId"
								/>
							</v-row>
						</v-container>
					</v-tab-item>

					<v-tab>
						{{ $t('app.label.EXTENSIONS') }}
					</v-tab>
					<v-tab-item>
						<entity-extensions-wrapper
							v-if="productCharacteristic"
							:input-entity="productCharacteristic"
							input-entity-repo-name="repoProductCharacteristicSpecification"
							reference-type="ProductCharacteristicSpecification"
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
import { EventBus } from '@/plugins/event-bus';
import EntitySelectionFetchMode from '@/utils/mixins/EntitySelectionFetchMode';
import EntityViewLoader from '@/components/commons/EntityViewLoader';
import ProductCharacteristicValueListComponent from '../../components/dictionary/product-specification/ProductCharacteristicValueListComponent';
import EntityExtensionsWrapper from '@/components/commons/utils/EntityExtensionsWrapper';

export default {
	name: 'ProductCharacteristicSpecificationView',
	components: {
		EntityExtensionsWrapper,
		EntityForm,
		EntityViewLoader,
		EntityDetailsViewHeader,
		ProductCharacteristicValueListComponent,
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
			productCharacteristic: null,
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
			let promise = RepositoryFactory.get('repoProductCharacteristicSpecification').get(
				this.id,
				this.changeRequestId
			);
			promise
				.then((response) => {
					this.productCharacteristic = response.data[0];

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
