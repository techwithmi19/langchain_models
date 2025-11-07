<template>
	<entity-form-reference-field
		v-model="dataValue"
		:label="label"
		:form-field="formField"
		:disabled="disabled"
		:readonly="readonly"
		:errors="errorMessages"
		:return-object="returnObject"
		:filled="getFormGlobalInputsStyleConfig.filled"
		:rounded="getFormGlobalInputsStyleConfig.rounded"
		:dense="getFormGlobalInputsStyleConfig.dense"
		:outlined="getFormGlobalInputsStyleConfig.outlined"
		:background-color="getFormGlobalInputsStyleConfig.backgroundColor"
		@input="$emit('input', $event)"
		@focus="$emit('focus', $event)"
		@blur="$emit('blur', $event)"
	/>
</template>

<script>
import { mapGetters } from 'vuex';
import EntityFormReferenceField from '@/components/commons/EntityFormReferenceField';

export default {
	name: 'PriceKeyTangibleProductSaleTypeComponent',
	components: {
		EntityFormReferenceField,
	},
	props: {
		// eslint-disable-next-line vue/require-prop-types
		value: {},
		templateId: {
			type: String,
		},
		label: {
			type: String,
		},
		disabled: {
			type: Boolean,
			default: false,
		},
		readonly: {
			type: Boolean,
			default: false,
		},
		errorMessages: {
			type: Array,
		},
		returnObject: {
			type: Boolean,
			default: false,
		},
		formField: {
			type: Object,
			default: function () {
				return {
					type: 'reference',
					referenceRepositoryName: 'repoTangibleProductSaleType',
				};
			},
		},
	},
	data: () => ({
		dataValue: null,
		saleTypeLinks: [],
	}),
	computed: {
		...mapGetters('catalog', {
			getStoreReferenceValues: 'getStoreReferenceValues',
		}),
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
		...mapGetters('applicationState', {
			getFormGlobalInputsStyleConfig: 'getFormGlobalInputsStyleConfig',
		}),
		computedSaleTypes() {
			return this.getStoreReferenceValues('TangibleProductSaleType');
		},
	},
	watch: {
		value: {
			handler(value) {
				this.dataValue = value;
			},
		},
		templateId() {
			// this.loadSaleTypes();
		},
	},
	mounted() {
		this.dataValue = this.value;
		// this.loadSaleTypes();
	},
	methods: {
		// loadSaleTypes() {
		// 	if (!this.computedTemplate?.isProductWithSaleType) {
		// 		return [];
		// 	}
		// 	RepositoryFactory.get('repoProductOfferingTemplateToBillingSpecification')
		// 		.getMergedByCRId({
		// 			changeRequestId: this.getSelectedChangeRequestId,
		// 			parentId: this.templateId,
		// 		})
		// 		.then((response) => {
		// 			this.saleTypeLinks = response.data;
		// 		})
		// 		.catch((error) => {
		// 			EventBus.$emit('global-error', error);
		// 		});
		// },
	},
};
</script>
