export default {
	entityForms: {
		formProdOfferingPriceList: {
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
					],
				},
				{
					formRowCols: [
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
									value: 'isDefault',
									text: 'Default',
									type: 'checkbox',
									defaultValue: false,
								},
							],
						},
					],
				},
				{
					collapse: true,
					title: 'Detailed Description',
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
		formProdOfferingPriceSpecification: {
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
									value: 'priceType',
									text: 'Price Type',
									type: 'list',
									listName: 'priceTypeType',
									defaultValue: 'Recurrent',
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
								{
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									pickFromName: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'chargePeriod',
									text: 'Charge Period',
									type: 'list',
									listName: 'chargePeriodUnitType',
									defaultValue: 'Month',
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
									value: 'staticConfiguration',
									text: 'Static Configuration',
									type: 'list',
									listName: 'ProdOfferingPriceSpecificationStaticConfigType',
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
		formProdOfferingPriceEventSpecification: {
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
									value: 'tangibleProductSaleType',
									text: 'Sale Type',
									type: 'reference',
									referenceType: 'TangibleProductSaleType',
									referenceRepositoryName: 'repoTangibleProductSaleType',
								},
							],
						},
						{
							formFields: [
								{
									value: 'priceSpecificationIds',
									text: 'Price Specifications',
									type: 'reference',
									referenceType: 'ProdOfferingPriceSpecification',
									referenceRepositoryName: 'repoProdOfferingPriceSpecification',
									array: true,
									multiple: true,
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
								{
									value: 'businessInteractionItemAction',
									text: 'Business Interaction Item Action',
									type: 'list',
									array: true,
									multiple: true,
									listName: 'BusinessPolicyRuleQuoteItemActionType',
								},
							],
						},
						{
							formFields: [
								{
									value: 'productInstanceStates',
									text: 'Product Instance States',
									type: 'list',
									listName: 'ProductInstanceState',
									multiple: true,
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
								},
							],
						},
					],
				},
			],
		},
		formProdOfferingPriceAgeDependentPrice: {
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
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'agePeriodUnits',
									text: 'Age Period Units',
									type: 'list',
									listName: 'ProdOfferingPriceRbmPeriodUnit',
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
								{
									value: 'currencyId',
									text: 'Currency',
									type: 'reference',
									referenceType: 'Currency',
									referenceRepositoryName: 'repoCurrency',
									defaultConfigurationKey: 'currency',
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
								{
									value: 'isTaxInclusive',
									text: 'Is Tax Inclusive',
									align: 'left',
									type: 'checkbox',
									defaultValue: false,
								},
							],
						},
					],
				},
			],
		},
		formProdOfferingPriceAgeDependentPriceItem: {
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
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'adpFromNumber',
									text: 'From Number',
									type: 'number-input',
									vee: 'required|min_value:1',
								},
							],
						},
						{
							formFields: [
								{
									value: 'adpToNumber',
									text: 'To Number',
									type: 'number-input',
									vee: 'min_value:@adpFromNumber',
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
									value: 'billDataTxt',
									text: 'Bill Data Text',
									type: 'text-input',
								},
							],
						},
						{
							formFields: [
								{
									value: 'recurDiscRevCodeId',
									text: 'Discount Revenue Code',
									type: 'reference',
									referenceType: 'RevenueCode',
									referenceRepositoryName: 'repoRevenueCode',
									filterExpression: 'taxOnly==false',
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
									value: 'recurringModType',
									text: 'Recurring Mode Type',
									type: 'list',
									listName: 'ProdOfferingPriceAdpModType',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'recurringNumber',
									text: 'Recurring Number',
									type: 'number-input',
									disableIf: 'recurringModType == NO_MODIFIER || recurringModType == NO_CHARGE',
									nullifyIf: 'recurringModType == NO_MODIFIER || recurringModType == NO_CHARGE',
								},
							],
						},
					],
				},
			],
		},
		formProdOfferingPricePolicyStatement: {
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
									alwaysDisabled: false,
									tooltipMessageCode: 'formProductOfferingPricePolicyStatement.name',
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
								{
									value: 'variableProdOfferingCharacteristicId',
									text: 'Variable Product Offering Characteristic',
									type: 'custom',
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
								{
									value: 'operator',
									text: 'Operator',
									type: 'custom',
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
								{
									value: 'value',
									text: 'Value',
									type: 'custom',
									vee: 'integer',
								},
							],
						},
					],
				},
			],
		},
		formProdOfferingPricePolicyStatementRaw: {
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
									alwaysDisabled: true,
									tooltipMessageCode: 'formProductOfferingPricePolicyStatement.name',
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
								{
									value: 'displayName',
									text: 'Display Name',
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
									value: 'variableProdOfferingCharacteristicId',
									text: 'Product Offering Characteristic Id',
									type: 'id-label',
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
								{
									value: 'operator',
									text: 'Operator',
									type: 'text-input',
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
								{
									value: 'value',
									text: 'Value',
									type: 'text-input',
									vee: 'required|integer',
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
								},
							],
						},
					],
				},
			],
		},
		formProdOfferingPricePolicyCondition: {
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
									value: 'productOfferingTemplateId',
									text: 'Product Offering Template',
									type: 'reference',
									referenceType: 'ProductOfferingTemplate',
									referenceRepositoryName: 'repoProductOfferingTemplate',
									vee: 'required',
									notEditable: true,
									validateIfEmpty: true,
									//	linkRouteName: 'product-offering-template',
								},
							],
						},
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
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'prodOfferingPricePolicyStatementIds',
									text: 'Price Policy Statements',
									type: 'custom',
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
								},
							],
						},
					],
				},
			],
		},
		formProdOfferingPricePolicyConditionBulkCreation: {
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
									value: 'productOfferingTemplateId',
									text: 'Product Offering Template',
									type: 'reference',
									referenceType: 'ProductOfferingTemplate',
									referenceRepositoryName: 'repoProductOfferingTemplate',
									vee: 'required',
									notEditable: true,
									validateIfEmpty: true,
									//	linkRouteName: 'product-offering-template',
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
									alwaysDisabled: true,
								},
							],
						},
					],
				},
			],
		},
		formRevenueCode: {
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
									value: 'externalCode',
									text: 'External Code',
									type: 'text-input',
								},
							],
						},
						{
							formFields: [
								{
									value: 'revenueCodeType',
									text: 'Revenue Code Type',
									type: 'list',
									listName: 'ProductOfferingPriceRevenueCodeType',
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
								{
									value: 'taxOnly',
									text: 'Tax Only',
									type: 'checkbox',
									defaultValue: false,
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formTangibleProductSaleType: {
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
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'productType',
									text: 'Product Type',
									type: 'list',
									listName: 'TangibleProductSaleTypeProductType',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isWithInstallments',
									text: 'With Installments',
									type: 'checkbox',
									defaultValue: false,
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
		headersProdOfferingPriceList: [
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
			},
			{
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				display: true,
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: false,
			},
			{
				value: 'isDefault',
				text: 'Default',
				align: 'left',
				display: true,
				type: 'bool',
			},
		],
		headersProdOfferingPriceSpecification: [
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
				linkRouteName: 'price-specification',
			},
			{
				value: 'externalId',
				text: 'External Id',
				align: 'left',
				display: false,
			},
			{
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				display: false,
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: false,
			},
			{
				value: 'chargePeriod',
				text: 'Charge Period',
				align: 'left',
				display: true,
			},

			{
				value: 'priceType',
				text: 'Price Type',
				align: 'left',
				display: true,
			},
			{
				value: 'staticConfiguration',
				text: 'Static Configuration',
				type: 'list',
				listName: 'ProdOfferingPriceSpecificationStaticConfigType',
				align: 'left',
				display: true,
			},
		],
		headersProdOfferingPriceEventSpecification: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'name',
				text: 'Name',
				type: 'text',
				align: 'left',
				display: true,
			},
			{
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				display: false,
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: false,
			},
			{
				value: 'tangibleProductSaleType',
				text: 'Sale Type',
				type: 'reference',
				referenceType: 'TangibleProductSaleType',
				referenceRepositoryName: 'repoTangibleProductSaleType',
				align: 'left',
				display: true,
			},
			{
				value: 'priceSpecificationIds',
				text: 'Price Specifications',
				type: 'reference',
				referenceType: 'ProdOfferingPriceSpecification',
				referenceRepositoryName: 'repoProdOfferingPriceSpecification',
				link: true,
				multiple: true,
				align: 'left',
				display: true,
			},
			{
				value: 'businessInteractionItemAction',
				text: 'Business Interaction Item Action',
				type: 'list',
				multiple: true,
				listName: 'BusinessPolicyRuleQuoteItemActionType',
				align: 'left',
				display: true,
			},
			{
				value: 'productInstanceStates',
				text: 'Product Instance States',
				type: 'list',
				listName: 'ProductInstanceState',
				multiple: true,
				align: 'left',
				display: true,
			},
		],
		headersProdOfferingPriceAgeDependentPrice: [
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
				type: 'text',
				link: true,
				linkRouteName: 'age-dependent-price',
				display: true,
			},
			{
				value: 'agePeriodUnits',
				text: 'Age Period Units',
				align: 'left',
				type: 'list',
				listName: 'ProdOfferingPriceRbmPeriodUnit',
				display: true,
			},
			{
				value: 'currencyId',
				text: 'Currency',
				align: 'left',
				type: 'reference',
				referenceType: 'Currency',
				referenceRepositoryName: 'repoCurrency',
				link: true,
				linkRouteName: 'currency',
				display: true,
			},
			{
				value: 'isTaxInclusive',
				text: 'Is Tax Inclusive',
				align: 'left',
				type: 'bool',
				defaultValue: false,
				display: true,
			},
		],
		headersProdOfferingPriceAgeDependentPriceItem: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'adpFromNumber',
				text: 'From Number',
				align: 'left',
				type: 'number',
				display: true,
			},
			{
				value: 'adpToNumber',
				text: 'To Number',
				align: 'left',
				type: 'number',
				display: true,
			},
			{
				value: 'billDataTxt',
				text: 'Bill Data Text',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'recurDiscRevCodeId',
				text: 'Discount Revenue Code',
				align: 'left',
				type: 'reference',
				referenceType: 'RevenueCode',
				referenceRepositoryName: 'repoRevenueCode',
				display: true,
			},
			{
				value: 'recurringModType',
				text: 'Recurring Mode Type',
				align: 'left',
				type: 'list',
				listName: 'ProdOfferingPriceAdpModType',
				display: true,
			},
			{
				value: 'recurringNumber',
				text: 'Recurring Number',
				align: 'left',
				type: 'number',
				display: true,
			},
		],
		headersProdOfferingPricePolicyStatement: {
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
					type: 'text',
					display: true,
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					display: true,
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					display: false,
				},
				{
					value: 'variableProdOfferingCharacteristicId',
					text: 'Product Offering Characteristic',
					align: 'left',
					display: true,
					type: 'reference',
					referenceType: 'ProductOfferingCharacteristic',
					referenceRepositoryName: 'repoProductOfferingCharacteristic',
					link: true,
					linkRouteName: 'product-offering-characteristic',
					additionalDetails: true,
				},
				{
					value: 'operator',
					text: 'Operator',
					type: 'list',
					listName: 'policyStatementOperator',
					align: 'left',
					display: true,
					additionalDetails: true,
				},
				{
					value: 'value.value',
					text: 'Value',
					align: 'left',
					type: 'text',
					display: true,
					additionalDetails: true,
					sortable: false,
				},
				{
					value: 'value.values',
					text: 'Values',
					align: 'left',
					display: true,
					additionalDetails: true,
					sortable: false,
				},
				{
					value: 'value.valueFrom',
					text: 'Value From',
					align: 'left',
					display: true,
					additionalDetails: true,
					sortable: false,
				},
				{
					value: 'value.valueTo',
					text: 'Value To',
					align: 'left',
					display: true,
					additionalDetails: true,
					sortable: false,
				},
			],
		},
		headersProdOfferingPricePolicyCondition: {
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
					linkRouteName: 'price-condition',
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					display: false,
				},
				{
					value: 'productOfferingTemplateId',
					text: 'Product Offering Template',
					align: 'left',
					display: true,
					type: 'reference',
					referenceType: 'ProductOfferingTemplate',
					referenceRepositoryName: 'repoProductOfferingTemplate',
					link: true,
					linkRouteName: 'product-offering-template',
				},
				{
					value: 'prodOfferingPricePolicyStatementIds',
					text: 'Price Policy Statements',
					align: 'left',
					display: true,
					type: 'reference',
					referenceRepositoryName: 'repoProdOfferingPricePolicyStatement',
					referenceType: 'ProdOfferingPricePolicyStatement',
					link: false,
					multiple: true,
				},
			],
		},
		headersRevenueCode: [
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
				type: 'text',
				display: true,
			},
			{
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				type: 'text',
				display: false,
			},
			{
				value: 'externalCode',
				text: 'External Code',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'revenueCodeType',
				text: 'Revenue Code Type',
				align: 'left',
				type: 'list',
				listName: 'ProductOfferingPriceRevenueCodeType',
				display: true,
			},
			{
				value: 'taxOnly',
				text: 'Tax Only',
				align: 'left',
				type: 'bool',
				display: true,
			},
		],
		headersTangibleProductSaleType: [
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
				type: 'text',
				display: true,
			},
			{
				value: 'productType',
				text: 'Product Type',
				type: 'list',
				listName: 'TangibleProductSaleTypeProductType',
				align: 'left',
				display: true,
			},
			{
				value: 'isWithInstallments',
				text: 'With Installments',
				type: 'bool',
				align: 'left',
				display: true,
			},
		],
	},
};
