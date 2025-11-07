<template>
	<div>
		<ServiceFeeChargeModifyModeComponent
			v-if="isModifyPartner"
			@handleEntityCreate="handleEntityCreate"
			@handleEntityEdit="handleEntityEdit"
		></ServiceFeeChargeModifyModeComponent>
		<ServiceFeeChargeCreateModeComponent
			v-else
			@handleEntityCreate="handleEntityCreate"
			@handleEntityEdit="handleEntityEdit"
		></ServiceFeeChargeCreateModeComponent>
	</div>
</template>

<script>
import { mapGetters } from 'vuex';
import { isEmpty } from 'lodash-es';

export default {
	name: 'ServiceFeeChargeComponent',
	components: {
		ServiceFeeChargeCreateModeComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/service-fee-charge/ServiceFeeChargeCreateModeComponent'
			),
		ServiceFeeChargeModifyModeComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/service-fee-charge/ServiceFeeChargeModifyModeComponent'
			),
	},
	computed: {
		...mapGetters('changeRequest', ['getCurrentPartner']),
		isModifyPartner() {
			return !isEmpty(this.getCurrentPartner);
		},
	},
	methods: {
		async handleEntityCreate(entity) {
			await this.$store.dispatch('pricing/setModifyServiceFeePricePlan', false);
			await this.$emit('editServiceFee', null);
			this.$emit('navigateToServiceFee', entity);
		},
		async handleEntityEdit(entity) {
			await this.$store.dispatch(
				'pricing/setModifyServiceFeePricePlan',
				entity?.hideDeleteBtn ?? false
			);
			this.$emit('navigateToServiceFee', entity);
		},
	},
};
</script>

<style scoped></style>
