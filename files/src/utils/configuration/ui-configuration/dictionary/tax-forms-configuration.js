export default {
	entityForms: {
		formTaxDefinitionKey: {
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
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									pickFromName: true,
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
									value: 'taxCode',
									text: 'Tax Code',
									type: 'text-input',
								},
							],
						},
						{
							formFields: [
								{
									value: 'taxCategory',
									text: 'Tax Category',
									type: 'text-input',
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
									value: 'taxJurisdictionId',
									text: 'Tax Jurisdiction',
									type: 'reference',
									referenceRepositoryName: 'repoTaxJurisdiction',
									referenceType: 'TaxJurisdiction',
									referenceName: 'taxJurisdictionId',
								},
							],
						},
						{
							formFields: [
								{
									value: 'currencyId',
									text: 'Currency',
									type: 'reference',
									referenceRepositoryName: 'repoCurrency',
									referenceType: 'Currency',
									referenceName: 'currencyId',
									defaultConfigurationKey: 'currency',
									vee: 'required',
									link: true,
									linkRouteName: 'currency',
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
									filterExpression: 'taxOnly==true',
									referenceCreation: {
										enabled: true,
										form: 'formRevenueCode',
										repository: 'repoRevenueCode',
										title: 'New Revenue Code',
										field: 'revenueCodeId',
										referenceType: 'RevenueCode',
										defaultValues: {
											taxOnly: true,
										},
									},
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
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'isTaxExemption',
									text: 'Tax Exemption',
									type: 'checkbox',
									vee: 'required',
									defaultValue: false,
								},
							],
						},
					],
				},
			],
		},
		formTaxDefinitionItem: {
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
									value: 'taxDefinitionKeyId',
									text: 'Tax Definition Key',
									type: 'text-input',
									hidden: true,
									alwaysDisabled: true,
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
									pickFromName: true,
									editableIfActive: true,
								},
							],
						},
					],
				},
				{
					name: 'Row 3 (Amount Group Selector)',
					rowGroupSelector: true,
					rowGroup: 'amountType',
					rowGroupDisableOnEdit: true,
					rowGroupName: 'Amount type:',
					rowGroupItemDefault: 'rateMonetaryAmount',
					rowGroupItems: [
						{
							value: 'rateMonetaryAmount',
							text: 'Absolute',
						},
						{
							value: 'ratePercentageAmount',
							text: 'Percentage',
						},
					],
					formRowCols: [],
				},
				{
					name: 'Row 4.1 (Rate $)',
					rowGroup: 'amountType',
					rowGroupItem: 'rateMonetaryAmount',
					formRowCols: [
						{
							formFields: [
								{
									value: 'rateMonetaryAmount',
									text: 'Rate Monetary Amount',
									type: 'number-input',
									vee: 'min_value:0|oneOfValidation:@ratePercentageAmount',
								},
							],
						},
					],
				},
				{
					name: 'Row 4.2 (Rate %)',
					rowGroup: 'amountType',
					rowGroupItem: 'ratePercentageAmount',
					formRowCols: [
						{
							formFields: [
								{
									value: 'ratePercentageAmount',
									text: 'Rate Percentage Amount',
									type: 'number-input',
									vee: 'between:0,100|oneOfValidation:@rateMonetaryAmount',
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
					],
				},
			],
		},
		formProdOfferingPriceTaxAlteration: {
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
						{
							formFields: [
								{
									value: 'legalProductTypeId',
									text: 'Legal Product Type',
									type: 'text-input',
									hidden: true,
									alwaysDisabled: true,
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
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									pickFromName: true,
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
									value: 'cpsId',
									text: 'CPS',
									type: 'reference',
									referenceType: 'ContractedPointOfSupply',
									referenceRepositoryName: 'repoContractedPointOfSupply',
									referenceCreation: {
										enabled: true,
										form: 'formContractedPointOfSupply',
										repository: 'repoContractedPointOfSupply',
										title: 'New Contracted Point Of Supply',
										field: 'cpsId',
										referenceType: 'ContractedPointOfSupply',
									},
								},
							],
						},
						{
							formFields: [
								{
									value: 'taxDefinitionKeyIds',
									text: 'Tax Definition Keys',
									type: 'reference',
									referenceRepositoryName: 'repoTaxDefinitionKey',
									referenceType: 'TaxDefinitionKey',
									referenceName: 'taxDefinitionKeyIds',
									array: true,
									multiple: true,
									vee: 'required',
								},
							],
						},
					],
				},
				/*{

					formRowCols: [
						{

							formFields: [
								{
									value: 'includedMarketIds',
									text: 'Included Markets',
									type: 'reference',
									referenceRepositoryName: 'eligibilityMarket',
									referenceName: 'marketId',
									array: true,
multiple: true,
								},
							],
						},
						{

							formFields: [
								{
									value: 'excludedMarketIds',
									text: 'Excluded Markets',
									type: 'reference',
									referenceRepositoryName: 'eligibilityMarket',
									referenceName: 'marketId',
									array: true,
multiple: true,
								},
							],
						},
					],
				},*/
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
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
			],
		},
		formTaxJurisdiction: {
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
								{
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									pickFromName: true,
								},
								{
									value: 'level',
									text: 'Level',
									type: 'text-input',
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersTaxDefinitionKey: [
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
				linkRouteName: 'tax-definition',
			},
			{
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				display: false,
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
				value: 'taxJurisdictionId',
				text: 'Tax Jurisdiction',
				align: 'left',
				display: true,
				type: 'reference',
				referenceType: 'TaxJurisdiction',
				referenceRepositoryName: 'repoTaxJurisdiction',
			},
			{
				value: 'taxCategory',
				text: 'Tax Category',
				align: 'left',
				display: true,
			},
			{
				value: 'taxCode',
				text: 'Tax Code',
				align: 'left',
				display: true,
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
				value: 'isTaxExemption',
				text: 'Tax Exemption',
				align: 'center',
				type: 'bool',
				display: true,
			},
			{
				value: 'receivableClassId',
				text: 'Receivable Class',
				align: 'center',
				type: 'reference',
				display: true,
				referenceType: 'ReceivableClass',
				referenceRepositoryName: 'repoReceivableClass',
			},
		],
		headersTaxDefinitionItem: [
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
				value: 'rateMonetaryAmount',
				text: 'Rate Monetary Amount',
				align: 'left',
				display: true,
				type: 'money',
			},
			{
				value: 'ratePercentageAmount',
				text: 'Rate Percentage Amount',
				align: 'left',
				display: true,
				type: 'percentage',
			},
		],
		headersProdOfferingPriceTaxAlteration: [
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
			},
			{
				value: 'cpsId',
				text: 'CPS',
				type: 'reference',
				referenceType: 'ContractedPointOfSupply',
				referenceRepositoryName: 'repoContractedPointOfSupply',
				align: 'left',
				display: true,
			},
			{
				value: 'taxDefinitionKeyIds',
				text: 'Tax Definition Keys',
				align: 'left',
				display: true,
				type: 'reference',
				referenceType: 'TaxDefinitionKey',
				referenceRepositoryName: 'repoTaxDefinitionKey',
				multiple: true,
				link: true,
				linkRouteName: 'tax-definition',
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
			},
		],
		headersTaxJurisdiction: [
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
			},
			{
				value: 'level',
				text: 'Level',
				align: 'left',
				display: true,
			},
		],
	},
};
