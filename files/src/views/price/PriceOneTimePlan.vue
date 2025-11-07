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
						<v-card class="pa-4" elevation="1">
							<entity-form
								permission-type="ProdOfferingPriceChargeOneTimePlan"
								details-fields-name="formProdOfferingPriceChargeOneTimePlan"
								entity-repository-name="repoProdOfferingPriceChargeOneTimePlan"
								:reference-query-filters="{
									pricePolicyConditionIds: computedPricePolicyConditionsFilter,
								}"
								:input-entity="pricePlan"
								@entitySaved="handleEntitySaved"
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
						</v-card>
					</v-tab-item>
				</v-tabs>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import EntityDetailsViewHeader from '@/components/commons/EntityDetailsViewHeader';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import EntityForm from '@/components/commons/EntityForm';
import EntityValueRender from '@/components/commons/EntityValueRender';

export default {
	name: 'PriceOneTimePlan',
	components: { EntityValueRender, EntityForm, EntityDetailsViewHeader },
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
			pricePlan: null,
			productOffering: null,
		};
	},
	computed: {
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
			RepositoryFactory.get(TypeMetaFactory.getRepoName('ProdOfferingPriceChargeOneTimePlan'))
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
	},
};
</script>

<style scoped></style>
