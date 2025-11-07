<template>
	<div>
		<v-card class="elevation-1 mb-2 pa-3">
			<v-row>
				<v-col align-self="center" lg="4" xl="4" md="6" sm="12">
					<entity-form-reference-field
						:value="selectedProductOffering"
						:form-field="{
							value: 'productOfferingId',
							type: 'reference',
							referenceRepositoryName: 'repoProductOffering',
							returnObject: true,
						}"
						:label="$t('app.label.PRODUCT_OFFERING')"
						hide-details
						filled
						rounded
						dense
						form-action="edit"
						:override-fetch-mode="getFetchMode"
						:override-fetch-mode-id="getFetchModeId"
						:multiple="multiSelect"
						@input="handleSelectProductOffering"
					/>
				</v-col>
				<v-col align-self="center" lg="4" xl="4" md="6" sm="12">
					<div class="niagara--text d-flex flex-row align-center">
						<template v-if="computedSelectedTemplate">
							<span class="mr-1">{{ $t('app.label.TEMPLATE') }}</span>
							<span class="mr-1">{{ computedSelectedTemplate.name }}</span>
							<entity-router-link
								v-if="computedSelectedTemplate"
								:entity="computedSelectedTemplate"
								icon
								icon-size="20"
								no-text
								icon-color="niagara"
							/>
						</template>
					</div>
				</v-col>
			</v-row>
		</v-card>

		<template v-if="multiSelect">
			<product-offering-price-plan-list-component
				v-if="selectedProductOfferingIds && selectedProductOfferingIds.length > 0"
				:key="renderingKey"
				:product-offering-id="selectedProductOfferingIds"
			/>
		</template>
		<template v-else>
			<product-offering-price-plan-list-component
				v-if="selectedProductOffering && !computedIsOneTimeProductOffering"
				:key="renderingKey"
				:product-offering="selectedProductOffering"
				:product-offering-id="selectedProductOfferingId"
			/>
			<product-offering-price-one-time-plan-list-component
				v-else-if="selectedProductOffering && computedIsOneTimeProductOffering"
				:key="renderingKey"
				:product-offering="selectedProductOffering"
				:product-offering-id="selectedProductOfferingId"
			/>

			<div v-if="!selectedProductOffering" class="pa-10 d-flex flex-row justify-center">
				<span class="display-1 niagara--text">
					{{ $t('app.label.SELECT_PRODUCT_OFFERING') }}
				</span>
			</div>
		</template>
	</div>
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import { mapGetters, mapState } from 'vuex';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import ProductOfferingPricePlanListComponent from '@/components/product-offering-price/price-plans/ProductOfferingPricePlanListComponent';
import ProductOfferingPriceOneTimePlanListComponent from '@/components/product-offering-price/price-plans/ProductOfferingPriceOneTimePlanListComponent';
import EntityFormReferenceField from '@/components/commons/EntityFormReferenceField';
import { v4 as uuidv4 } from 'uuid';

export default {
	name: 'PricePlansView',
	components: {
		EntityFormReferenceField,
		ProductOfferingPriceOneTimePlanListComponent,
		ProductOfferingPricePlanListComponent,
		EntityRouterLink,
	},
	mixins: [globalFetchMixin],
	data() {
		return {
			selectedProductOffering: null,
			selectedProductOfferingId: null,
			renderingKey: '12345',
			multiSelect: false,
			selectedProductOfferingIds: null,
			selectedOneTimeProductOfferingIds: null,
		};
	},
	computed: {
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
		...mapGetters('catalog', {
			getStoreReferenceValue: 'getStoreReferenceValue',
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
		}),
		computedSelectedTemplate() {
			return this.selectedProductOffering
				? this.getStoreReferenceValue(
						'ProductOfferingTemplate',
						this.selectedProductOffering.templateId
				  )
				: null;
		},
		computedIsOneTimeProductOffering() {
			return !!this.selectedProductOffering?.productOfferingTemplate?.['isOneTimeOffering'];
		},
	},
	created() {},
	mounted() {},
	methods: {
		handleSelectProductOffering(event) {
			if (this.multiSelect) {
				this.selectedProductOfferingIds = event
					.filter((el) => !el.productOfferingTemplate.isOneTimeProductOffering)
					.map((el) => el.id);
				this.selectedOneTimeProductOfferingIds = event
					.filter((el) => el.productOfferingTemplate.isOneTimeProductOffering)
					.map((el) => el.id);
			} else {
				if (event) {
					this.selectedProductOfferingId = event.id;
					this.selectedProductOffering = event;
				} else {
					this.selectedProductOfferingId = null;
					this.selectedProductOffering = null;
				}
			}

			this.renderingKey = uuidv4();
		},
	},
};
</script>

<style scoped></style>
