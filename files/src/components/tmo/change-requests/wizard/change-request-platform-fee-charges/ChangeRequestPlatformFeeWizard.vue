<template>
	<div>
		<entity-wizard
			ref="platformFeeWizard"
			:steps="steps"
			:disabled-next="validateNext"
			:disabled-save="disableSave"
			:hideHeader="true"
			@save="handleSavePlatformCharge"
			@cancelClick="closePlatformWizard"
		>
			<template v-slot:platformFee="{ step }">
				<PlatformFeeChargeComponent
					ref="platformFeeCharge"
					:editPlatformFeePricing="editPlatformFeePricing"
					:partner="partner"
					@validateEntityForm="validateEntityForm"
				></PlatformFeeChargeComponent>
			</template>
		</entity-wizard>
	</div>
</template>

<script>
import EntityWizard from '@/components/commons/EntityWizard';

export default {
	name: 'ChangeRequestPlatformFeeChargesWizard',
	components: {
		EntityWizard,
		PlatformFeeChargeComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/price-plan/platform-fee-charge/PlatformFeeChargeComponent'
			),
	},
	props: {
		partner: {
			type: Object,
		},
		editPlatformFeePricing: {
			type: Object,
		},
	},
	data() {
		return {
			steps: [
				{
					step: 1,
					name: 'platformFee',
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
	methods: {
		closePlatformWizard() {
			this.$emit('closeWizard');
		},
		handleSavePlatformCharge() {
			const formRef = this.$refs?.platformFeeCharge?.$refs?.form;
			if (formRef) {
				formRef.savePlatformFeeCharge();
			}
			this.closePlatformWizard();
		},
		validateEntityForm(valid) {
			this.disableSave = !valid;
		},
	},
};
</script>

<style scoped></style>
