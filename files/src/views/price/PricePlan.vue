<template>
	<v-container v-if="pricePlan" fluid>
		<v-row>
			<v-col>
				<entity-details-view-header :entity="pricePlan" />
			</v-col>
		</v-row>

		<v-row>
			<v-col>
				<v-tabs show-arrows class="elevation-0" color="primary">
					<v-tabs-slider color="primary"></v-tabs-slider>

					<v-tab>{{ $t('app.label.DETAILS') }}</v-tab>

					<v-tab-item>
						<v-expansion-panels v-model="panels" multiple>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.DETAILS') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<entity-form
										permission-type="ProdOfferingPriceChargePlan"
										details-fields-name="formProdOfferingPriceChargePlan"
										:dynamic-hide-and-nullify-config="dynamicHideInDetailsConfig"
										entity-repository-name="repoProdOfferingPriceChargePlan"
										:reference-query-filters="{
											pricePolicyConditionIds: computedPricePolicyConditionsFilter,
										}"
										:input-entity="pricePlan"
										@entitySaved="handleEntitySaved"
										@actionEditEntity="handleInitEdit"
									>
										<template v-slot:custom.view.tangibleProductSaleTypeId="{ entityToView }">
											<entity-value-render
												:entity="entityToView"
												:definition="{
													value: 'tangibleProductSaleTypeId',
													text: 'Sale Type',
													type: 'reference',
													referenceRepositoryName: 'repoTangibleProductSaleType',
													referenceType: 'TangibleProductSaleType',
													link: true,
												}"
												fetch-reference
											/>
										</template>
									</entity-form>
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
										:input-entity="pricePlan"
										entity-repository-name="repoProdOfferingPriceChargePlan"
										@entityLocalizationSaved="handleEntitySaved"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>

							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.PRICE_COMPOSITES') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<product-offering-price-plan-list-price-composites-component
										:price-plan="pricePlan"
										:product-offering="productOffering"
									/>
								</v-expansion-panel-content>
							</v-expansion-panel>
							<v-expansion-panel>
								<v-expansion-panel-header>
									{{ $t('app.label.ALLOWANCES') }}
								</v-expansion-panel-header>
								<v-expansion-panel-content>
									<product-offering-price-plan-allowances-list-component :price-plan="pricePlan" />
								</v-expansion-panel-content>
							</v-expansion-panel>
						</v-expansion-panels>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { EventBus } from '@/plugins/event-bus';
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import EntityForm from '@/components/commons/EntityForm';
import GlobalTabsMixin from '@/layout/mixin/GlobalTabsMixin';
import { priceAmountsDefinitionList } from '@/components/product-offering-price/ProductOfferingPriceUtils';
import ProductOfferingPricePlanListPriceCompositesComponent from '@/components/product-offering-price/price-plans/components/ProductOfferingPricePlanListPriceCompositesComponent';
import EntityValueRender from '@/components/commons/EntityValueRender';
import ProductOfferingPricePlanAllowancesListComponent from '@/components/product-offering-price/price-plans/components/ProductOfferingPricePlanAllowancesListComponent';
import { mapGetters } from 'vuex';
import EntityLocalizationForm from '@/components/commons/EntityLocalizationForm';

export default {
	name: 'PricePlan',
	components: {
		EntityLocalizationForm,
		ProductOfferingPricePlanAllowancesListComponent,
		ProductOfferingPricePlanListPriceCompositesComponent,
		EntityForm,
		EntityDetailsViewHeader,
		EntityValueRender,
	},
	mixins: [GlobalTabsMixin],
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
			pricePlan: null,
			hasQuantityCharacteristic: false,
			productOffering: null,
			panels: [0, 2, 3],
		};
	},
	computed: {
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
		...mapGetters('config', {
			getLocalizationState: 'getLocalizationState',
		}),
		dynamicHideInDetailsConfig() {
			return {
				quantityPriceCalculationType: (_) => {
					if (this.hasQuantityCharacteristic) return true;
				},
			};
		},
		computedPriceAmounts() {
			return priceAmountsDefinitionList;
		},
		computedPricePolicyConditionsFilter() {
			if (this.productOffering?.templateId) {
				return `productOfferingTemplateId==${this.productOffering?.templateId}`;
			} else return null;
		},
	},
	mounted() {
		this.fetch();
	},
	methods: {
		fetch() {
			RepositoryFactory.get(TypeMetaFactory.getRepoName('ProdOfferingPriceChargePlan'))
				.getWithOpts({
					id: this.id,
					changeRequestId: this.changeRequestId,
					merged: true,
					master: true,
				})
				.then((response) => {
					this.pricePlan = response.data[0];
					this.$store.dispatch('catalog/setContextEntity', {
						id: this.id,
						value: response.data[0],
					});
					if (this.pricePlan.productOfferingId) {
						RepositoryFactory.get(TypeMetaFactory.getRepoName('ProductOffering'))
							.getWithOpts({
								id: this.pricePlan.productOfferingId,
								changeRequestId: this.changeRequestId,
								merged: true,
								master: true,
							})
							.then((resp) => {
								this.productOffering = resp.data[0];
							})
							.catch((error) => {
								EventBus.$emit('global-error', error);
							});
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		handleEntitySaved(entity) {
			if (entity) {
				this.handleEntityChangeForGlobalTabs(entity, this.changeRequestId);
				this.fetch();
			}
		},
		getPriceAmountDefinition(value) {
			return priceAmountsDefinitionList.find((el) => el.value === value);
		},
		handleInitEdit() {
			this.getQuantityCharacteristic();
		},
		getQuantityCharacteristic() {
			if (this.productOffering) {
				let templateId = this.productOffering.templateId;
				RepositoryFactory.get('repoProdOfferingCharInvolvement')
					.getMergedByCRId({
						changeRequestId: this.getSelectedChangeRequestId,
						parentId: templateId,
					})
					.then((response) => {
						let involvements = response.data;
						involvements = involvements.filter((el) => {
							return el.isQuantityCharacteristic;
						});
						if (involvements.length) {
							this.hasQuantityCharacteristic = true;
						} else {
							this.hasQuantityCharacteristic = false;
						}
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			}
		},
	},
};
</script>

<style scoped></style>
