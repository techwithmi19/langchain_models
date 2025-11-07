<template>
	<div>
		<div class="text-h6 d-flex flex-row align-center mb-3">
			<span class="mr-2">
				<a class="hyperlink-black" @click.stop="navigateTo">
					<!--					<entity-truncated-field :field-text="pricePlan.name" />-->
					{{ pricePlan.name }}
				</a>
			</span>
		</div>
		<div class="d-flex flex-row align-center mb-3">
			<span class="mr-3 pigeon--text">
				{{ $t('app.entity.CURRENCY') }}
			</span>
			<entity-value-render
				:entity="pricePlan"
				fetch-reference
				:definition="{
					value: 'currencyId',
					type: 'reference',
					referenceRepositoryName: 'repoCurrency',
					referenceType: 'Currency',
					link: true,
				}"
			/>
		</div>
		<div class="py-1 mb-3">
			<v-chip
				v-if="pricePlan['isDefaultPrice']"
				small
				class="green font-weight-bold"
				dark
				label
				style="margin: 3px 3px 3px 0"
			>
				{{ $t('app.label.DEFAULT_PRICE') }}
			</v-chip>
			<v-chip v-if="pricePlan['isBasePrice']" small class="green font-weight-bold" dark label>
				{{ $t('app.label.BASE_PRICE') }}
			</v-chip>
		</div>
	</div>
</template>

<script>
import EntityValueRender from '@/components/commons/EntityValueRender';
import { EntityRouteResolver } from '@/utils/TypeRouteList';
// import EntityTruncatedField from '@/components/commons/EntityTruncatedField';

export default {
	name: 'ProductOfferingPricePlanListTitleComponent',
	components: {
		// EntityTruncatedField,
		EntityValueRender,
	},
	props: {
		pricePlan: {
			type: Object,
		},
	},
	methods: {
		navigateTo() {
			EntityRouteResolver.navigateToEntity(this.pricePlan);
		},
	},
};
</script>

<style scoped></style>
