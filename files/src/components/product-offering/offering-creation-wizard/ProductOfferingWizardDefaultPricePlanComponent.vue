<template>
	<div>
		<template v-if="computedIsOneTimeOffering"></template>
		<template v-else>
			<entity-form
				ref="pricePlan"
				details-fields-name="formProdOfferingPriceChargePlanProdOfferingWizardDetails"
				action-override="create"
				disable-controls
			/>
			<div class="my-3"></div>
			<entity-form
				ref="priceComposite"
				details-fields-name="formProdOfferingPriceChargeCompositeProdOfferingWizard"
				action-override="create"
				disable-controls
			/>
		</template>
	</div>
</template>

<script>
import EntityForm from '../../commons/EntityForm';

export default {
	name: 'ProductOfferingWizardDefaultPricePlanComponent',
	components: { EntityForm },
	props: {
		productOfferingTemplate: {
			type: Object,
		},
	},
	data() {
		return {
			formConfig: {},
		};
	},
	computed: {
		computedIsOneTimeOffering() {
			return !!this.productOfferingTemplate?.['isOneTimeOffering'];
		},
	},
	methods: {
		validate() {
			this.$refs?.pricePlan?.handleEntityChange();
			this.$refs?.priceComposite?.handleEntityChange();
		},
	},
};
</script>

<style scoped></style>
