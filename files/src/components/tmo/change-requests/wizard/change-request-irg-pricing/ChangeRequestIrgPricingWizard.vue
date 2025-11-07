<template>
	<entity-wizard
		ref="irgPricingWizard"
		:steps="steps"
		:disabled-next="validateNext"
		:disabled-save="disableSave"
		:hideHeader="true"
		@save="saveIRG"
		@create="saveIRG"
		@cancelClick="closeIRGPricingWizard"
	>
		<template v-slot:irgForm="{ step }">
			<ChangeRequestIrgPricingFormComponent
				ref="irgPricing"
				:partner="partner"
				:editIrgPricing="editIrgPricing"
			/>
		</template>
	</entity-wizard>
</template>

<script>
import EntityWizard from '@/components/commons/EntityWizard';
import { TAB_RESTRICTION_KEYS } from '@/utils/mixins/enums/permissions/permissionKeysEnum';

export default {
	name: 'ChangeRequestIrgPricingWizard',
	components: {
		EntityWizard,
		ChangeRequestIrgPricingFormComponent: () =>
			import(
				'@/components/tmo/change-requests/wizard/change-request-irg-pricing/ChangeRequestIrgPricingFormComponent'
			),
	},
	props: {
		partner: {
			type: Object,
		},
		editIrgPricing: {
			type: Object,
		},
	},
	data() {
		return {
			steps: [
				{
					step: 1,
					name: 'irgForm',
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
		setDisableSave(disable) {
			this.disableSave = disable;
		},
		saveIRG() {
			this.$refs.irgPricing?.saveModifyIrg();
			this.closeIRGPricingWizard();
		},
		closeIRGPricingWizard() {
			this.$emit('closeWizard');
		},
	},
};
</script>

<style scoped></style>
