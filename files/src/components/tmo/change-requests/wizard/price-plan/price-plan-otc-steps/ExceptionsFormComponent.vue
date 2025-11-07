<template>
	<ExceptionsOTCCreateMode
		v-if="!isModifyOTCPricePlan"
		:editOtc="editOtc"
		ref="exceptionsCreateMode"
		:otcFee="otcFee"
		:step="step"
		:partner="partner"
		@disableSaveOTC="setDisableSave"
	/>
	<ExceptionsOTCEditMode
		v-else
		:editOtc="editOtc"
		ref="exceptionsCreateMode"
		:otcFee="otcFee"
		:step="step"
		:chipsItems="chipItems"
		:otcFeeId="editOtcId"
		:ratingAccountNum="partner?.rbmRatingAccountNbr"
		:partnerId="partner?.id"
		@disableSaveOTC="setDisableSave"
	/>
</template>

<script>
import ExceptionsOTCCreateMode from '@/components/tmo/change-requests/wizard/price-plan/price-plan-otc-steps/otc-subtubs/otc-exceptions/ExceptionsOTCCreateMode';
import ExceptionsOTCEditMode from '@/components/tmo/change-requests/wizard/price-plan/price-plan-otc-steps/otc-subtubs/otc-exceptions/ExceptionsOTCEditMode';
import { mapGetters } from 'vuex';

export default {
	name: 'ExceptionsFormComponent',
	components: { ExceptionsOTCCreateMode, ExceptionsOTCEditMode },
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
		chipItems: {
			type: Array,
		},
		editOtcId: {
			type: String,
		},
		partner: {
			type: Object,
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
	methods: {
		setDisableSave(disable) {
			this.$emit('disableSaveOTC', disable);
		},
	},
	created() {},
};
</script>

<style scoped></style>
