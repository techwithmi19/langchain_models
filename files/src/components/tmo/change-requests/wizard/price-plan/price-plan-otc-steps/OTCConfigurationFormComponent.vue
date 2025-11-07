<template>
	<OTCConfigurationCreateMode
		v-if="!isModifyOTCPricePlan"
		:editOtc="editOtc"
		ref="configurationCreateMode"
		:step="step"
		:existingOTCS="existingOTCS"
		@otcFeeValue="getOtcFee"
		@nextStepValidationChange="validateNext"
	></OTCConfigurationCreateMode>
	<OTCConfigurationEditMode
		v-else
		:otcFeeId="editOtcId"
		:ratingAccountNum="partner?.rbmRatingAccountNbr"
		:partnerId="partner?.id"
		@chipItems="getAndEmitChipItems"
		@nextStepValidationChange="validateNext"
	/>
</template>

<script>
import { isEmpty } from 'lodash-es';
import OTCConfigurationCreateMode from '@/components/tmo/change-requests/wizard/price-plan/price-plan-otc-steps/otc-subtubs/otc-configuration/OTCConfigurationCreateMode';
import OTCConfigurationEditMode from '@/components/tmo/change-requests/wizard/price-plan/price-plan-otc-steps/otc-subtubs/otc-configuration/OTCConfigurationEditMode';
import { mapGetters } from 'vuex';
import { PRICE_PLAN_STATUSES, PRICE_PLAN_TYPE } from '@/utils/mixins/enums/price/pricePlansEnum';

export default {
	name: 'OTCConfigurationFormComponent',
	components: { OTCConfigurationCreateMode, OTCConfigurationEditMode },
	props: {
		step: {
			type: Number,
		},
		editOtc: {
			type: Object,
		},
		editOtcId: {
			type: String,
		},
		partner: {
			type: Object,
		},
		existingOTCS: {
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
	methods: {
		getAndEmitChipItems(entity) {
			this.$emit('chipItems', entity);
		},
		getOtcFee(entity) {
			this.$emit('otcFee', entity);
		},
		validateNext(valid) {
			this.$emit('nextStepValidationChange', valid);
		},
		getModifiedPricePlanPayload(pricePlanType) {
			// todo refactor logic
			if (isEmpty(this.getPricePlanItems(pricePlanType))) {
				return {};
			}

			const rates = Object.values(this.getPricePlanItems(pricePlanType));
			const pricePlanModifiedPayload = rates
				.filter((rate) => rate.status === PRICE_PLAN_STATUSES.NEW)
				.map((rate) => {
					//delete rate.fakeId;

					return { ...rate };
				});

			const pricePlanDeletedPayload = rates
				.filter((rate) => rate.status === PRICE_PLAN_STATUSES.DELETED)
				.map((rate) => ({ rateId: rate.id, validFrom: rate.validFrom }));

			return { pricePlanModifiedPayload, pricePlanDeletedPayload };
		},
	},
};
</script>

<style scoped></style>
