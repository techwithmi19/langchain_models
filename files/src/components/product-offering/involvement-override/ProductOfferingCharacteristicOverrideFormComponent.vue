<template>
	<div>
		<span>
			{{ involvement ? involvement.name : '' }}
		</span>

		<product-offering-characteristic-override-main-form-component
			:product-offering="productOffering"
			:input-entity="involvementOverride"
			:action-override="actionOverride"
			:default-values="computedDefaultValues"
			structure-mode
			@entityCreated="entityCreated"
			@entitySaved="entitySaved"
			@actionDiscardCreateEditEntity="actionDiscardCreateEditEntity"
		/>
	</div>
</template>

<script>
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';

import ProductOfferingCharacteristicOverrideMainFormComponent from './ProductOfferingCharacteristicOverrideMainFormComponent';

export default {
	name: 'ProductOfferingCharacteristicOverrideFormComponent',
	components: {
		ProductOfferingCharacteristicOverrideMainFormComponent,
	},
	mixins: [globalFetchMixin],
	props: {
		productOffering: {
			type: Object,
			required: true,
		},
		involvement: {
			type: Object,
		},
		involvementOverride: {
			type: Object,
		},
		actionOverride: {
			type: String,
		},
		noDelete: {
			type: Boolean,
		},
	},
	data: () => ({
		entityDeleteDialog: false,
	}),
	computed: {
		computedDefaultValues() {
			if (this.actionOverride === 'create') {
				return {
					productOfferingCharacteristicInvolvementId: this?.involvement?.id || null,
				};
			} else {
				return null;
			}
		},
	},
	methods: {
		entityCreated(entity) {
			this.$emit('poCharInvolvementOverrideCreated', entity);
		},
		entitySaved(entity) {
			this.$emit('poCharInvolvementOverrideSaved', entity);
		},
		actionDiscardCreateEditEntity() {
			this.$emit('poCharInvolvementOverrideDiscarded');
		},
	},
};
</script>

<style scoped></style>
