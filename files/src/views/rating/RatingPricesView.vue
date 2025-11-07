<template>
	<div>
		<v-card elevation="1" class="pa-2 mb-2">
			<div class="d-flex flex-row justify-end">
				<entity-reference-field-autocomplete
					v-model="productOffering"
					class="col-4 ma-0"
					:label="$t('app.label.SELECT_PRODUCT_OFFERING')"
					:items="POWithoutSaleType"
					return-object
					clearable
					hide-details
					filled
					rounded
					@handleEntityReferenceFieldLookup="fetchProductOfferings"
				/>
			</div>
		</v-card>

		<rating-prices-list-component
			v-if="productOffering"
			class="py-2"
			:product-offering="productOffering"
		/>

		<div class="py-2">
			<v-alert
				type="info"
				border="left"
				colored-border
				color="winter_sky"
				class="text-justify body-2 ma-0 elevation-1"
			>
				{{ $t(`app.tooltip.ratingPriceView.productOfferingId`) }}
			</v-alert>
		</div>

		<div v-if="!productOffering" class="pa-10 d-flex flex-row justify-center">
			<span class="display-1 niagara--text">
				{{ $t('app.label.SELECT_PRODUCT_OFFERING') }}
			</span>
		</div>

		<user-interface-debug>
			<div>{{ $options.name }}</div>
			<div>{{ `Selection fetch mode: ${fetchMode}, selection fetch id: ${fetchModeId}` }}</div>
		</user-interface-debug>
	</div>
</template>

<script>
import RatingPricesListComponent from '../../components/rating/RatingPricesListComponent';
import { EventBus } from '../../plugins/event-bus';
import { globalFetchMixin } from '../../utils/repository/GlobalFetchFactory';
import { mapGetters, mapState } from 'vuex';
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import UserInterfaceDebug from '@/components/commons/utils/UserInterfaceDebug';

export default {
	name: 'RatingPricesView',
	components: {
		UserInterfaceDebug,
		EntityReferenceFieldAutocomplete,
		RatingPricesListComponent,
	},
	mixins: [globalFetchMixin],
	data() {
		return {
			productOfferings: [],
			productOffering: null,
		};
	},
	computed: {
		...mapState('catalog', ['fetchMode', 'fetchModeId']),
		...mapGetters('config', {
			getUiDebugMode: 'getUiDebugMode',
		}),
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
		POWithoutSaleType() {
			return this.productOfferings.filter((el) => {
				return el.productOfferingTemplate && !el.productOfferingTemplate['isProductWithSaleType'];
			});
		},
	},
	created() {
		this.$store.subscribe((mutation, state) => {
			if (mutation.type === 'catalog/setFetchMode') {
				// this.productOffering = null;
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
