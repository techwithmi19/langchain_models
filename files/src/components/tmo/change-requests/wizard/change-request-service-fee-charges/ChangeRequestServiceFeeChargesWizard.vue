<template>
	<entity-wizard
		ref="serviceFeeWizard"
		:steps="steps"
		:disabled-next="validateNext"
		:disabled-save="disableSave"
		:hideHeader="true"
		@save="handleSaveServiceFeeCharge"
		@cancelClick="closeServiceFeeWizard"
	>
		<template v-slot:serviceFee="{ step }">
			<ServiceFeeChargeComponent
				:editServiceFeePricing="editServiceFeePricing"
				:partner="partner"
				ref="serviceFeeCharge"
				@validateEntityForm="validateEntityForm"
			></ServiceFeeChargeComponent>
		</template>
	</entity-wizard>
</template>

<script>
import EntityWizard from '@/components/commons/EntityWizard';

export default {
	name: 'ChangeRequestServiceFeeChargesWizard',
	components: {
		EntityWizard,
		ServiceFeeChargeComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/service-fee-charge/ServiceFeeChargeComponent'
			),
	},
	props: {
		partner: {
			type: Object,
		},
		editServiceFeePricing: {
			type: Object,
		},
	},
	data() {
		return {
			steps: [
				{
					step: 1,
					name: 'serviceFee',
					rules: [
						() => {
							return true;
						},
					],
				},
			],
			validateNext: false,
			disableSave: false,
		};
	},
	computed: {},
	mounted() {},
	methods: {
		closeServiceFeeWizard() {
			this.$emit('closeWizard');
		},
		handleSaveServiceFeeCharge() {
			const formRef = this.$refs?.serviceFeeCharge?.$refs?.form;
			if (formRef) {
				formRef.SaveServiceFeeCharge();
			}
			this.closeServiceFeeWizard();
		},
		validateEntityForm(valid) {
			this.disableSave = !valid;
		},
	},
};
</script>

<style scoped></style>
