export default {
	entityForms: {
		formProdOfferingPriceAlterationDiscount: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'id',
									text: 'Id',
									type: 'id-label',
								},
							],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'name',
									text: 'Name',
									type: 'text-input',
									notEditable: false,
									vee: 'required|max:100',
								},
							],
						},
						{
							formFields: [
								{
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									pickFromName: true,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'tangibleProductSaleTypeId',
									text: 'Sale Type',
									type: 'reference',
									referenceType: 'TangibleProductSaleType',
									referenceRepositoryName: 'repoTangibleProductSaleType',
								},
							],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'prodOfferingPriceSpecificationId',
									text: 'Price Specification',
									type: 'reference',
									referenceName: 'priceSpecId',
									referenceRepositoryName: 'repoProdOfferingPriceSpecification',
									referenceType: 'ProdOfferingPriceSpecification',
									vee: 'required',
									link: true,
									linkRouteName: 'price-specification',
								},
							],
						},
						{
							formFields: [
								{
									value: 'currencyId',
									text: 'Currency',
									type: 'reference',
									referenceType: 'Currency',
									referenceRepositoryName: 'repoCurrency',
									defaultConfigurationKey: 'currency',
									vee: 'required',
									link: true,
									linkRouteName: 'currency',
								},
							],
						},
						{
							formFields: [
								{
									value: 'revenueCodeId',
									text: 'Revenue Code',
									type: 'reference',
									referenceName: 'revenueCodes',
									referenceRepositoryName: 'repoRevenueCode',
									referenceType: 'RevenueCode',
									filterExpression: 'taxOnly==false',
									referenceCreation: {
										enabled: true,
										form: 'formRevenueCode',
										repository: 'repoRevenueCode',
										title: 'New Revenue Code',
										field: 'revenueCodeId',
										referenceType: 'RevenueCode',
										defaultValue: { taxOnly: false },
									},
								},
							],
						},
					],
				},
				{
					name: 'Row 3.1 (Amount Group Selector)',
					rowGroupSelector: true,
					rowGroup: 'amountType',
					rowGroupName: 'Amount type:',
					rowGroupItemDefault: 'amount',
					rowGroupItems: [
						{
							value: 'amount',
							text: 'Absolute',
						},
						{
							value: 'amountPercentage',
							text: 'Percentage',
						},
					],
					formRowCols: [],
				},
				{
					name: 'Row 4 (Amount, Amount Min, Amount Max)',
					rowGroup: 'amountType',
					rowGroupItem: 'amount',
					formRowCols: [
						{
							formFields: [
								{
									value: 'amount',
									text: 'Amount',
									type: 'number-input',
									vee: 'min_value:0|required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'minAmount',
									text: 'Min Amount $',
									type: 'number-input',
									vee: 'min_value:0|mandatoryIfTrue:@isOverridable',
									disableIf: 'isOverridable == false',
									nullifyIf: 'isOverridable == false',
								},
							],
						},
						{
							formFields: [
								{
									value: 'maxAmount',
									text: 'Max Amount $',
									type: 'number-input',
									vee: 'min_value:0|mandatoryIfTrue:@isOverridable',
									disableIf: 'isOverridable == false',
									nullifyIf: 'isOverridable == false',
								},
							],
						},
					],
				},
				{
					name: 'Row 5 (Amount %, Min amount %, Max amount %)',
					rowGroup: 'amountType',
					rowGroupItem: 'amountPercentage',
					formRowCols: [
						{
							formFields: [
								{
									value: 'amountPercentage',
									text: 'Amount %',
									type: 'number-input',
									vee: 'min_value:0|required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'minAmountPercentage',
									text: 'Min Amount %',
									type: 'number-input',
									vee: 'between:0,100|mandatoryIfTrue:@isOverridable',
									disableIf: 'isOverridable == false',
									nullifyIf: 'isOverridable == false',
								},
							],
						},
						{
							formFields: [
								{
									value: 'maxAmountPercentage',
									text: 'Max Amount %',
									type: 'number-input',
									vee: 'between:0,100|mandatoryIfTrue:@isOverridable',
									disableIf: 'isOverridable == false',
									nullifyIf: 'isOverridable == false',
								},
							],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'billingName',
									text: 'Billing Name',
									type: 'text-input',
									pickFromName: true,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'billingSpecificationId',
									text: 'Billing Specification',
									type: 'reference',
									referenceType: 'BillingSpecification',
									referenceRepositoryName: 'repoBillingSpecification',
									link: true,
									linkRouteName: 'billing-product-specification',
								},
							],
						},
						{
							formFields: [
								{
									value: 'prodOfferingPriceDetailsId',
									text: 'Promotion Price Details',
									type: 'reference',
									referenceType: 'ProdOfferingPriceDetails',
									referenceRepositoryName: 'repoProdOfferingPriceDetails',
									notEditable: false,
									filterExpression: 'priceDetailsType=="PROMOTION"',
								},
							],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'isExternalPriceAlteration',
									text: 'External Price Alteration',
									type: 'checkbox',
									defaultValue: false,
								},
							],
						},
						{
							formFields: [
								{
									value: 'isOverridable',
									text: 'Overridable',
									type: 'checkbox',
									defaultValue: false,
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					title: 'Detailed Description',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'description',
									text: 'Description',
									type: 'text-description',
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersProdOfferingPriceAlterationDiscount: {
			enableExtendedParameters: true,
			enableLocalization: true,
			enableServerPagination: true,
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'name',
					text: 'Name',
					align: 'left',
					display: true,
					type: 'text',
					link: true,
					linkRouteName: 'price-alteration',
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'prodOfferingPriceSpecificationId',
					text: 'Price Specification',
					align: 'left',
					display: true,
					type: 'reference',
					referenceType: 'ProdOfferingPriceSpecification',
					referenceRepositoryName: 'repoProdOfferingPriceSpecification',
					link: true,
					linkRouteName: 'price-specification',
				},
				{
					value: 'tangibleProductSaleTypeId',
					text: 'Sale Type',
					type: 'reference',
					referenceType: 'TangibleProductSaleType',
					referenceRepositoryName: 'repoTangibleProductSaleType',
					align: 'left',
					display: true,
				},
				{
					value: 'amount',
					text: 'Amount',
					align: 'right',
					display: true,
					type: 'money',
				},
				{
					value: 'minAmount',
					text: 'Min Amount $',
					align: 'right',
					display: false,
					type: 'money',
				},
				{
					value: 'maxAmount',
					text: 'Max Amount $',
					align: 'right',
					display: false,
					type: 'money',
				},
				{
					value: 'amountPercentage',
					text: 'Amount %',
					align: 'right',
					display: true,
					type: 'number',
				},
				{
					value: 'minAmountPercentage',
					text: 'Min Amount %',
					align: 'left',
					type: 'number',
					display: false,
				},
				{
					value: 'maxAmountPercentage',
					text: 'Max Amount %',
					align: 'left',
					display: false,
					type: 'number',
				},
				{
					value: 'currencyId',
					text: 'Currency',
					align: 'left',
					display: true,
					type: 'reference',
					referenceType: 'Currency',
					referenceRepositoryName: 'repoCurrency',
				},

				{
					value: 'revenueCodeId',
					text: 'Revenue Code',
					type: 'reference',
					referenceType: 'RevenueCode',
					referenceRepositoryName: 'repoRevenueCode',
					align: 'left',
					display: true,
				},
				{
					value: 'billingName',
					text: 'Billing Name',
					type: 'text-input',
					align: 'left',
					display: true,
				},
				{
					value: 'billingSpecificationId',
					text: 'Billing Specification',
					type: 'reference',
					referenceType: 'BillingSpecification',
					referenceRepositoryName: 'repoBillingSpecification',
					align: 'left',
					display: true,
				},
				{
					value: 'isOverridable',
					text: 'Overridable',
					type: 'bool',
					align: 'left',
					display: true,
				},
				{
					value: 'prodOfferingPriceDetailsId',
					text: 'Promotion Price Details',
					type: 'reference',
					referenceType: 'ProdOfferingPriceDetails',
					referenceRepositoryName: 'repoProdOfferingPriceDetails',
					display: true,
					align: 'left',
				},
				{
					value: 'isExternalPriceAlteration',
					text: 'External Price Alteration',
					type: 'bool',
					align: 'left',
					display: true,
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					display: false,
				},
			],
		},
	},
};
