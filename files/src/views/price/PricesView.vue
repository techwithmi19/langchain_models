<template>
	<div>
		<v-card class="mb-4 elevation-1 pa-3">
			<v-row>
				<v-col align-self="center" lg="4" xl="4" md="6" sm="12">
					<entity-reference-field-autocomplete
						v-model="selectedProductOffering"
						:label="$t('app.label.SELECT_PRODUCT_OFFERING')"
						:items="productOfferings"
						item-value="id"
						item-text="name"
						return-object
						clearable
						hide-details
						force-show-link
						force-show-refresh-button
						form-action="view"
						filled
						rounded
						@handleEntityReferenceFieldLookup="fetchProductOfferings"
					/>
				</v-col>
				<v-col align-self="center" lg="4" xl="4" md="6" sm="12">
					<div
						v-if="computedSelectedTemplate"
						class="d-flex flex-row align-center justify-start body-2 niagara--text"
					>
						<span class="mr-1">{{ $t('app.label.TEMPLATE') }}</span>
						<span>{{ computedSelectedTemplate.name }}</span>
						<entity-router-link
							v-if="computedSelectedTemplate"
							:entity="computedSelectedTemplate"
							icon
							icon-size="20"
							no-text
							icon-color="niagara"
						/>
					</div>
				</v-col>
			</v-row>
		</v-card>

		<product-offering-price-list-component2
			v-if="selectedProductOffering"
			:product-offering="selectedProductOffering"
		/>

		<div v-if="!selectedProductOffering" class="pa-10 d-flex flex-row justify-center">
			<span class="display-1 niagara--text">
				{{ $t('app.label.SELECT_PRODUCT_OFFERING') }}
			</span>
		</div>
	</div>
</template>

<script>
import { EventBus } from '@/plugins/event-bus';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import { mapGetters, mapState } from 'vuex';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import ProductOfferingPriceListComponent2 from '../../components/product-offering-price/ProductOfferingPriceListComponent';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';

export default {
	name: 'PricesView',
	components: {
		EntityRouterLink,
		EntityReferenceFieldAutocomplete,
		ProductOfferingPriceListComponent2,
	},
	mixins: [globalFetchMixin],
	data() {
		return {
			productOfferings: [],
			selectedProductOffering: null,
		};
	},
	computed: {
		...mapState('catalog', ['fetchMode', 'fetchModeId']),
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
		...mapGetters('catalog', {
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
		computedSelectedTemplate() {
			return this.selectedProductOffering
				? this.getStoreReferenceValue(
						'ProductOfferingTemplate',
						this.selectedProductOffering.templateId
				  )
				: null;
		},
	},
	created() {
		this.$store.subscribe((mutation, state) => {
			if (mutation.type === 'catalog/setFetchMode') {
				// this.selectedProductOffering = null;
				this.fetchProductOfferings();
			}
		});
	},
	mounted() {
		this.fetchProductOfferings();
	},
	methods: {
		fetchProductOfferings() {
			this.globalFetch('repoProductOffering', this.fetchMode, this.fetchModeId)
				.then((response) => {
					this.productOfferings = response.data;
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
	},
};
</script>

<style scoped></style>
