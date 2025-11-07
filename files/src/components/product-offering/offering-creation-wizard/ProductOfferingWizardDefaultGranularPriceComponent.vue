<template>
	<div>
		<div class="d-flex flex-row">
			<v-switch
				v-model="priceEnabled"
				:label="$t('app.label.ADD_DEFAULT_PRICE')"
				color="primary"
				inset
				@change="handleSwitchPrices"
			/>
		</div>
		<entity-form
			v-if="priceEnabled"
			ref="form"
			:details-fields-override="computedBaseFormConfig"
			action-override="create"
			disable-controls
			:reference-query-filters="computedSaleTypeReferenceQueryFilter"
			@entity-updated-with-validators="handleBaseUpdate"
		/>
	</div>
</template>

<script>
import EntityForm from '../../commons/EntityForm';
import cloneDeep from 'lodash-es/cloneDeep';
import set from 'lodash-es/set';

export default {
	name: 'ProductOfferingWizardDefaultGranularPriceComponent',
	components: {
		EntityForm,
	},
	props: {
		productOfferingTemplate: {
			type: Object,
		},
	},
	data() {
		return {
			priceEnabled: false,
			baseData: null,
			baseDataValid: true,
			baseFormConfig: {
				formRows: [
					{
						formRowCols: [
							{
								renderAsRow: true,
								formFields: [
									{
										value: 'priceListId',
										type: 'reference',
										referenceType: 'ProdOfferingPriceList',
										referenceRepositoryName: 'repoProdOfferingPriceList',
										defaultConfigurationKey: 'priceList',
										text: 'Price List',
										vee: 'required',
									},
									{
										value: 'currencyId',
										type: 'reference',
										referenceType: 'Currency',
										referenceRepositoryName: 'repoCurrency',
										defaultConfigurationKey: 'currency',
										text: 'Currency',
										vee: 'required',
									},
								],
							},
						],
					},
				],
			},
			priceFormFields: [
				{
					value: 'priceSpecification',
					type: 'reference',
					referenceRepositoryName: 'repoProdOfferingPriceSpecification',
					referenceType: 'ProdOfferingPriceSpecification',
					returnObject: true,
					text: 'Price Specification',
					vee: 'required',
				},
				{
					value: 'amount',
					text: 'Amount',
					type: 'number-input',
					vee: 'required',
				},
				{
					value: 'revenueCodeId',
					type: 'reference',
					referenceRepositoryName: 'repoRevenueCode',
					referenceType: 'RevenueCode',
					text: 'Revenue Code',
				},
			],
		};
	},
	computed: {
		computedIsProductWithSaleType() {
			return !!this.productOfferingTemplate?.['isProductWithSaleType'];
		},
		computedIsOneTimeOffering() {
			return !!this.productOfferingTemplate?.['isOneTimeOffering'];
		},
		computedSaleTypeReferenceQueryFilter() {
			if (this.computedIsOneTimeOffering) {
				return {
					tangibleProductSaleTypeId: 'productType==ONE_TIME_CHARGE',
				};
			} else {
				return {
					tangibleProductSaleTypeId: 'productType==PRODUCT_TYPE_STANDARD',
				};
			}
		},
		computedBaseFormConfig() {
			let temp = cloneDeep(this.baseFormConfig);
			set(temp, 'formRows[1].formRowCols[0].formFields[0]', {
				value: 'prices',
				type: 'collection',
				text: 'Prices',
			});
			set(
				temp,
				'formRows[1].formRowCols[0].formFields[0].collectionFields.formRows[0].formRowCols[0].formFields',
				this.priceFormFields
			);
			set(
				temp,
				'formRows[1].formRowCols[0].formFields[0].collectionFields.formRows[0].formRowCols[0].renderAsRow',
				true
			);
			if (this.computedIsProductWithSaleType) {
				set(
					temp,
					'formRows[1].formRowCols[0].formFields[0].collectionFields.formRows[1].formRowCols[0].formFields[0]',
					{
						value: 'tangibleProductSaleTypeId',
						type: 'reference',
						referenceRepositoryName: 'repoTangibleProductSaleType',
						text: 'Sale Type',
						vee: 'required',
					}
				);
			}
			return temp;
		},
	},
	methods: {
		handleBaseUpdate(event) {
			this.baseData = event.entity;
			this.baseDataValid = event.validation.valid;
			this.$emit('input', event);
		},
		handleSwitchPrices(event) {
			if (!event) {
				this.$emit('input', {
					validation: {
						valid: true,
					},
				});
			}
		},
		validate() {
			this.$refs?.form?.handleEntityChange();
		},
	},
};
</script>

<style scoped></style>
