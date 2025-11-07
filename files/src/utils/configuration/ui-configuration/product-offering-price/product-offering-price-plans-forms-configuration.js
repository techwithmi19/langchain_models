export default {
	entityForms: {
		formProdOfferingPriceChargePlan: {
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
						{ formFields: [] },
						{ formFields: [] },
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
									vee: 'required',
									link: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'productOfferingId',
									text: 'Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									link: true,
									vee: 'required',
									notEditable: true,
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
									value: 'availableFrom',
									text: 'Available From',
									type: 'date-input',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'availableTo',
									text: 'Available To',
									type: 'date-input',
									vee: 'dateToValidation:@availableFrom',
									editableIfActive: true,
								},
							],
						},
						{ formFields: [] },
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'priceListId',
									text: 'Price List',
									type: 'reference',
									referenceType: 'ProdOfferingPriceList',
									referenceRepositoryName: 'repoProdOfferingPriceList',
									defaultConfigurationKey: 'priceList',
									vee: 'required',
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
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'tangibleProductSaleTypeId',
									text: 'Sale Type',
									type: 'customNotValidated',
									referenceRepositoryName: 'repoTangibleProductSaleType',
									referenceType: 'TangibleProductSaleType',
									filterExpression: 'productType=="PRODUCT_TYPE_STANDARD"',
								},
							],
						},
						{ formFields: [] },
						{ formFields: [] },
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'isBasePrice',
									text: 'Base Price',
									type: 'checkbox',
									defaultValue: false,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'isDefaultPrice',
									text: 'Default Price',
									type: 'checkbox',
									defaultValue: false,
									editableIfActive: true,
								},
							],
						},
						{ formFields: [] },
					],
				},
				{
					title: 'Conditions',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'priceEligibilityConditionId',
									text: 'Price Eligibility Condition',
									type: 'reference',
									referenceRepositoryName: 'repoProdOfferingPriceEligibilityCondition',
									referenceType: 'ProdOfferingPriceEligibilityCondition',
									defaultConfigurationKey: 'priceEligibilityCondition',
									vee: 'required',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'contextTopOfferingId',
									text: 'Context Top Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTLO',
									referenceType: 'ProductOffering',
									link: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'pricePolicyConditionIds',
									text: 'Price Policy Conditions',
									type: 'reference',
									referenceRepositoryName: 'repoProdOfferingPricePolicyCondition',
									referenceType: 'ProdOfferingPricePolicyCondition',
									editableIfActive: true,
									multiple: true,
								},
							],
						},
					],
				},
				{
					title: 'Quantity',
					collapse: true,
					hideIfEmpty: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'quantityPriceCalculationType',
									text: 'Quantity Calculation Type',
									type: 'list',
									listName: 'QuantityBasedPriceCalculationType',
								},
							],
						},
					],
				},
				{
					title: 'Revenue',
					collapse: true,
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'defaultRevenueCodeId',
									text: 'Default Revenue Code',
									type: 'reference',
									referenceType: 'RevenueCode',
									referenceRepositoryName: 'repoRevenueCode',
								},
							],
						},
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'defaultReceivableClassId',
									text: 'Default Receivable Class',
									type: 'reference',
									referenceType: 'ReceivableClass',
									referenceRepositoryName: 'repoReceivableClass',
								},
							],
						},
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'defaultRevenueRecognitionClassId',
									text: 'Default Revenue Recognition Class',
									type: 'reference',
									referenceType: 'RevenueRecognitionClass',
									referenceRepositoryName: 'repoRevenueRecognitionClass',
								},
							],
						},
					],
				},
			],
		},
		formProdOfferingPriceChargePlanWizardDetails: {
			formRows: [
				{
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'id',
									text: 'Id',
									type: 'id-label',
								},
							],
						},
						{ formFields: [] },
						{ formFields: [] },
					],
				},
				{
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'name',
									text: 'Name',
									type: 'text-input',
									vee: 'required',
								},
							],
						},
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
								},
							],
						},
						{ formFields: [] },
					],
				},
				{
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'productOfferingId',
									text: 'Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									link: true,
									vee: 'required',
									notEditable: true,
									alwaysDisabled: true,
								},
								{
									value: 'priceListId',
									text: 'Price List',
									type: 'reference',
									referenceType: 'ProdOfferingPriceList',
									referenceRepositoryName: 'repoProdOfferingPriceList',
									defaultConfigurationKey: 'priceList',
									vee: 'required',
								},
								{
									value: 'currencyId',
									text: 'Currency',
									type: 'reference',
									referenceType: 'Currency',
									referenceRepositoryName: 'repoCurrency',
									defaultConfigurationKey: 'currency',
									vee: 'required',
									link: true,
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
									value: 'availableFrom',
									text: 'Available From',
									type: 'date-input',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'availableTo',
									text: 'Available To',
									type: 'date-input',
									vee: 'dateToValidation:@availableFrom',
									editableIfActive: true,
								},
							],
						},
						{ formFields: [] },
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'tangibleProductSaleTypeId',
									text: 'Sale Type',
									type: 'customNotValidated',
									referenceRepositoryName: 'repoTangibleProductSaleType',
									referenceType: 'TangibleProductSaleType',
									filterExpression: 'productType=="PRODUCT_TYPE_STANDARD"',
								},
							],
						},
						{ formFields: [] },
						{ formFields: [] },
					],
				},
				{
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'defaultRevenueCodeId',
									text: 'Default Revenue Code',
									type: 'reference',
									referenceType: 'RevenueCode',
									referenceRepositoryName: 'repoRevenueCode',
								},
								{
									value: 'defaultReceivableClassId',
									text: 'Default Receivable Class',
									type: 'reference',
									referenceType: 'ReceivableClass',
									referenceRepositoryName: 'repoReceivableClass',
								},
								{
									value: 'defaultRevenueRecognitionClassId',
									text: 'Default Revenue Recognition Class',
									type: 'reference',
									referenceType: 'RevenueRecognitionClass',
									referenceRepositoryName: 'repoRevenueRecognitionClass',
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
									value: 'isBasePrice',
									text: 'Base Price',
									type: 'checkbox',
									defaultValue: false,
								},
							],
						},
						{
							formFields: [
								{
									value: 'isDefaultPrice',
									text: 'Default Price',
									type: 'checkbox',
									defaultValue: false,
									editableIfActive: true,
								},
							],
						},
						{ formFields: [] },
					],
				},
				{
					title: 'Quantity',
					collapse: true,
					hideIfEmpty: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'quantityPriceCalculationType',
									text: 'Quantity Calculation Type',
									type: 'list',
									listName: 'QuantityBasedPriceCalculationType',
								},
							],
						},
					],
				},
			],
		},
		formProdOfferingPriceChargePlanWizardConditions: {
			formRows: [
				{
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'priceEligibilityConditionId',
									text: 'Price Eligibility Condition',
									type: 'reference',
									referenceRepositoryName: 'repoProdOfferingPriceEligibilityCondition',
									referenceType: 'ProdOfferingPriceEligibilityCondition',
									defaultConfigurationKey: 'priceEligibilityCondition',
									vee: 'required',
								},
								{
									value: 'contextTopOfferingId',
									text: 'Context Top Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTLO',
									referenceType: 'ProductOffering',
									link: true,
								},
								{
									value: 'pricePolicyConditionIds',
									text: 'Price Policy Conditions',
									type: 'reference',
									referenceRepositoryName: 'repoProdOfferingPricePolicyCondition',
									referenceType: 'ProdOfferingPricePolicyCondition',
									multiple: true,
								},
							],
						},
					],
				},
			],
		},
		// OTC
		formProdOfferingPriceChargeOneTimePlan: {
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
						{ formFields: [] },
						{ formFields: [] },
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
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'productOfferingId',
									text: 'Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									link: true,
									vee: 'required',
									notEditable: true,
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
									value: 'amount',
									type: 'number-input',
									text: 'Amount',
									vee: 'required',
								},
							],
						},
						{ formFields: [] },
						{ formFields: [] },
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'overrideType',
									type: 'list',
									text: 'Override Type',
									listName: 'ProdOfferingPriceChargeOverrideType',
								},
							],
						},
						{
							formFields: [
								{
									value: 'minAmount',
									text: 'Min Amount $',
									type: 'number-input',
									vee: 'min_value:0|mandatoryIfValueIs:@overrideType,Monetary',
									editableIfActive: true,
									disableIf: 'overrideType != Monetary',
									nullifyIf: 'overrideType != Monetary',
								},
							],
						},
						{
							formFields: [
								{
									value: 'maxAmount',
									text: 'Max Amount $',
									type: 'number-input',
									vee: 'min_value:0|mandatoryIfValueIs:@overrideType,Monetary',
									editableIfActive: true,
									disableIf: 'overrideType != Monetary',
									nullifyIf: 'overrideType != Monetary',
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
									value: 'availableFrom',
									text: 'Available From',
									type: 'date-input',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'availableTo',
									text: 'Available To',
									type: 'date-input',
									vee: 'dateToValidation:@availableFrom',
									editableIfActive: true,
								},
							],
						},
						{ formFields: [] },
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'priceListId',
									text: 'Price List',
									type: 'reference',
									referenceType: 'ProdOfferingPriceList',
									referenceRepositoryName: 'repoProdOfferingPriceList',
									defaultConfigurationKey: 'priceList',
									vee: 'required',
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
								},
							],
						},
						{
							formFields: [
								// {
								// 	value: 'isTaxInclusive',
								// 	text: 'Tax Inclusive',
								// 	type: 'checkbox',
								// 	defaultValue: true,
								// },
							],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'tangibleProductSaleTypeId',
									text: 'Sale Type',
									type: 'customNotValidated',
									referenceRepositoryName: 'repoTangibleProductSaleType',
									referenceType: 'TangibleProductSaleType',
									filterExpression: 'productType=="ONE_TIME_CHARGE"',
								},
							],
						},
						{ formFields: [] },
						{ formFields: [] },
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'isBasePrice',
									text: 'Base Price',
									type: 'checkbox',
									defaultValue: false,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'isDefaultPrice',
									text: 'Default Price',
									type: 'checkbox',
									defaultValue: false,
									editableIfActive: true,
								},
							],
						},
						{ formFields: [] },
					],
				},
				{
					title: 'Conditions',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'priceEligibilityConditionId',
									text: 'Price Eligibility Condition',
									type: 'reference',
									referenceRepositoryName: 'repoProdOfferingPriceEligibilityCondition',
									referenceType: 'ProdOfferingPriceEligibilityCondition',
									defaultConfigurationKey: 'priceEligibilityCondition',
									vee: 'required',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'contextTopOfferingId',
									text: 'Context Top Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTLO',
									referenceType: 'ProductOffering',
									link: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'pricePolicyConditionIds',
									text: 'Price Policy Conditions',
									type: 'reference',
									referenceRepositoryName: 'repoProdOfferingPricePolicyCondition',
									referenceType: 'ProdOfferingPricePolicyCondition',
									editableIfActive: true,
									multiple: true,
								},
							],
						},
					],
				},
				{
					title: 'Revenue',
					collapse: true,
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'revenueCodeId',
									text: 'Revenue Code',
									type: 'reference',
									referenceType: 'RevenueCode',
									referenceRepositoryName: 'repoRevenueCode',
								},
							],
						},
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'receivableClassId',
									text: 'Receivable Class',
									type: 'reference',
									referenceType: 'ReceivableClass',
									referenceRepositoryName: 'repoReceivableClass',
								},
							],
						},
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'revenueRecognitionClassId',
									text: 'Revenue Recognition Class',
									type: 'reference',
									referenceType: 'RevenueRecognitionClass',
									referenceRepositoryName: 'repoRevenueRecognitionClass',
								},
							],
						},
					],
				},
				{
					title: 'Down Payment Revenue',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'downPaymentRevenueCodeId',
									text: 'Down Payment Revenue Code',
									type: 'reference',
									referenceType: 'RevenueCode',
									referenceRepositoryName: 'repoRevenueCode',
								},
							],
						},
						{
							formFields: [
								{
									value: 'downPaymentReceivableClassId',
									text: 'Down Payment Receivable Class',
									type: 'reference',
									referenceType: 'ReceivableClass',
									referenceRepositoryName: 'repoReceivableClass',
								},
							],
						},
						{
							formFields: [
								{
									value: 'downPaymentRevenueRecognitionClassId',
									text: 'Down Payment Revenue Recognition Class',
									type: 'reference',
									referenceType: 'RevenueRecognitionClass',
									referenceRepositoryName: 'repoRevenueRecognitionClass',
								},
							],
						},
					],
				},
				{
					title: 'Installments',
					collapse: false,
					alwaysExpanded: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'installmentType',
									text: 'Installment Type',
									type: 'toggle',
									referenceGroupSelector: true,
									referenceGroup: 'installmentType',
									values: [
										{
											value: 'DOWNPAYMENT',
											text: 'Down Payment',
										},
										{
											value: 'PERIODIC',
											text: 'Periodic Payment',
										},
									],
									defaultValue: 'DOWNPAYMENT',
								},
							],
						},
						{ formFields: [] },
						{ formFields: [] },
					],
				},
				{
					hideIfEmpty: true,
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'downPaymentAmount',
									type: 'number-input',
									text: 'Down Payment Amount',
									vee: 'required',
									nullifyIf: 'installmentType != DOWNPAYMENT',
									referenceGroup: 'installmentType',
									referenceGroupItem: 'DOWNPAYMENT',
								},
							],
						},
						{
							formFields: [
								{
									value: 'downPaymentType',
									type: 'list',
									text: 'Down Payment Type',
									listName: 'prodOfferingPriceDownPaymentType',
									nullifyIf: 'installmentType != DOWNPAYMENT',
									vee: 'required',
									referenceGroup: 'installmentType',
									referenceGroupItem: 'DOWNPAYMENT',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'downPaymentOverrideType',
									type: 'list',
									text: 'Down Payment Override Type',
									listName: 'ProdOfferingPriceChargeOverrideType',
									nullifyIf: 'installmentType != DOWNPAYMENT',
									referenceGroup: 'installmentType',
									referenceGroupItem: 'DOWNPAYMENT',
								},
								{
									value: 'downPaymentMinAmount',
									text: 'Down Payment Min Amount $',
									type: 'number-input',
									vee: 'min_value:0|mandatoryIfValueIs:@downPaymentOverrideType,Monetary',
									disableIf: 'downPaymentOverrideType != Monetary',
									nullifyIf: 'downPaymentOverrideType != Monetary',
									referenceGroup: 'installmentType',
									referenceGroupItem: 'DOWNPAYMENT',
								},
								{
									value: 'downPaymentMaxAmount',
									text: 'Down Payment Max Amount $',
									type: 'number-input',
									vee: 'min_value:0|mandatoryIfValueIs:@downPaymentOverrideType,Monetary',
									disableIf: 'downPaymentOverrideType != Monetary',
									nullifyIf: 'downPaymentOverrideType != Monetary',
									referenceGroup: 'installmentType',
									referenceGroupItem: 'DOWNPAYMENT',
								},
							],
						},
					],
				},
				{
					hideIfEmpty: true,
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'installmentPeriodicAmount',
									type: 'number-input',
									text: 'Installment Periodic Amount',
									vee: 'required',
									nullifyIf: 'installmentType != PERIODIC',
									referenceGroup: 'installmentType',
									referenceGroupItem: 'PERIODIC',
								},
							],
						},
						{
							renderAsRow: true,
							formFields: [],
						},
						{
							formFields: [],
						},
					],
				},
				{
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'installmentPeriodicMinAmount',
									text: 'Installment Periodic Payment Min Amount $',
									type: 'number-input',
									nullifyIf: 'installmentType != PERIODIC',
									referenceGroup: 'installmentType',
									referenceGroupItem: 'PERIODIC',
								},
								{
									value: 'installmentPeriodicMaxAmount',
									text: 'Installment Periodic Payment Max Amount $',
									type: 'number-input',
									nullifyIf: 'installmentType != PERIODIC',
									referenceGroup: 'installmentType',
									referenceGroupItem: 'PERIODIC',
								},
							],
						},
					],
				},
				{
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'installmentStepAmount',
									text: 'Override Step Amount',
									type: 'number-input',
									//disableIf: 'downPaymentMinAmount==null && downPaymentMaxAmount==null',
									nullifyIf: '!downPaymentMinAmount && !downPaymentMaxAmount',
								},
							],
						},
					],
				},
			],
		},
		formProdOfferingPriceChargeOneTimePlanWithoutInstallments: {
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
						{ formFields: [] },
						{ formFields: [] },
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
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'productOfferingId',
									text: 'Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									link: true,
									vee: 'required',
									notEditable: true,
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
									value: 'amount',
									type: 'number-input',
									text: 'Amount',
									vee: 'required',
								},
							],
						},
						{ formFields: [] },
						{ formFields: [] },
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'overrideType',
									type: 'list',
									text: 'Override Type',
									listName: 'ProdOfferingPriceChargeOverrideType',
								},
							],
						},
						{
							formFields: [
								{
									value: 'minAmount',
									text: 'Min Amount $',
									type: 'number-input',
									vee: 'min_value:0|mandatoryIfValueIs:@overrideType,Monetary',
									editableIfActive: true,
									disableIf: 'overrideType != Monetary',
									nullifyIf: 'overrideType != Monetary',
								},
							],
						},
						{
							formFields: [
								{
									value: 'maxAmount',
									text: 'Max Amount $',
									type: 'number-input',
									vee: 'min_value:0|mandatoryIfValueIs:@overrideType,Monetary',
									editableIfActive: true,
									disableIf: 'overrideType != Monetary',
									nullifyIf: 'overrideType != Monetary',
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
									value: 'availableFrom',
									text: 'Available From',
									type: 'date-input',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'availableTo',
									text: 'Available To',
									type: 'date-input',
									vee: 'dateToValidation:@availableFrom',
									editableIfActive: true,
								},
							],
						},
						{ formFields: [] },
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'priceListId',
									text: 'Price List',
									type: 'reference',
									referenceType: 'ProdOfferingPriceList',
									referenceRepositoryName: 'repoProdOfferingPriceList',
									defaultConfigurationKey: 'priceList',
									vee: 'required',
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
								},
							],
						},
						{
							formFields: [
								// {
								// 	value: 'isTaxInclusive',
								// 	text: 'Tax Inclusive',
								// 	type: 'checkbox',
								// 	defaultValue: true,
								// },
							],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'tangibleProductSaleTypeId',
									text: 'Sale Type',
									type: 'customNotValidated',
									referenceRepositoryName: 'repoTangibleProductSaleType',
									referenceType: 'TangibleProductSaleType',
									filterExpression: 'productType=="ONE_TIME_CHARGE"',
								},
							],
						},
						{ formFields: [] },
						{ formFields: [] },
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'isBasePrice',
									text: 'Base Price',
									type: 'checkbox',
									defaultValue: false,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'isDefaultPrice',
									text: 'Default Price',
									type: 'checkbox',
									defaultValue: false,
									editableIfActive: true,
								},
							],
						},
						{ formFields: [] },
					],
				},
				{
					title: 'Conditions',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'priceEligibilityConditionId',
									text: 'Price Eligibility Condition',
									type: 'reference',
									referenceRepositoryName: 'repoProdOfferingPriceEligibilityCondition',
									referenceType: 'ProdOfferingPriceEligibilityCondition',
									defaultConfigurationKey: 'priceEligibilityCondition',
									vee: 'required',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'contextTopOfferingId',
									text: 'Context Top Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTLO',
									referenceType: 'ProductOffering',
									link: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'pricePolicyConditionIds',
									text: 'Price Policy Conditions',
									type: 'reference',
									referenceRepositoryName: 'repoProdOfferingPricePolicyCondition',
									referenceType: 'ProdOfferingPricePolicyCondition',
									editableIfActive: true,
									multiple: true,
								},
							],
						},
					],
				},
				{
					title: 'Revenue',
					collapse: true,
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'revenueCodeId',
									text: 'Revenue Code',
									type: 'reference',
									referenceType: 'RevenueCode',
									referenceRepositoryName: 'repoRevenueCode',
								},
							],
						},
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'receivableClassId',
									text: 'Receivable Class',
									type: 'reference',
									referenceType: 'ReceivableClass',
									referenceRepositoryName: 'repoReceivableClass',
								},
							],
						},
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'revenueRecognitionClassId',
									text: 'Revenue Recognition Class',
									type: 'reference',
									referenceType: 'RevenueRecognitionClass',
									referenceRepositoryName: 'repoRevenueRecognitionClass',
								},
							],
						},
					],
				},
			],
		},
		formProdOfferingPriceChargeOneTimePlanWizardDetails: {
			formRows: [
				{
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'id',
									text: 'Id',
									type: 'id-label',
								},
							],
						},
						{ formFields: [] },
						{ formFields: [] },
					],
				},
				{
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'name',
									text: 'Name',
									type: 'text-input',
									vee: 'required',
								},
							],
						},
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
								},
							],
						},
						{ formFields: [] },
					],
				},
				{
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'productOfferingId',
									text: 'Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									link: true,
									vee: 'required',
									notEditable: true,
									alwaysDisabled: true,
								},
								{
									value: 'priceListId',
									text: 'Price List',
									type: 'reference',
									referenceType: 'ProdOfferingPriceList',
									referenceRepositoryName: 'repoProdOfferingPriceList',
									defaultConfigurationKey: 'priceList',
									vee: 'required',
								},
								{
									value: 'currencyId',
									text: 'Currency',
									type: 'reference',
									referenceType: 'Currency',
									referenceRepositoryName: 'repoCurrency',
									defaultConfigurationKey: 'currency',
									vee: 'required',
									link: true,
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
									value: 'tangibleProductSaleTypeId',
									text: 'Sale Type',
									type: 'customNotValidated',
									referenceRepositoryName: 'repoTangibleProductSaleType',
									referenceType: 'TangibleProductSaleType',
									filterExpression: 'productType=="ONE_TIME_CHARGE"',
								},
							],
						},
						{ formFields: [] },
						{ formFields: [] },
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'availableFrom',
									text: 'Available From',
									type: 'date-input',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'availableTo',
									text: 'Available To',
									type: 'date-input',
									vee: 'dateToValidation:@availableFrom',
									editableIfActive: true,
								},
							],
						},
						{ formFields: [] },
					],
				},
				{
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'revenueCodeId',
									text: 'Revenue Code',
									type: 'reference',
									referenceType: 'RevenueCode',
									referenceRepositoryName: 'repoRevenueCode',
								},
								{
									value: 'receivableClassId',
									text: 'Receivable Class',
									type: 'reference',
									referenceType: 'ReceivableClass',
									referenceRepositoryName: 'repoReceivableClass',
								},
								{
									value: 'revenueRecognitionClassId',
									text: 'Revenue Recognition Class',
									type: 'reference',
									referenceType: 'RevenueRecognitionClass',
									referenceRepositoryName: 'repoRevenueRecognitionClass',
								},
							],
						},
					],
				},
			],
		},
		formProdOfferingPriceChargeOneTimePlanWizardConditions: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'priceEligibilityConditionId',
									text: 'Price Eligibility Condition',
									type: 'reference',
									referenceRepositoryName: 'repoProdOfferingPriceEligibilityCondition',
									referenceType: 'ProdOfferingPriceEligibilityCondition',
									defaultConfigurationKey: 'priceEligibilityCondition',
									vee: 'required',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'contextTopOfferingId',
									text: 'Context Top Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTLO',
									referenceType: 'ProductOffering',
									link: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'pricePolicyConditionIds',
									text: 'Price Policy Conditions',
									type: 'reference',
									referenceRepositoryName: 'repoProdOfferingPricePolicyCondition',
									referenceType: 'ProdOfferingPricePolicyCondition',
									editableIfActive: true,
									multiple: true,
								},
							],
						},
					],
				},
			],
		},
		formProdOfferingPriceChargeOneTimePlanWizardPrice: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'amount',
									type: 'number-input',
									text: 'Amount',
									vee: 'required',
								},
							],
						},
						{ formFields: [] },
						{ formFields: [] },
					],
				},
				{
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'overrideType',
									type: 'list',
									text: 'Override Type',
									listName: 'ProdOfferingPriceChargeOverrideType',
								},
								{
									value: 'minAmount',
									text: 'Min Amount $',
									type: 'number-input',
									vee: 'min_value:0|mandatoryIfValueIs:@overrideType,Monetary',
									disableIf: 'overrideType != Monetary',
									nullifyIf: 'overrideType != Monetary',
								},
								{
									value: 'maxAmount',
									text: 'Max Amount $',
									type: 'number-input',
									vee: 'min_value:0|mandatoryIfValueIs:@overrideType,Monetary',
									disableIf: 'overrideType != Monetary',
									nullifyIf: 'overrideType != Monetary',
								},
							],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								// {
								// 	value: 'isTaxInclusive',
								// 	text: 'Tax Inclusive',
								// 	type: 'checkbox',
								// 	defaultValue: true,
								// },
								{
									value: 'isBasePrice',
									text: 'Base Price',
									type: 'checkbox',
									defaultValue: false,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'isDefaultPrice',
									text: 'Default Price',
									type: 'checkbox',
									defaultValue: false,
									editableIfActive: true,
								},
							],
						},
						{ formFields: [] },
					],
				},
			],
		},
		formProdOfferingPriceChargeOneTimePlanWizardDownPayment: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'installmentType',
									text: 'Installment Type',
									type: 'toggle',
									referenceGroupSelector: true,
									referenceGroup: 'installmentType',
									//	referenceGroupSelectorValue: 'referenceId',
									values: [
										{
											value: 'DOWNPAYMENT',
											text: 'Down Payment',
										},
										{
											value: 'PERIODIC',
											text: 'Periodic Payment',
										},
									],
									defaultValue: 'DOWNPAYMENT',
								},
							],
						},
						{ formFields: [] },
						{ formFields: [] },
					],
				},
				{
					hideIfEmpty: true,
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'downPaymentAmount',
									type: 'number-input',
									text: 'Down Payment Amount',
									vee: 'required|min_value:0',
									nullifyIf: 'installmentType != DOWNPAYMENT',
									referenceGroup: 'installmentType',
									referenceGroupItem: 'DOWNPAYMENT',
								},
							],
						},
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'downPaymentType',
									type: 'list',
									text: 'Down Payment Type',
									listName: 'prodOfferingPriceDownPaymentType',
									defaultValue: 'Monetary',
									nullifyIf: 'installmentType != DOWNPAYMENT',
									vee: 'required',
									referenceGroup: 'installmentType',
									referenceGroupItem: 'DOWNPAYMENT',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'downPaymentOverrideType',
									type: 'list',
									text: 'Down Payment Override Type',
									listName: 'ProdOfferingPriceChargeOverrideType',
									nullifyIf: 'installmentType != DOWNPAYMENT',
									referenceGroup: 'installmentType',
									referenceGroupItem: 'DOWNPAYMENT',
								},
								{
									value: 'downPaymentMinAmount',
									text: 'Down Payment Min Amount $',
									type: 'number-input',
									vee: 'min_value:0|mandatoryIfValueIs:@downPaymentOverrideType,Monetary',
									disableIf: 'downPaymentOverrideType != Monetary',
									nullifyIf: 'downPaymentOverrideType != Monetary',
									referenceGroup: 'installmentType',
									referenceGroupItem: 'DOWNPAYMENT',
								},
								{
									value: 'downPaymentMaxAmount',
									text: 'Down Payment Max Amount $',
									type: 'number-input',
									vee: 'min_value:0|mandatoryIfValueIs:@downPaymentOverrideType,Monetary',
									disableIf: 'downPaymentOverrideType != Monetary',
									nullifyIf: 'downPaymentOverrideType != Monetary',
									referenceGroup: 'installmentType',
									referenceGroupItem: 'DOWNPAYMENT',
								},
							],
						},
					],
				},
				{
					hideIfEmpty: true,
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'installmentPeriodicAmount',
									type: 'number-input',
									text: 'Installment Periodic Amount',
									vee: 'required|min_value:0',
									nullifyIf: 'installmentType != PERIODIC',
									referenceGroup: 'installmentType',
									referenceGroupItem: 'PERIODIC',
								},
							],
						},
						{
							renderAsRow: true,
							formFields: [],
						},
						{
							formFields: [],
						},
					],
				},
				{
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'installmentPeriodicMinAmount',
									text: 'Installment Periodic Payment Min Amount $',
									type: 'number-input',
									vee: 'min_value:0',
									nullifyIf: 'installmentType != PERIODIC',
									referenceGroup: 'installmentType',
									referenceGroupItem: 'PERIODIC',
								},
							],
						},
						{
							formFields: [
								{
									value: 'installmentPeriodicMaxAmount',
									text: 'Installment Periodic Payment Max Amount $',
									type: 'number-input',
									vee: 'min_value:0',
									nullifyIf: 'installmentType != PERIODIC',
									referenceGroup: 'installmentType',
									referenceGroupItem: 'PERIODIC',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'installmentStepAmount',
									text: 'Override Step Amount',
									type: 'number-input',
									vee: 'min_value:0',
									//disableIf: 'downPaymentMinAmount==null && downPaymentMaxAmount==null',
									//nullifyIf: 'downPaymentMinAmount==null && downPaymentMaxAmount==null',
								},
							],
						},
						{
							formFields: [],
						},
						{
							formFields: [],
						},
					],
				},
				{
					formRowCols: [
						{
							renderAsRow: true,
							formFields: [
								{
									value: 'downPaymentRevenueCodeId',
									text: 'Down Payment Revenue Code',
									type: 'reference',
									referenceType: 'RevenueCode',
									referenceRepositoryName: 'repoRevenueCode',
								},
								{
									value: 'downPaymentReceivableClassId',
									text: 'Down Payment Receivable Class',
									type: 'reference',
									referenceType: 'ReceivableClass',
									referenceRepositoryName: 'repoReceivableClass',
								},
								{
									value: 'downPaymentRevenueRecognitionClassId',
									text: 'Down Payment Revenue Recognition Class',
									type: 'reference',
									referenceType: 'RevenueRecognitionClass',
									referenceRepositoryName: 'repoRevenueRecognitionClass',
								},
							],
						},
					],
				},
			],
		},
		// COMPOSITE & DETAILS
		formProdOfferingPriceChargeComposite: {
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
						{ formFields: [] },
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'appliedFrom',
									text: 'Applied From',
									type: 'date-input',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'prodOfferingPriceChargePlanId',
									text: 'Price Plan',
									type: 'reference',
									referenceRepositoryName: 'repoProdOfferingPriceChargePlan',
									referenceType: 'ProdOfferingPriceChargePlan',
									notEditable: true,
									hidden: true,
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
									value: 'recurringChargeType',
									text: 'Recurring Charge Type',
									type: 'list',
									listName: 'ProdOfferingPriceRecurringChargeType',
									vee: 'required',
									defaultValue: 'MONTHLY_CHARGE',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								//Recurring
								{
									value: 'recurringAmount',
									text: 'Recurring Amount',
									type: 'money-input',
									defaultValue: 0,
									vee: 'min_value:0|required',
									disableIf: 'recurringAmountType != ABSOLUTE',
									nullifyIf: 'recurringAmountType != ABSOLUTE',
								},
							],
						},
						{
							formFields: [
								//Recurring
								{
									value: 'recurringAmountType',
									text: 'Recurring Amount Type',
									type: 'list',
									listName: 'ProdOfferingPriceChargeModType',
									defaultValue: 'ABSOLUTE',
									vee: 'required',
								},
							],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								//Suspension Recurring
								{
									value: 'suspensionRecurringAmount',
									text: 'Suspension Recurring Amount',
									type: 'money-input',
									vee: 'min_value:0|mandatoryIfValueIsNot:@suspensionRecurringAmountType,NO_CHARGE',
									disableIf: 'suspensionRecurringAmountType != ABSOLUTE',
									nullifyIf: 'suspensionRecurringAmountType != ABSOLUTE',
								},
							],
						},
						{
							formFields: [
								//Suspension Recurring
								{
									value: 'suspensionRecurringAmountType',
									text: 'Suspension Recurring Amount Type',
									type: 'list',
									listName: 'ProdOfferingPriceChargeModType',
									defaultValue: 'NO_CHARGE',
									vee: 'required',
								},
							],
						},
					],
				},
				{
					title: 'Non-Recurring Fees',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								//Activation
								{
									value: 'activationAmount',
									text: 'Activation Amount',
									type: 'money-input',
									vee: 'min_value:0|mandatoryIfValueIsNot:@activationAmountType,NO_CHARGE',
									tooltipMessageCode: 'formProdOfferingPriceChargeComposite.activationAmount',
									disableIf: 'activationAmountType != ABSOLUTE',
									nullifyIf: 'activationAmountType != ABSOLUTE',
								},
								//Deactivation
								{
									value: 'deactivationAmount',
									text: 'Deactivation Amount',
									type: 'money-input',
									vee: 'min_value:0|mandatoryIfValueIsNot:@deactivationAmountType,NO_CHARGE',
									tooltipMessageCode: 'formProdOfferingPriceChargeComposite.deactivationAmount',
									disableIf: 'deactivationAmountType != ABSOLUTE',
									nullifyIf: 'deactivationAmountType != ABSOLUTE',
								},
								//Suspension
								{
									value: 'suspensionAmount',
									text: 'Suspension Amount',
									type: 'money-input',
									vee: 'min_value:0|mandatoryIfValueIsNot:@suspensionAmountType,NO_CHARGE',
									tooltipMessageCode: 'formProdOfferingPriceChargeComposite.suspensionAmount',
									disableIf: 'suspensionAmountType != ABSOLUTE',
									nullifyIf: 'suspensionAmountType != ABSOLUTE',
								},
								//Reactivation
								{
									value: 'reactivationAmount',
									text: 'Reactivation Amount',
									type: 'money-input',
									vee: 'min_value:0|mandatoryIfValueIsNot:@reactivationAmountType,NO_CHARGE',
									tooltipMessageCode: 'formProdOfferingPriceChargeComposite.reactivationAmount',
									disableIf: 'reactivationAmountType != ABSOLUTE',
									nullifyIf: 'reactivationAmountType != ABSOLUTE',
								},
							],
						},
						{
							formFields: [
								//Activation
								{
									value: 'activationAmountType',
									text: 'Activation Amount Type',
									type: 'list',
									listName: 'ProdOfferingPriceChargeModType',
									defaultValue: 'NO_CHARGE',
									vee: 'required',
								},
								//Deactivation
								{
									value: 'deactivationAmountType',
									text: 'Deactivation Amount Type',
									type: 'list',
									listName: 'ProdOfferingPriceChargeModType',
									defaultValue: 'NO_CHARGE',
									vee: 'required',
								},
								//Suspension
								{
									value: 'suspensionAmountType',
									text: 'Suspension Amount Type',
									type: 'list',
									listName: 'ProdOfferingPriceChargeModType',
									defaultValue: 'NO_CHARGE',
									vee: 'required',
								},
								//Reactivation
								{
									value: 'reactivationAmountType',
									text: 'Reactivation Amount Type',
									type: 'list',
									listName: 'ProdOfferingPriceChargeModType',
									defaultValue: 'NO_CHARGE',
									vee: 'required',
								},
							],
						},
					],
				},
				{
					title: 'Age Dependent Price',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'ageDependentPriceId',
									text: 'Age Dependent Price',
									align: 'left',
									type: 'reference',
									referenceRepositoryName: 'repoProdOfferingPriceAgeDependentPrice',
									referenceType: 'ProdOfferingPriceAgeDependentPrice',
									display: false,
								},
							],
						},
						{ formFields: [] },
					],
				},
			],
		},
		formProdOfferingPriceChargeCompositeQuantityModifier: {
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
						{ formFields: [] },
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'quantityThreshold',
									text: 'Quantity Threshold',
									type: 'number-input',
									vee: 'required',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								//Recurring
								{
									value: 'recurringAmount',
									text: 'Recurring Amount',
									type: 'money-input',
									defaultValue: 0,
									vee: 'min_value:0|required',
									disableIf: 'recurringAmountType != ABSOLUTE',
									nullifyIf: 'recurringAmountType != ABSOLUTE',
								},
							],
						},
						{
							formFields: [
								//Recurring
								{
									value: 'recurringAmountType',
									text: 'Recurring Amount Type',
									type: 'list',
									listName: 'ProdOfferingPriceChargeModType',
									defaultValue: 'ABSOLUTE',
									vee: 'required',
								},
							],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								//Suspension Recurring
								{
									value: 'suspensionRecurringAmount',
									text: 'Suspension Recurring Amount',
									type: 'money-input',
									vee: 'min_value:0|mandatoryIfValueIsNot:@suspensionRecurringAmountType,NO_CHARGE',
									disableIf: 'suspensionRecurringAmountType != ABSOLUTE',
									nullifyIf: 'suspensionRecurringAmountType != ABSOLUTE',
								},
							],
						},
						{
							formFields: [
								//Suspension Recurring
								{
									value: 'suspensionRecurringAmountType',
									text: 'Suspension Recurring Amount Type',
									type: 'list',
									listName: 'ProdOfferingPriceChargeModType',
									defaultValue: 'NO_CHARGE',
									vee: 'required',
								},
							],
						},
					],
				},
				{
					title: 'Non-Recurring Fees',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								//Activation
								{
									value: 'activationAmount',
									text: 'Activation Amount',
									type: 'money-input',
									vee: 'min_value:0|mandatoryIfValueIsNot:@activationAmountType,NO_CHARGE',
									tooltipMessageCode: 'formProdOfferingPriceChargeComposite.activationAmount',
									disableIf: 'activationAmountType != ABSOLUTE',
									nullifyIf: 'activationAmountType != ABSOLUTE',
								},
								//Deactivation
								{
									value: 'deactivationAmount',
									text: 'Deactivation Amount',
									type: 'money-input',
									vee: 'min_value:0|mandatoryIfValueIsNot:@deactivationAmountType,NO_CHARGE',
									tooltipMessageCode: 'formProdOfferingPriceChargeComposite.deactivationAmount',
									disableIf: 'deactivationAmountType != ABSOLUTE',
									nullifyIf: 'deactivationAmountType != ABSOLUTE',
								},
								//Suspension
								{
									value: 'suspensionAmount',
									text: 'Suspension Amount',
									type: 'money-input',
									vee: 'min_value:0|mandatoryIfValueIsNot:@suspensionAmountType,NO_CHARGE',
									tooltipMessageCode: 'formProdOfferingPriceChargeComposite.suspensionAmount',
									disableIf: 'suspensionAmountType != ABSOLUTE',
									nullifyIf: 'suspensionAmountType != ABSOLUTE',
								},
								//Reactivation
								{
									value: 'reactivationAmount',
									text: 'Reactivation Amount',
									type: 'money-input',
									vee: 'min_value:0|mandatoryIfValueIsNot:@reactivationAmountType,NO_CHARGE',
									tooltipMessageCode: 'formProdOfferingPriceChargeComposite.reactivationAmount',
									disableIf: 'reactivationAmountType != ABSOLUTE',
									nullifyIf: 'reactivationAmountType != ABSOLUTE',
								},
							],
						},
						{
							formFields: [
								//Activation
								{
									value: 'activationAmountType',
									text: 'Activation Amount Type',
									type: 'list',
									listName: 'ProdOfferingPriceChargeModType',
									defaultValue: 'NO_CHARGE',
									vee: 'required',
								},
								//Deactivation
								{
									value: 'deactivationAmountType',
									text: 'Deactivation Amount Type',
									type: 'list',
									listName: 'ProdOfferingPriceChargeModType',
									defaultValue: 'NO_CHARGE',
									vee: 'required',
								},
								//Suspension
								{
									value: 'suspensionAmountType',
									text: 'Suspension Amount Type',
									type: 'list',
									listName: 'ProdOfferingPriceChargeModType',
									defaultValue: 'NO_CHARGE',
									vee: 'required',
								},
								//Reactivation
								{
									value: 'reactivationAmountType',
									text: 'Reactivation Amount Type',
									type: 'list',
									listName: 'ProdOfferingPriceChargeModType',
									defaultValue: 'NO_CHARGE',
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formProdOfferingPriceChargeCompositeDetails: {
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
								// {
								// 	value: 'prodOfferingPriceChargeCompositeId',
								// 	text: 'Price Plan Composite',
								// 	type: 'reference',
								// 	referenceRepositoryName: 'repoProdOfferingPriceChargeComposite',
								// 	referenceType: 'ProdOfferingPriceChargeComposite',
								// },
								{
									value: 'chargeType',
									text: 'Charge Type',
									type: 'list',
									listName: 'ProdOfferingPriceChargeType',
									vee: 'required',
									notEditable: true,
								},
								{
									value: 'overrideType',
									type: 'list',
									text: 'Override Type',
									listName: 'ProdOfferingPriceChargeOverrideType',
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
									value: 'minAmount',
									text: 'Min Amount $',
									type: 'number-input',
									vee: 'min_value:0|mandatoryIfValueIs:@overrideType,Monetary',
									disableIf: 'overrideType != Monetary',
									nullifyIf: 'overrideType != Monetary',
								},
							],
						},
						{
							formFields: [
								{
									value: 'maxAmount',
									text: 'Max Amount $',
									type: 'number-input',
									vee: 'min_value:0|mandatoryIfValueIs:@overrideType,Monetary',
									disableIf: 'overrideType != Monetary',
									nullifyIf: 'overrideType != Monetary',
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
									value: 'revenueCodeId',
									text: 'Revenue Code',
									type: 'reference',
									referenceType: 'RevenueCode',
									referenceRepositoryName: 'repoRevenueCode',
								},
								{
									value: 'overrideRevenueCodeId',
									text: 'Override Revenue Code',
									type: 'reference',
									referenceType: 'RevenueCode',
									referenceRepositoryName: 'repoRevenueCode',
									disableIf: 'overrideType != Monetary',
									nullifyIf: 'overrideType != Monetary',
								},
								{
									value: 'receivableClassId',
									text: 'Receivable Class',
									type: 'reference',
									referenceType: 'ReceivableClass',
									referenceRepositoryName: 'repoReceivableClass',
								},
								{
									value: 'revenueRecognitionClassId',
									text: 'Revenue Recognition Class',
									type: 'reference',
									referenceType: 'RevenueRecognitionClass',
									referenceRepositoryName: 'repoRevenueRecognitionClass',
								},
							],
						},
					],
				},
			],
		},
		formProductOfferingPriceChargePlanAllowanceUse: {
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
								{
									value: 'priceChargePlanId',
									text: 'Price Plan',
									type: 'reference',
									referenceRepositoryName: 'repoProdOfferingPriceChargePlan',
									referenceType: 'ProdOfferingPriceChargePlan',
									vee: 'required',
								},
								{
									value: 'allowanceId',
									type: 'reference',
									text: 'Allowance',
									referenceRepositoryName: 'repoProductOfferingAllowance',
									referenceType: 'ProductOfferingAllowance',
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersProdOfferingPriceChargePlan: {
			enableServerPagination: false,
			enableLocalization: true,
			headers: [
				{
					value: 'id',
					text: 'Id',
					type: 'id-label',
					display: false,
				},
				{
					value: 'name',
					text: 'Name',
					type: 'text-input',
					display: true,
					link: true,
				},
				{
					value: 'productOfferingId',
					text: 'Product Offering',
					type: 'reference',
					referenceRepositoryName: 'repoProductOffering',
					referenceType: 'ProductOffering',
					link: true,
					display: false,
				},
				{
					value: 'currencyId',
					text: 'Currency',
					type: 'reference',
					referenceType: 'Currency',
					referenceRepositoryName: 'repoCurrency',
					link: true,
					display: false,
				},
				{
					value: 'isBasePrice',
					text: 'Base Price',
					type: 'checkbox',
					defaultValue: false,
					display: false,
				},
				{
					value: 'isDefaultPrice',
					text: 'Default Price',
					type: 'checkbox',
					defaultValue: false,
					display: false,
				},
				{
					value: 'availableFrom',
					text: 'Available From',
					type: 'date-input',
					display: true,
				},
				{
					value: 'availableTo',
					text: 'Available To',
					type: 'date-input',
					editableIfActive: true,
					display: true,
				},
				{
					value: 'priceListId',
					text: 'Price List',
					type: 'reference',
					referenceType: 'ProdOfferingPriceList',
					referenceRepositoryName: 'repoProdOfferingPriceList',
					display: false,
				},
				{
					value: 'priceEligibilityConditionId',
					text: 'Price Eligibility Condition',
					type: 'reference',
					referenceRepositoryName: 'repoProdOfferingPriceEligibilityCondition',
					referenceType: 'ProdOfferingPriceEligibilityCondition',
					display: true,
				},
				{
					value: 'contextTopOfferingId',
					text: 'Context Top Offering',
					type: 'reference',
					referenceRepositoryName: 'repoProductOfferingTLO',
					referenceType: 'ProductOffering',
					link: true,
					display: true,
				},
				{
					value: 'pricePolicyConditionIds',
					text: 'Price Policy Conditions',
					type: 'reference',
					referenceRepositoryName: 'repoProdOfferingPricePolicyCondition',
					referenceType: 'ProdOfferingPricePolicyCondition',
					display: true,
					multiple: true,
					link: true,
				},
				{
					value: 'tangibleProductSaleTypeId',
					text: 'Sale Type',
					type: 'reference',
					referenceType: 'TangibleProductSaleType',
					referenceRepositoryName: 'repoTangibleProductSaleType',
					display: false,
				},
				{
					value: 'quantityPriceCalculationType',
					text: 'Quantity Calculation Type',
					type: 'list',
					listName: 'QuantityBasedPriceCalculationType',
					display: false,
				},
				// {
				// 	value: 'billingSpecificationId',
				// 	text: 'Billing Specification',
				// 	type: 'reference',
				// 	referenceRepositoryName: 'repoBillingSpecification',
				// 	referenceType: 'BillingSpecification',
				// 	link: true,
				// },
				{
					value: 'defaultRevenueCodeId',
					text: 'Default Revenue Code',
					type: 'reference',
					referenceType: 'RevenueCode',
					referenceRepositoryName: 'repoRevenueCode',
					display: false,
				},
				{
					value: 'defaultReceivableClassId',
					text: 'Default Receivable Class',
					type: 'reference',
					referenceType: 'ReceivableClass',
					referenceRepositoryName: 'repoReceivableClass',
					display: false,
				},
				{
					value: 'defaultRevenueRecognitionClassId',
					text: 'Default Revenue Recognition Class',
					type: 'reference',
					referenceType: 'RevenueRecognitionClass',
					referenceRepositoryName: 'repoRevenueRecognitionClass',
					display: false,
				},
				{
					value: 'recurringAmount',
					multiValue: 'priceComposites',
					multiValueFilterKey: 'priceComposites',
					text: 'Recurring Amount',
					type: 'money',
					display: true,
					additionalDetails: true,
					align: 'right',
					style: 'font-size: 1.25rem; font-weight: bold;',
					currencyKey: 'currencyId',
					moneySuffixKey: '_multiValue_.recurringChargeType',
					sortable: false,
				},
				{
					value: 'suspensionRecurringAmount',
					multiValue: 'priceComposites',
					multiValueFilterKey: 'priceComposites',
					text: 'Suspension Recurring Amount',
					type: 'money',
					display: true,
					additionalDetails: true,
					align: 'right',
					currencyKey: 'currencyId',
					moneySuffixKey: '_multiValue_.recurringChargeType',
					sortable: false,
				},
				{
					value: 'activationAmount',
					multiValue: 'priceComposites',
					multiValueFilterKey: 'priceComposites',
					text: 'Activation Amount',
					type: 'money',
					display: true,
					additionalDetails: true,
					align: 'right',
					sortable: false,
				},
				{
					value: 'deactivationAmount',
					multiValue: 'priceComposites',
					multiValueFilterKey: 'priceComposites',
					text: 'Deactivation Amount',
					type: 'money',
					display: true,
					additionalDetails: true,
					align: 'right',
					sortable: false,
				},
				{
					value: 'suspensionAmount',
					multiValue: 'priceComposites',
					multiValueFilterKey: 'priceComposites',
					text: 'Suspension Amount',
					type: 'money',
					display: true,
					additionalDetails: true,
					align: 'right',
					sortable: false,
				},
				{
					value: 'reactivationAmount',
					multiValue: 'priceComposites',
					multiValueFilterKey: 'priceComposites',
					text: 'Reactivation Amount',
					type: 'money',
					display: true,
					additionalDetails: true,
					align: 'right',
					sortable: false,
				},
			],
		},
		headersProdOfferingPriceChargeOneTimePlan: {
			enableServerPagination: true,
			headers: [
				{
					value: 'id',
					text: 'Id',
					type: 'id-label',
					display: false,
				},
				{
					value: 'name',
					text: 'Name',
					type: 'text-input',
					link: true,
					display: true,
				},
				{
					value: 'productOfferingId',
					text: 'Product Offering',
					type: 'reference',
					referenceRepositoryName: 'repoProductOffering',
					referenceType: 'ProductOffering',
					link: true,
					display: false,
				},
				{
					value: 'priceListId',
					text: 'Price List',
					type: 'reference',
					referenceType: 'ProdOfferingPriceList',
					referenceRepositoryName: 'repoProdOfferingPriceList',
					defaultConfigurationKey: 'priceList',
					display: false,
				},
				// {
				// 	value: 'isTaxInclusive',
				// 	text: 'Tax Inclusive',
				// 	type: 'checkbox',
				// 	default: true,
				// },
				{
					value: 'currencyId',
					text: 'Currency',
					type: 'reference',
					referenceType: 'Currency',
					referenceRepositoryName: 'repoCurrency',
					defaultConfigurationKey: 'currency',
					link: true,
					display: false,
				},
				{
					value: 'amount',
					type: 'money',
					text: 'Amount',
					display: true,
					additionalDetails: true,
					align: 'right',
					currencyKey: 'currencyId',
					style: 'font-size: 1.25rem; font-weight: bold',
				},
				{
					value: 'overrideType',
					type: 'list',
					text: 'Override Type',
					listName: 'ProdOfferingPriceChargeOverrideType',
					display: false,
				},
				{
					value: 'minAmount',
					text: 'Min Amount $',
					type: 'money',
					display: true,
					additionalDetails: true,
					align: 'right',
					currencyKey: 'currencyId',
				},
				{
					value: 'maxAmount',
					text: 'Max Amount $',
					type: 'money',
					display: true,
					additionalDetails: true,
					align: 'right',
					currencyKey: 'currencyId',
				},
				{
					value: 'isBasePrice',
					text: 'Base Price',
					type: 'checkbox',
					display: false,
				},
				{
					value: 'isDefaultPrice',
					text: 'Default Price',
					type: 'checkbox',
					display: false,
				},
				{
					value: 'availableFrom',
					text: 'Available From',
					type: 'date-input',
					display: true,
				},
				{
					value: 'availableTo',
					text: 'Available To',
					type: 'date-input',
					display: true,
				},
				{
					value: 'priceEligibilityConditionId',
					text: 'Price Eligibility Condition',
					type: 'reference',
					referenceRepositoryName: 'repoProdOfferingPriceEligibilityCondition',
					referenceType: 'ProdOfferingPriceEligibilityCondition',
					defaultConfigurationKey: 'priceEligibilityCondition',
					display: true,
					link: true,
				},
				{
					value: 'contextTopOfferingId',
					text: 'Context Top Offering',
					type: 'reference',
					referenceRepositoryName: 'repoProductOfferingTLO',
					referenceType: 'ProductOffering',
					link: true,
					display: true,
				},
				{
					value: 'pricePolicyConditionIds',
					text: 'Price Policy Conditions',
					type: 'reference',
					referenceRepositoryName: 'repoProdOfferingPricePolicyCondition',
					referenceType: 'ProdOfferingPricePolicyCondition',
					display: true,
					multiple: true,
					link: true,
				},
				{
					value: 'tangibleProductSaleTypeId',
					text: 'Sale Type',
					type: 'reference',
					referenceType: 'TangibleProductSaleType',
					referenceRepositoryName: 'repoTangibleProductSaleType',
					display: false,
				},
				{
					value: 'installmentType',
					text: 'Installment Type',
					type: 'text-input',
					display: true,
					additionalDetails: true,
					align: 'right',
				},
				{
					value: 'downPaymentType',
					type: 'list',
					text: 'Down Payment Type',
					listName: 'prodOfferingPriceDownPaymentType',
					display: false,
				},
				{
					value: 'downPaymentAmount',
					type: 'money',
					text: 'Down Payment Amount',
					display: true,
					additionalDetails: true,
					align: 'right',
					currencyKey: 'currencyId',
				},
				{
					value: 'downPaymentOverrideType',
					type: 'list',
					text: 'Down Payment Override Type',
					listName: 'ProdOfferingPriceChargeOverrideType',
					display: false,
				},
				{
					value: 'downPaymentMinAmount',
					text: 'Down Payment Min Amount $',
					type: 'money',
					display: false,
					additionalDetails: true,
					align: 'right',
					currencyKey: 'currencyId',
				},
				{
					value: 'downPaymentMaxAmount',
					text: 'Down Payment Max Amount $',
					type: 'money',
					display: false,
					additionalDetails: true,
					align: 'right',
					currencyKey: 'currencyId',
				},
				{
					value: 'installmentPeriodicAmount',
					type: 'money',
					text: 'Installment Periodic Amount',
					display: true,
					additionalDetails: true,
					align: 'right',
					currencyKey: 'currencyId',
				},
				{
					value: 'installmentPeriodicMinAmount',
					text: 'Installment Periodic Payment Min Amount $',
					type: 'money',
					display: false,
					additionalDetails: true,
					align: 'right',
					currencyKey: 'currencyId',
				},
				{
					value: 'installmentPeriodicMaxAmount',
					text: 'Installment Periodic Payment Max Amount $',
					type: 'money',
					display: false,
					additionalDetails: true,
					align: 'right',
					currencyKey: 'currencyId',
				},
				{
					value: 'installmentStepAmount',
					text: 'Override Step Amount',
					type: 'number-input',
					display: false,
					additionalDetails: true,
					align: 'right',
					currencyKey: 'currencyId',
				},
				{
					value: 'revenueCodeId',
					text: 'Revenue Code',
					type: 'reference',
					referenceType: 'RevenueCode',
					referenceRepositoryName: 'repoRevenueCode',
					display: false,
				},
				{
					value: 'receivableClassId',
					text: 'Receivable Class',
					type: 'reference',
					referenceType: 'ReceivableClass',
					referenceRepositoryName: 'repoReceivableClass',
					display: false,
				},
				{
					value: 'revenueRecognitionClassId',
					text: 'Revenue Recognition Class',
					type: 'reference',
					referenceType: 'RevenueRecognitionClass',
					referenceRepositoryName: 'repoRevenueRecognitionClass',
					display: false,
				},
				// {
				// 	value: 'billingSpecificationId',
				// 	text: 'Billing Specification',
				// 	type: 'reference',
				// 	referenceRepositoryName: 'repoBillingSpecification',
				// 	referenceType: 'BillingSpecification',
				// 	link: true,
				// },
			],
		},
		headersProdOfferingPriceChargeComposite: {
			headers: [
				{
					value: 'id',
					text: 'Id',
					type: 'text',
					display: false,
				},
				{
					value: 'appliedFrom',
					text: 'Applied From',
					align: 'left',
					display: true,
					type: 'date',
					cellClass: 'body-1 text-no-wrap',
				},
				{
					value: 'recurringChargeType',
					text: 'Recurring Charge Type',
					align: 'left',
					type: 'list',
					listName: 'ProdOfferingPriceRecurringChargeType',
					display: false,
				},
				{
					value: 'recurringAmount',
					text: 'Recurring Amount',
					align: 'right',
					type: 'custom',
					display: true,
					isInlineEdit: true,
				},
				{
					value: 'suspensionRecurringAmount',
					text: 'Suspension Recurring Amount',
					align: 'right',
					type: 'custom',
					display: true,
				},
				{
					value: 'activationAmount',
					text: 'Activation Amount',
					align: 'right',
					type: 'custom',
					display: true,
				},
				{
					value: 'deactivationAmount',
					text: 'Deactivation Amount',
					align: 'right',
					type: 'custom',
					display: true,
				},
				{
					value: 'suspensionAmount',
					text: 'Suspension Amount',
					align: 'right',
					type: 'custom',
					display: true,
				},
				{
					value: 'reactivationAmount',
					text: 'Reactivation Amount',
					align: 'right',
					type: 'custom',
					display: true,
				},
				{
					value: 'ageDependentPriceId',
					text: 'Age Dependent Price',
					align: 'left',
					type: 'reference',
					referenceRepositoryName: 'repoProdOfferingPriceAgeDependentPrice',
					referenceType: 'ProdOfferingPriceAgeDependentPrice',
					display: false,
				},
			],
		},
		headersProdOfferingPriceChargeCompositeDetails: {
			headers: [
				{
					value: 'id',
					text: 'Id',
					type: 'id-key',
					display: false,
				},
				// {
				// 	value: 'chargeType',
				// 	text: 'Charge Type',
				// 	type: 'list',
				// 	listName: 'ProdOfferingPriceChargeType',
				// 	vee: 'required',
				// 	display: true,
				// },
				{
					value: 'overrideType',
					type: 'list',
					text: 'Override Type',
					listName: 'ProdOfferingPriceChargeOverrideType',
					display: true,
				},
				{
					value: 'minAmount',
					text: 'Min Amount $',
					type: 'money',
					vee: 'min_value:0|mandatoryIfTrue:@isOverridable',
					display: true,
				},
				{
					value: 'maxAmount',
					text: 'Max Amount $',
					type: 'money',
					vee: 'min_value:0|mandatoryIfTrue:@isOverridable',
					display: true,
				},
				{
					value: 'revenueCodeId',
					text: 'Revenue Code',
					type: 'reference',
					referenceType: 'RevenueCode',
					referenceRepositoryName: 'repoRevenueCode',
					display: true,
				},
				{
					value: 'overrideRevenueCodeId',
					text: 'Override Revenue Code',
					type: 'reference',
					referenceType: 'RevenueCode',
					referenceRepositoryName: 'repoRevenueCode',
					display: true,
				},
				{
					value: 'receivableClassId',
					text: 'Receivable Class',
					type: 'reference',
					referenceType: 'ReceivableClass',
					referenceRepositoryName: 'repoReceivableClass',
					display: true,
				},
				{
					value: 'revenueRecognitionClassId',
					text: 'Revenue Recognition Class',
					type: 'reference',
					referenceType: 'RevenueRecognitionClass',
					referenceRepositoryName: 'repoRevenueRecognitionClass',
					display: true,
				},
			],
		},
		headersProductOfferingPriceChargePlanAllowanceUse: {
			headers: [
				{
					value: 'id',
					text: 'Id',
					display: false,
				},
				{
					value: 'priceChargePlanId',
					text: 'Price Plan',
					type: 'reference',
					referenceRepositoryName: 'repoProdOfferingPriceChargePlan',
					referenceType: 'ProdOfferingPriceChargePlan',
					display: true,
					editable: false,
				},
				{
					value: 'allowanceId',
					type: 'reference',
					text: 'Allowance',
					referenceRepositoryName: 'repoProductOfferingAllowance',
					referenceType: 'ProductOfferingAllowance',
					link: true,
					display: true,
				},
			],
		},
	},
	entityListConfiguration: {},
};
