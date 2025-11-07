<template>
	<div v-if="item.type === 'ProductOfferingRelation'">
		<v-icon color="blue-grey--text">{{ globalIcons.productOfferingRelation.field }}</v-icon>
		<span class="caption blue-grey--text">
			{{ $t('app.label.LEFT_SQUARE_BRACKETS') }}{{ item.originalEntity.productOfferingRelationType
			}}{{ $t('app.label.RIGHT_SQUARE_BRACKETS') }}
		</span>
	</div>
	<div v-else-if="item.type === 'ProdOfferingRelationOverride'">
		<v-icon color="blue-grey">
			{{ globalIcons.productOfferingOverride.relation.outOfContext.field }}
		</v-icon>
		<span class="caption blue-grey--text">
			{{ $t('app.label.LEFT_SQUARE_BRACKETS') }}{{ item.originalEntity.productOfferingRelationType
			}}{{ $t('app.label.RIGHT_SQUARE_BRACKETS') }}
		</span>
	</div>
	<div v-else-if="item.type === 'ProductOfferingHierarchicalCategory'">
		<v-icon color="deep-purple darken-1">
			{{ globalIcons.productOfferingHierarchicalCategory.node }}
		</v-icon>
	</div>
	<div v-else-if="item.type === 'ProductOfferingContextKey'">
		<v-icon color="orange">{{ globalIcons.productOfferingContextKey.field }}</v-icon>
	</div>
	<div v-else-if="item.type === 'ProdOfferingCharInvolvement'">
		<v-icon color="orange">{{ globalIcons.prodOfferingCharInvolvement.header }}</v-icon>
	</div>
	<div v-else-if="item.type === 'ProductOfferingCharacteristic'">
		<v-icon color="orange">{{ globalIcons.productOfferingCharacteristic.header }}</v-icon>
	</div>
	<div v-else-if="item.type === 'ProductOfferingTemplate'">
		<v-icon color="primary">{{ globalIcons.productOfferingTemplate.header }}</v-icon>
	</div>
	<div v-else-if="item.type === 'ProdOfferingCharInvolvementAvailableValue'">
		<v-icon color="green">
			{{ globalIcons.prodOfferingCharInvolvementAvailableValue.header }}
		</v-icon>
	</div>
	<div v-else-if="item.type === 'ProductOffering'">
		<v-icon color="primary">{{ globalIcons.productOffering.header }}</v-icon>
	</div>
	<div v-else-if="item.type === 'ProdCatProdOfferAll'">
		<v-icon color="orange">{{ globalIcons.prodCatProdOfferAll.header }}</v-icon>
	</div>
	<div v-else-if="item.type === 'ProdCatProdOffer'">
		<v-icon color="orange">{{ globalIcons.prodCatProdOfferAll.field }}</v-icon>
	</div>
	<div v-else-if="item.type === 'EligibilityCondition'">
		<v-icon color="orange">{{ globalIcons.eligibility.condition.header }}</v-icon>
	</div>

	<div v-else-if="item.type === 'Market'">
		<v-tooltip bottom>
			<template v-slot:activator="{ on }">
				<v-icon color="deep-purple darken-1" v-on="on">
					{{ globalIcons.eligibility.market.header }}
				</v-icon>
			</template>
			<span>{{ $t('app.dynamic.types.full.Market') }}</span>
		</v-tooltip>
	</div>

	<div v-else-if="item.type === 'Brand'">
		<v-tooltip bottom>
			<template v-slot:activator="{ on }">
				<v-icon color="deep-purple darken-1" v-on="on">
					{{ globalIcons.eligibility.brand.header }}
				</v-icon>
			</template>
			<span>{{ $t('app.dynamic.types.full.Brand') }}</span>
		</v-tooltip>
	</div>

	<div v-else-if="item.type === 'DistributionChannel'">
		<v-tooltip bottom>
			<template v-slot:activator="{ on }">
				<v-icon color="deep-purple darken-1" v-on="on">
					{{ globalIcons.eligibility.distributionChannel.header }}
				</v-icon>
			</template>
			<span>{{ $t('app.dynamic.types.full.DistributionChannel') }}</span>
		</v-tooltip>
	</div>

	<div v-else-if="item.type === 'CustomerCategory'">
		<v-tooltip bottom>
			<template v-slot:activator="{ on }">
				<v-icon color="deep-purple darken-1" v-on="on">
					{{ globalIcons.eligibility.customerCategory.header }}
				</v-icon>
			</template>
			<span>{{ $t('app.dynamic.types.full.CustomerCategory') }}</span>
		</v-tooltip>
	</div>
</template>
<script>
import icons from '../../../../utils/mixins/icons/icons-configuration';

export default {
	name: 'ProductOfferingStructureIconComponent',
	mixins: [icons],
	props: {
		item: {
			type: Object,
		},
		contextKeys: {
			type: Array,
		},
	},
};
</script>
