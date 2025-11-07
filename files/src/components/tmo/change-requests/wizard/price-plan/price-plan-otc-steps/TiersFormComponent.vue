<template>
	<TiersOTCCreateMode
		v-if="!isModifyOTCPricePlan"
		:editOtc="editOtc"
		:otcFee="otcFee"
		:step="step"
		:partner="partner"
	/>
	<TiersOTCEditMode
		v-else
		:otcFeeId="editOtcId"
		:ratingAccountNum="partner?.rbmRatingAccountNbr"
		:partnerId="partner?.id"
		:chipItemsConfiguration="chipItems"
	/>
</template>

<script>
import TiersOTCCreateMode from '@/components/tmo/change-requests/wizard/price-plan/price-plan-otc-steps/otc-subtubs/tiers/TiersOTCCreateMode';
import TiersOTCEditMode from '@/components/tmo/change-requests/wizard/price-plan/price-plan-otc-steps/otc-subtubs/tiers/TiersOTCEditMode';
import { mapGetters } from 'vuex';

export default {
	name: 'TiersFormComponent',
	components: { TiersOTCCreateMode, TiersOTCEditMode },
	props: {
		step: {
			type: Number,
		},
		otcFee: {
			type: Object,
		},
		editOtc: {
			type: Object,
		},
		partner: {
			type: Object,
		},
		editOtcId: {
			type: String,
		},
		chipItems: {
			type: Array,
		},
	},
	data() {
		return {};
	},
	computed: {
		...mapGetters('pricing', [
			'isModifyOTCPricePlan',
			'isModifyPricePlan',
			'getRatingAccountNum',
			'getPricePlanItems',
		]),
	},
	created() {},
};
</script>

<style scoped></style>
