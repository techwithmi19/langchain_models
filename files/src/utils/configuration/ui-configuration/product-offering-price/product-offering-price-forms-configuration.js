export default {
	entityForms: {
		formProdOfferingPriceChargeKey: {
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
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'prodOfferingPriceSpecId',
									text: 'Price Specification',
									type: 'reference',
									referenceType: 'ProdOfferingPriceSpecification',
									referenceRepositoryName: 'repoProdOfferingPriceSpecification',
									vee: 'required',
									filterExpression: 'priceType!=Usage',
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
									referenceName: 'productOffering',
									referenceType: 'ProductOffering',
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
						{
							formFields: [
								{
									value: 'tangibleProductSaleTypeId',
									text: 'Sale Type',
									type: 'custom',
									referenceRepositoryName: 'repoTangibleProductSaleType',
									referenceType: 'TangibleProductSaleType',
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
								// 	value: 'displayName',
								// 	text: 'Display Name',
								// 	type: 'text-input',
								// 	pickFromName: true,
								// },
								{
									value: 'priceEligibilityConditionId',
									text: 'Price Eligibility Condition',
									type: 'reference',
									referenceRepositoryName: 'repoProdOfferingPriceEligibilityCondition',
									referenceType: 'ProdOfferingPriceEligibilityCondition',
									defaultConfigurationKey: 'priceEligibilityCondition',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'prodOfferingPricePolicyConditionIds',
									text: 'Price Policy Conditions',
									type: 'custom',
									editableIfActive: true,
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
							formFields: [],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'isDefault',
									text: 'Default Price',
									type: 'checkbox',
									defaultValue: false,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'isBase',
									text: 'Base Price',
									type: 'checkbox',
									defaultValue: false,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					title: 'Advanced - Alternate Price Key',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'isAlternate',
									text: 'Alternate Price Key',
									type: 'checkbox',
									defaultValue: false,
								},
							],
						},
						{
							formFields: [
								{
									value: 'alternatePriceKeyId',
									text: 'Alternate Price Key',
									type: 'custom',
									/*  type: 'reference',
																			referenceName: "alternatePriceKeyId",
																			referenceRepositoryName: 'repoProdOfferingPriceChargeKey',*/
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
									value: 'adpId',
									text: 'Age Dependent Price',
									type: 'reference',
									referenceRepositoryName: 'repoProdOfferingPriceAgeDependentPrice',
									referenceType: 'ProdOfferingPriceAgeDependentPrice',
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
		formProdOfferingPriceChargeItem: {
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
								// {
								// 	value: 'priceKeyId',
								// 	text: 'Price Key',
								// 	type: 'reference',
								// 	referenceRepositoryName: 'repoProdOfferingPriceChargeKey',
								// 	referenceType: 'ProdOfferingPriceChargeKey',
								// 	vee: 'required',
								// 	notEditable: true,
								// },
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
							formFields: [
								{
									value: 'amount',
									text: 'Amount',
									type: 'number-input',
									defaultValue: '0',
									vee: 'min_value:0|required',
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
									value: 'appliedTo',
									text: 'Applied To',
									type: 'date-input',
									vee: 'dateToValidation:@appliedFrom',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					name: 'Row (Override Type Selector)',
					rowGroupSelector: true,
					rowGroup: 'overrideType',
					rowGroupName: 'Override Type:',
					rowGroupItemDefault: 'minAmount',
					rowGroupItems: [
						{
							value: 'minAmount',
							text: 'Absolute',
						},
						{
							value: 'minAmountPercentage',
							text: 'Percentage',
						},
					],
					formRowCols: [],
				},
				{
					name: 'Row (Amount Min, Amount Max)',
					rowGroup: 'overrideType',
					rowGroupItem: 'minAmount',
					formRowCols: [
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
						{
							formFields: [],
						},
					],
				},
				{
					name: 'Row (Min amount %, Max amount %)',
					rowGroup: 'overrideType',
					rowGroupItem: 'minAmountPercentage',
					formRowCols: [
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
									vee: 'min_value:0|mandatoryIfTrue:@isOverridable',
									disableIf: 'isOverridable == false',
									nullifyIf: 'isOverridable == false',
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
									value: 'downPaymentAmount',
									text: 'Down-payment Amount',
									type: 'number-input',
									vee: 'min_value:0',
								},
							],
						},
						{
							formFields: [
								{
									value: 'downPaymentMinAmount',
									text: 'Down-payment Min Amount',
									type: 'number-input',
									vee: 'min_value:0',
								},
							],
						},
						{
							formFields: [
								{
									value: 'downPaymentMaxAmount',
									text: 'Down-payment Max Amount',
									type: 'number-input',
									vee: 'min_value:0',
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
									filterExpression: 'taxOnly==false',
								},
							],
						},
						{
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
					formRowCols: [
						{
							formFields: [
								{
									value: 'downPaymentRevenueCodeId',
									text: 'Down-payment Revenue Code',
									type: 'reference',
									referenceType: 'RevenueCode',
									referenceRepositoryName: 'repoRevenueCode',
									filterExpression: 'taxOnly==false',
								},
							],
						},
						{
							formFields: [
								{
									value: 'downPaymentReceivableClassId',
									text: 'Down-payment Receivable Class',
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
									text: 'Down-payment Revenue Recognition Class',
									type: 'reference',
									referenceType: 'RevenueRecognitionClass',
									referenceRepositoryName: 'repoRevenueRecognitionClass',
								},
							],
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
									editableIfActive: true,
								},
							],
						},
					],
				},
			],
		},
		formProductOfferingPriceItemWithoutInstallments: {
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
								// {
								// 	value: 'priceKeyId',
								// 	text: 'Price Key',
								// 	type: 'reference',
								// 	referenceRepositoryName: 'repoProdOfferingPriceChargeKey',
								// 	referenceType: 'ProdOfferingPriceChargeKey',
								// 	vee: 'required',
								// 	notEditable: true,
								// },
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
							formFields: [
								{
									value: 'amount',
									text: 'Amount',
									type: 'number-input',
									defaultValue: '0',
									vee: 'min_value:0|required',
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
									value: 'appliedTo',
									text: 'Applied To',
									type: 'date-input',
									vee: 'dateToValidation:@appliedFrom',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					name: 'Row (Override Type Selector)',
					rowGroupSelector: true,
					rowGroup: 'overrideType',
					rowGroupName: 'Override Type:',
					rowGroupItemDefault: 'minAmount',
					rowGroupItems: [
						{
							value: 'minAmount',
							text: 'Absolute',
						},
						{
							value: 'minAmountPercentage',
							text: 'Percentage',
						},
					],
					formRowCols: [],
				},
				{
					name: 'Row (Amount Min, Amount Max)',
					rowGroup: 'overrideType',
					rowGroupItem: 'minAmount',
					formRowCols: [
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
						{
							formFields: [],
						},
					],
				},
				{
					name: 'Row (Min amount %, Max amount %)',
					rowGroup: 'overrideType',
					rowGroupItem: 'minAmountPercentage',
					formRowCols: [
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
									vee: 'min_value:0|mandatoryIfTrue:@isOverridable',
									disableIf: 'isOverridable == false',
									nullifyIf: 'isOverridable == false',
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
									value: 'revenueCodeId',
									text: 'Revenue Code',
									type: 'reference',
									referenceType: 'RevenueCode',
									referenceRepositoryName: 'repoRevenueCode',
									filterExpression: 'taxOnly==false',
								},
							],
						},
						{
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
					title: 'Detailed Description',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'description',
									text: 'Description',
									type: 'text-description',
									editableIfActive: true,
								},
							],
						},
					],
				},
			],
		},
		formProductOfferingPriceItemForWizard: {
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
									value: 'amount',
									text: 'Amount',
									type: 'number-input',
									defaultValue: '0',
									vee: 'min_value:0|required',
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
									value: 'appliedTo',
									text: 'Applied To',
									type: 'date-input',
									vee: 'dateToValidation:@appliedFrom',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					name: 'Row (Override Type Selector)',
					rowGroupSelector: true,
					rowGroup: 'overrideType',
					rowGroupName: 'Override Type:',
					rowGroupItemDefault: 'minAmount',
					rowGroupItems: [
						{
							value: 'minAmount',
							text: 'Absolute',
						},
						{
							value: 'minAmountPercentage',
							text: 'Percentage',
						},
					],
					formRowCols: [],
				},
				{
					name: 'Row (Amount Min, Amount Max)',
					rowGroup: 'overrideType',
					rowGroupItem: 'minAmount',
					formRowCols: [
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
						{
							formFields: [],
						},
					],
				},
				{
					name: 'Row (Min amount %, Max amount %)',
					rowGroup: 'overrideType',
					rowGroupItem: 'minAmountPercentage',
					formRowCols: [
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
									vee: 'min_value:0|mandatoryIfTrue:@isOverridable',
									disableIf: 'isOverridable == false',
									nullifyIf: 'isOverridable == false',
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
									value: 'downPaymentAmount',
									text: 'Down-payment Amount',
									type: 'number-input',
									vee: 'min_value:0',
								},
							],
						},
						{
							formFields: [
								{
									value: 'downPaymentMinAmount',
									text: 'Down-payment Min Amount',
									type: 'number-input',
									vee: 'min_value:0',
								},
							],
						},
						{
							formFields: [
								{
									value: 'downPaymentMaxAmount',
									text: 'Down-payment Max Amount',
									type: 'number-input',
									vee: 'min_value:0',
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
									filterExpression: 'taxOnly==false',
								},
							],
						},
						{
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
					formRowCols: [
						{
							formFields: [
								{
									value: 'downPaymentRevenueCodeId',
									text: 'Down-payment Revenue Code',
									type: 'reference',
									referenceType: 'RevenueCode',
									referenceRepositoryName: 'repoRevenueCode',
									filterExpression: 'taxOnly==false',
								},
							],
						},
						{
							formFields: [
								{
									value: 'downPaymentReceivableClassId',
									text: 'Down-payment Receivable Class',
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
									text: 'Down-payment Revenue Recognition Class',
									type: 'reference',
									referenceType: 'RevenueRecognitionClass',
									referenceRepositoryName: 'repoRevenueRecognitionClass',
								},
							],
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
									editableIfActive: true,
								},
							],
						},
					],
				},
			],
		},
		formProductOfferingPriceItemWithoutInstallmentsForWizard: {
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
									value: 'amount',
									text: 'Amount',
									type: 'number-input',
									defaultValue: '0',
									vee: 'min_value:0|required',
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
									value: 'appliedTo',
									text: 'Applied To',
									type: 'date-input',
									vee: 'dateToValidation:@appliedFrom',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					name: 'Row (Override Type Selector)',
					rowGroupSelector: true,
					rowGroup: 'overrideType',
					rowGroupName: 'Override Type:',
					rowGroupItemDefault: 'minAmount',
					rowGroupItems: [
						{
							value: 'minAmount',
							text: 'Absolute',
						},
						{
							value: 'minAmountPercentage',
							text: 'Percentage',
						},
					],
					formRowCols: [],
				},
				{
					name: 'Row (Amount Min, Amount Max)',
					rowGroup: 'overrideType',
					rowGroupItem: 'minAmount',
					formRowCols: [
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
						{
							formFields: [],
						},
					],
				},
				{
					name: 'Row (Min amount %, Max amount %)',
					rowGroup: 'overrideType',
					rowGroupItem: 'minAmountPercentage',
					formRowCols: [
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
									vee: 'min_value:0|mandatoryIfTrue:@isOverridable',
									disableIf: 'isOverridable == false',
									nullifyIf: 'isOverridable == false',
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
									value: 'revenueCodeId',
									text: 'Revenue Code',
									type: 'reference',
									referenceType: 'RevenueCode',
									referenceRepositoryName: 'repoRevenueCode',
									filterExpression: 'taxOnly==false',
								},
							],
						},
						{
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
					title: 'Detailed Description',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'description',
									text: 'Description',
									type: 'text-description',
									editableIfActive: true,
								},
							],
						},
					],
				},
			],
		},
		formProductOfferingPriceChargeKeyAllowanceUse: {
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
									value: 'name',
									text: 'Name',
									type: 'text-input',
									vee: 'required',
								},
								{
									value: 'priceChargeKeyId',
									text: 'Price Key',
									type: 'reference',
									referenceRepositoryName: 'repoProdOfferingPriceChargeKey',
									referenceType: 'ProdOfferingPriceChargeKey',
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
		headersProductOfferingPrice: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			/*			{
				value: 'name',
				text: 'Name',
				align: 'left',
				display: false,
			},
			{
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				display: false,
			},*/
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: false,
			},
			{
				value: 'priceKey',
				text: 'Price Key',
				align: 'left',
				type: 'custom',
				display: false,
			},
			{
				value: 'amount',
				text: 'Amount',
				align: 'left',
				display: true,
				type: 'money',
			},
			{
				value: 'minAmount',
				text: 'Min Amount $',
				align: 'left',
				display: false,
				type: 'money',
			},
			{
				value: 'maxAmount',
				text: 'Max Amount $',
				align: 'left',
				display: false,
				type: 'money',
			},
			{
				value: 'minAmountPercentage',
				text: 'Min Amount %',
				align: 'left',
				display: false,
			},
			{
				value: 'maxAmountPercentage',
				text: 'Max Amount %',
				align: 'left',
				display: false,
			},
			{
				value: 'isOverridable',
				text: 'Overridable',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'downPaymentAmount',
				text: 'Down-payment Amount',
				align: 'left',
				display: true,
				type: 'money',
			},
			{
				value: 'downPaymentMinAmount',
				text: 'Down-payment Min Amount $',
				align: 'left',
				display: false,
				type: 'money',
			},
			{
				value: 'downPaymentMaxAmount',
				text: 'Down-payment Max Amount $',
				align: 'left',
				display: false,
				type: 'money',
			},
			{
				value: 'priceKey.priceListId',
				text: 'Price List',
				align: 'left',
				display: false,
				type: 'reference',
				referenceType: 'ProdOfferingPriceList',
				referenceRepositoryName: 'repoProdOfferingPriceList',
			},
			{
				value: 'priceKey.prodOfferingPriceSpecId',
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
				value: 'priceKey.prodOfferingPricePolicyConditionIds',
				text: 'Price Conditions',
				align: 'left',
				display: true,
				type: 'custom',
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
				value: 'priceKey.isBase',
				text: 'Base',
				align: 'left',
				display: false,
				type: 'bool',
			},
			{
				value: 'priceKey.isDefault',
				text: 'Default',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'priceKey.availableFrom',
				text: 'Available From',
				align: 'left',
				display: true,
				type: 'datetime',
			},
			{
				value: 'priceKey.availableTo',
				text: 'Available To',
				align: 'left',
				display: true,
				type: 'custom',
			},
			{
				value: 'appliedFrom',
				text: 'Applied From',
				align: 'left',
				display: true,
				type: 'date',
			},
			{
				value: 'appliedTo',
				text: 'Applied To',
				align: 'left',
				display: true,
				type: 'custom',
			},

			{
				value: 'priceKey.version',
				text: 'Price Key Version',
				align: 'left',
				display: false,
			},
		],
		headersProdOfferingPriceChargeItem: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
				notEditable: true,
			},
			{
				value: 'priceKeyId',
				text: 'Price Key',
				align: 'left',
				type: 'externalReference',
				display: false,
				externalReferenceName: 'priceKey',
			},
			{
				value: 'amount',
				text: 'Amount',
				align: 'left',
				display: true,
				type: 'custom',
				vee: 'required',
				order: 100,
			},
			{
				value: 'minAmount',
				text: 'Min Amount $',
				align: 'left',
				display: false,
				type: 'money',
			},
			{
				value: 'maxAmount',
				text: 'Max Amount $',
				align: 'left',
				display: false,
				type: 'money',
			},
			{
				value: 'minAmountPercentage',
				text: 'Min Amount %',
				align: 'left',
				display: false,
				type: 'number',
			},
			{
				value: 'maxAmountPercentage',
				text: 'Max Amount %',
				align: 'left',
				display: false,
				type: 'number',
			},
			{
				value: 'isOverridable',
				text: 'Overridable',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'downPaymentAmount',
				text: 'Down-payment Amount',
				align: 'left',
				display: true,
				type: 'money',
			},
			{
				value: 'downPaymentMinAmount',
				text: 'Down-payment Min Amount',
				align: 'left',
				display: false,
				type: 'money',
			},
			{
				value: 'downPaymentMaxAmount',
				text: 'Down-payment Max Amount',
				align: 'left',
				display: false,
				type: 'money',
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
				value: 'receivableClassId',
				text: 'Receivable Class',
				type: 'reference',
				referenceType: 'ReceivableClass',
				referenceRepositoryName: 'repoReceivableClass',
				align: 'left',
				display: false,
			},
			{
				value: 'revenueRecognitionClassId',
				text: 'Revenue Recognition Class',
				type: 'reference',
				referenceType: 'RevenueRecognitionClass',
				referenceRepositoryName: 'repoRevenueRecognitionClass',
				align: 'left',
				display: false,
			},
			{
				value: 'downPaymentRevenueCodeId',
				text: 'Down-payment Revenue Code',
				type: 'reference',
				referenceType: 'RevenueCode',
				referenceRepositoryName: 'repoRevenueCode',
				align: 'left',
				display: false,
			},

			{
				value: 'downPaymentReceivableClassId',
				text: 'Down-payment Receivable Class',
				type: 'reference',
				referenceType: 'ReceivableClass',
				referenceRepositoryName: 'repoReceivableClass',
				align: 'left',
				display: false,
			},

			{
				value: 'downPaymentRevenueRecognitionClassId',
				text: 'Down-payment Revenue Recognition Class',
				type: 'reference',
				referenceType: 'RevenueRecognitionClass',
				referenceRepositoryName: 'repoRevenueRecognitionClass',
				align: 'left',
				display: false,
			},
			{
				value: 'appliedFrom',
				text: 'Applied From',
				align: 'left',
				display: true,
				type: 'date',
			},
			{
				value: 'appliedTo',
				text: 'Applied To',
				align: 'left',
				display: true,
				type: 'date',
				editableIfActive: true,
			},
		],
		headersProdOfferingPriceChargeItemWithoutInstallments: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
				notEditable: true,
			},
			{
				value: 'priceKeyId',
				text: 'Price Key',
				align: 'left',
				type: 'externalReference',
				display: false,
				externalReferenceName: 'priceKey',
			},
			{
				value: 'amount',
				text: 'Amount',
				align: 'left',
				display: true,
				type: 'money',
				vee: 'required',
			},
			{
				value: 'minAmount',
				text: 'Min Amount $',
				align: 'left',
				display: false,
				type: 'money',
			},
			{
				value: 'maxAmount',
				text: 'Max Amount $',
				align: 'left',
				display: false,
				type: 'money',
			},
			{
				value: 'minAmountPercentage',
				text: 'Min Amount %',
				align: 'left',
				display: false,
				type: 'number',
			},
			{
				value: 'maxAmountPercentage',
				text: 'Max Amount %',
				align: 'left',
				display: false,
				type: 'number',
			},
			{
				value: 'isOverridable',
				text: 'Overridable',
				align: 'left',
				display: true,
				type: 'bool',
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
				value: 'appliedFrom',
				text: 'Applied From',
				align: 'left',
				display: true,
				type: 'date',
			},
			{
				value: 'appliedTo',
				text: 'Applied To',
				align: 'left',
				display: true,
				type: 'date',
			},
			{
				value: 'receivableClassId',
				text: 'Receivable Class',
				type: 'reference',
				referenceType: 'ReceivableClass',
				referenceRepositoryName: 'repoReceivableClass',
				align: 'left',
				display: false,
			},
			{
				value: 'revenueRecognitionClassId',
				text: 'Revenue Recognition Class',
				type: 'reference',
				referenceType: 'RevenueRecognitionClass',
				referenceRepositoryName: 'repoRevenueRecognitionClass',
				align: 'left',
				display: false,
			},
		],
		headersProdOfferingPriceChargeKey: [
			// {
			// 	value: 'inlineActions',
			// 	text: 'Actions',
			// 	align: 'left',
			// 	display: true,
			// 	notEditable: true,
			// 	sortable: false,
			// },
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
			},
			{
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				display: false,
				additionalDetails: true,
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: false,
				additionalDetails: true,
			},
			{
				value: 'contextTopOfferingId',
				text: 'Context Top Offering',
				type: 'reference',
				referenceRepositoryName: 'repoProductOfferingTLO',
				referenceName: 'productOffering',
				referenceType: 'ProductOffering',
				align: 'left',
				display: true,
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
				value: 'priceListId',
				text: 'Price List',
				align: 'left',
				display: true,
				type: 'reference',
				referenceType: 'ProdOfferingPriceList',
				referenceRepositoryName: 'repoProdOfferingPriceList',
			},
			{
				value: 'prodOfferingPriceSpecId',
				text: 'Price Specification',
				align: 'left',
				display: true,
				type: 'reference',
				referenceType: 'ProdOfferingPriceSpecification',
				referenceRepositoryName: 'repoProdOfferingPriceSpecification',
				link: true,
				linkRouteName: 'price-specification',
				order: 99,
			},
			{
				value: 'tangibleProductSaleTypeId',
				text: 'Sale Type',
				align: 'left',
				display: true,
				type: 'reference',
				referenceType: 'TangibleProductSaleType',
				referenceRepositoryName: 'repoTangibleProductSaleType',
				additionalDetails: true,
			},
			{
				value: 'priceEligibilityConditionId',
				text: 'Price Eligibility Condition',
				align: 'left',
				display: true,
				type: 'reference',
				referenceRepositoryName: 'repoProdOfferingPriceEligibilityCondition',
				referenceType: 'ProdOfferingPriceEligibilityCondition',
				link: true,
				linkRouteName: 'price-eligibility-condition',
				additionalDetails: true,
			},
			{
				value: 'prodOfferingPricePolicyConditionIds',
				text: 'Price Policy Conditions',
				align: 'left',
				display: true,
				type: 'reference',
				referenceRepositoryName: 'repoProdOfferingPricePolicyCondition',
				// subResourceParentKey: 'id',
				link: true,
				multiple: true,
				additionalDetails: true,
			},
			{
				value: 'isAlternate',
				text: 'Alternate',
				align: 'left',
				display: false,
				type: 'bool',
				additionalDetails: true,
			},
			{
				value: 'alternatePriceKeyId',
				text: 'Alternate Price Key',
				align: 'left',
				display: false,
				type: 'bool',
				additionalDetails: true,
			},
			{
				value: 'isBase',
				text: 'Base',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'isDefault',
				text: 'Default',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'adpId',
				text: 'Age Dependent Price',
				align: 'left',
				type: 'reference',
				referenceRepositoryName: 'repoProdOfferingPriceAgeDependentPrice',
				referenceType: 'ProdOfferingPriceAgeDependentPrice',
				display: false,
			},
			{
				value: 'availableFrom',
				text: 'Available From',
				align: 'left',
				display: true,
				type: 'date',
			},
			{
				value: 'availableTo',
				text: 'Available To',
				align: 'left',
				display: true,
				type: 'date',
			},
		],
		headersProductOfferingPriceChargeKeyAllowanceUse: {
			headers: [
				{
					value: 'id',
					text: 'Id',
					display: false,
				},
				{
					value: 'name',
					text: 'Name',
					type: 'text',
					vee: 'required',
					display: true,
				},
				{
					value: 'priceChargeKeyId',
					text: 'Price Key',
					type: 'reference',
					referenceRepositoryName: 'repoProdOfferingPriceChargeKey',
					referenceType: 'ProdOfferingPriceChargeKey',
					vee: 'required',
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
					vee: 'required',
					display: true,
				},
			],
		},
	},
	entityListConfiguration: {
		listProdOfferingPriceChargeKey: {
			query: {
				entityQuery: 'priceChargeKey',
				entityHeaders: 'headersProdOfferingPriceChargeKey',
				entityHeadersPrefix: 'Price Key',
				// showFields: ['name'],
				// filterFields: ['name', 'availableFrom', 'availableTo'],
				hasParent: false,
				children: [
					{
						entityQuery: 'prodOfferingPriceChargeItem',
						entityHeaders: 'headersProdOfferingPriceChargeItem',
						entityHeadersPrefix: 'Price Item',
						showFields: ['amount'],
						// filterFields: ['amount', 'isOverridable', 'isNoCharge'],
						hasParent: false,
					},
				],
			},
		},
	},
};
