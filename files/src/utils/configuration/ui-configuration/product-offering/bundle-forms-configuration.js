export default {
	entityForms: {
		formSoftBundledOffering: {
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
									vee: 'required|min:3',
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
						/*	{

							formFields: [
								{
									value: 'testExtend_bool',
									text: 'test Extend bool',
									type: 'checkbox',
									defaultValue: true,
									extended: true,
								},
							],
						},
						{

							formFields: [
								{
									value: 'testExtend_text',
									text: 'test Extend text',
									type: 'text-input',
									defaultValue: 'test test',
									extended: true,
								},
							],
						},*/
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
								},
							],
						},
						{
							formFields: [
								{
									value: 'weight',
									text: 'Weight',
									type: 'number-input',
									vee: 'between:0,100000',
									editableIfActive: true,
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
									value: 'eligibilityConditionId',
									text: 'Eligibility Condition',
									type: 'reference',
									referenceRepositoryName: 'repoEligibilityCondition',
									referenceType: 'EligibilityCondition',
									linkRouteName: 'eligibility-condition',
									defaultConfigurationKey: 'eligibilityCondition',
									link: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'productFamilyId',
									text: 'Product Family',
									type: 'reference',
									editableIfActive: true,
									referenceType: 'ProductFamily',
									referenceRepositoryName: 'repoProductFamily',
									referenceCreation: {
										enabled: true,
										form: 'formProductFamily',
										repository: 'repoProductFamily',
										title: 'New Product Family',
										field: 'productFamilyId',
										referenceType: 'ProductFamily',
									},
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
									value: 'isEnabled',
									text: 'Active',
									type: 'checkbox',
									defaultValue: true,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'isSingleLocation',
									text: 'Single Location',
									type: 'checkbox',
									vee: 'required',
									defaultValue: false,
								},
							],
						},
						{
							formFields: [
								{
									value: 'isSingleBillingAccount',
									text: 'Single Billing Account',
									type: 'checkbox',
									vee: 'required',
									defaultValue: true,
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
						{
							formFields: [],
						},
					],
				},
				{
					title: 'Advanced - User Interface',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'defaultDisplayOrder',
									text: 'Default Display Order',
									type: 'number-input',
									editableIfActive: true,
									defaultValue: 0,
									vee: 'min_value:0',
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
		formSoftBundledOfferingComponent: {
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
									value: 'softBundledOfferingId',
									text: 'Bundle',
									type: 'reference',
									referenceRepositoryName: 'repoSoftBundledOffering',
									referenceType: 'SoftBundledOffering',
									referenceName: 'softBundledOffering',
									notEditable: true,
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
									vee: 'required|min:3',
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
					name: 'Row 3 (Bundle Component Selector)',
					rowGroupSelector: true,
					rowGroup: 'componentTarget',
					rowGroupName: 'Component Target:',
					rowGroupItemDefault: 'productCatalogId',
					rowGroupItems: [
						{
							value: 'productCatalogId',
							text: 'Product Catalog',
						},
						{
							value: 'productOfferingId',
							text: 'Product Offering',
						},
					],
					formRowCols: [],
				},
				{
					name: 'Row 4 (Product Catalog, Default Product Offering)',
					rowGroup: 'componentTarget',
					rowGroupItem: 'productCatalogId',
					formRowCols: [
						{
							formFields: [
								{
									value: 'productCatalogId',
									text: 'Product Catalog',
									type: 'reference',
									referenceType: 'ProductCatalog',
									referenceRepositoryName: 'repoProductCatalog',
									linkRouteName: 'product-catalog',
									link: true,
									validateIfEmpty: true,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'defaultProductOfferingId',
									text: 'Default Product Offering',
									type: 'reference',
									subResourceParentKey: 'productCatalogId',
									referenceRepositoryName: 'repoProductCatalogSubOfferingsList',
									validateIfEmpty: true,
									link: true,
									vee: 'required',
								},
							],
						},
					],
				},
				{
					name: 'Row 5 (Product Offering , _)',
					rowGroup: 'componentTarget',
					rowGroupItem: 'productOfferingId',
					formRowCols: [
						{
							formFields: [
								{
									value: 'productOfferingId',
									text: 'Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									linkRouteName: 'product-offering',
									link: true,
									validateIfEmpty: true,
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
									value: 'itemsMin',
									text: 'Items Min',
									type: 'number-input',
									defaultValue: 1,
									vee: 'required|min_value:0',
								},
							],
						},
						{
							formFields: [
								{
									value: 'itemsMax',
									text: 'Items Max',
									type: 'number-input',
									vee: 'min_value:@itemsMin',
								},
							],
						},
						{
							formFields: [
								{
									value: 'itemsDefault',
									text: 'Items Default',
									type: 'number-input',
									defaultValue: 1,
									vee: 'required|between:0,99999|valueDefaultValidation:@itemsMin,@itemsMax',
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
									value: 'componentCounterCharacteristicId',
									text: 'Component Counter Characteristic',
									type: 'reference',
									referenceType: 'ProductOfferingCharacteristic',
									referenceRepositoryName: 'repoProductOfferingCharacteristic',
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
				{
					title: 'Advanced - User Interface',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'defaultDisplayOrder',
									text: 'Default Display Order',
									type: 'number-input',
									editableIfActive: true,
									defaultValue: 0,
									vee: 'min_value:0',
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
		formSoftBundledOfferingDiscount: {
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
									value: 'softBundledOfferingId',
									text: 'Bundle',
									type: 'reference',
									referenceRepositoryName: 'repoSoftBundledOffering',
									referenceType: 'SoftBundledOffering',
									referenceName: 'softBundledOffering',
									alwaysDisabled: true,
									notEditable: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'promotionId',
									text: 'Bundle Promotion',
									type: 'reference',
									referenceRepositoryName: 'repoPromotion',
									referenceType: 'Promotion',
									notEditable: true,
									vee: 'required',
									filterExpression: 'isBundleOnly==true',
									tooltipMessageCode: 'formSoftBundledOfferingDiscount.promotionId',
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
		formSoftBundledOfferingToProdCat: {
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
									value: 'prodCatalogId',
									text: 'Product Catalog',
									type: 'reference',
									referenceRepositoryName: 'repoProductCatalog',
									referenceType: 'ProductCatalog',
									referenceName: 'productCatalog',
									editableIfActive: true,
									filterExpression: 'isForBundleOnly==true',
								},
							],
						},
						{
							formFields: [
								{
									value: 'softBundledOfferingId',
									text: 'Bundle',
									type: 'reference',
									referenceRepositoryName: 'repoSoftBundledOffering',
									referenceType: 'SoftBundledOffering',
									referenceName: 'softBundledOffering',
									notEditable: true,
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
									value: 'defaultDisplayOrder',
									text: 'Default Display Order',
									type: 'number',
									vee: 'min_value:0',
									defaultValue: 0,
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
		// formSoftBundledOfferingComponentStatement: {
		// 	formRows: [
		// 		{
		//
		// 			formRowCols: [
		// 				{
		//
		// 					formFields: [
		// 						{
		// 							value: 'variableType',
		// 							text: 'Variable Type',
		// 							type: 'custom',
		// 							notEditable: true,
		// 							vee: 'required',
		// 						},
		// 					],
		// 				},
		// 			],
		// 		},
		// 		{
		//
		// 			formRowCols: [
		// 				{
		//
		// 					formFields: [
		// 						{
		// 							value: 'variableRef',
		// 							text: 'Variable Ref',
		// 							type: 'custom',
		// 							notEditable: true,
		// 						},
		// 					],
		// 				},
		// 			],
		// 		},
		// 		{
		//
		// 			formRowCols: [
		// 				{
		//
		// 					formFields: [
		// 						{
		// 							value: 'operator',
		// 							text: 'Operator',
		// 							type: 'custom',
		// 							notEditable: true,
		// 							vee: 'required',
		// 						},
		// 					],
		// 				},
		// 			],
		// 		},
		// 		{
		//
		// 			formRowCols: [
		// 				{
		//
		// 					formFields: [
		// 						{
		// 							value: 'value',
		// 							text: 'Value',
		// 							type: 'custom',
		// 							notEditable: true,
		// 							vee: 'required',
		// 						},
		// 					],
		// 				},
		// 			],
		// 		},
		// 	],
		// },
		formProductOfferingBundlingBehavior: {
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
									value: 'productOfferingId',
									text: 'Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'contextBundleId',
									text: 'Context Bundle',
									type: 'reference',
									referenceName: 'softBundledOffering',
									referenceRepositoryName: 'repoSoftBundledOffering',
									referenceType: 'SoftBundledOffering',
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
									value: 'isBundled',
									text: 'Is Being Bundled',
									type: 'checkbox',
									defaultValue: true,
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
									value: 'targetProductCatalogId',
									text: 'Target Product Catalog',
									type: 'reference',
									referenceType: 'ProductCatalog',
									referenceRepositoryName: 'repoProductCatalog',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'targetTechnicalCategoryId',
									text: 'Target Technical Category',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
									referenceType: 'ProductOfferingTechnicalCategory',
									editableIfActive: true,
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
								// 	value: 'targetProductOfferingIds',
								// 	text: 'Target Product Offerings',
								// 	type: 'reference',
								// 	referenceRepositoryName: 'repoProductOffering',
								// 	referenceType: 'ProductOffering',
								// 	multiple: true,
								// 	editableIfActive: true,
								// },
							],
						},
						{
							formFields: [],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersSoftBundledOffering: {
			enableInlineEditing: true,
			enableLocalization: true,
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
					link: true,
					linkRouteName: 'soft-bundled-offering',
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'isEnabled',
					text: 'Active',
					type: 'bool',
					align: 'left',
					display: true,
				},
				{
					value: 'isSingleLocation',
					text: 'Single Location',
					type: 'bool',
					align: 'left',
					display: true,
				},
				{
					value: 'isSingleBillingAccount',
					text: 'Single Billing Account',
					type: 'bool',
					align: 'left',
					display: true,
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
				{
					value: 'eligibilityConditionId',
					text: 'Eligibility Condition',
					type: 'reference',
					referenceRepositoryName: 'repoEligibilityCondition',
					referenceType: 'EligibilityCondition',
					display: true,
					link: true,
					linkRouteName: 'eligibility-condition',
				},
				{
					value: 'billingName',
					text: 'Billing Name',
					display: false,
					type: 'text',
				},
				{
					value: 'weight',
					text: 'Weight',
					display: true,
					type: 'number',
					isInlineEdit: true,
					vee: 'min_value:0',
				},
				{
					value: 'productFamilyId',
					text: 'Product Family',
					type: 'reference',
					referenceType: 'ProductFamily',
					referenceRepositoryName: 'repoProductFamily',
					display: true,
				},
				{
					value: 'defaultDisplayOrder',
					text: 'Default Display Order',
					display: false,
					type: 'number',
					isInlineEdit: true,
					vee: 'min_value:0',
				},
				{
					value: 'tags',
					text: 'Tags',
					type: 'tags',
					display: true,
					sortable: false,
					align: 'left',
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					display: false,
				},
			],
		},
		headersSoftBundledOfferingComponent: [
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
				display: true,
			},
			{
				value: 'softBundledOfferingId',
				text: 'Bundle',
				type: 'reference',
				referenceRepositoryName: 'repoSoftBundledOffering',
				referenceType: 'SoftBundledOffering',
				display: false,
			},
			{
				value: 'productOfferingId',
				text: 'Product Offering',
				type: 'reference',
				referenceRepositoryName: 'repoProductOffering',
				referenceType: 'ProductOffering',
				display: false,
			},
			{
				value: 'productCatalogId',
				text: 'Product Catalog',
				type: 'reference',
				referenceType: 'ProductCatalog',
				referenceRepositoryName: 'repoProductCatalog',
				display: false,
			},
			{
				value: 'defaultProductOfferingId',
				text: 'Default Product Offering',
				type: 'reference',
				referenceRepositoryName: 'repoProductOffering',
				referenceType: 'ProductOffering',
				link: true,
				display: false,
			},
			{
				value: 'defaultDisplayOrder',
				text: 'Default Display Order',
				type: 'number',
				display: false,
			},
			{
				value: 'itemsMin',
				text: 'Items Min',
				type: 'number',
				align: 'left',
				display: true,
			},
			{
				value: 'itemsMax',
				text: 'Items Max',
				type: 'number',
				align: 'left',
				display: true,
			},
			{
				value: 'itemsDefault',
				text: 'Items Default',
				type: 'number',
				align: 'left',
				display: true,
			},
			{
				value: 'componentCounterCharacteristicId',
				text: 'Component Counter Characteristic',
				type: 'reference',
				referenceType: 'ProductOfferingCharacteristic',
				referenceRepositoryName: 'repoProductOfferingCharacteristic',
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
		headersSoftBundledOfferingDiscount: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'promotionId',
				text: 'Promotion Id',
				type: 'id',
				align: 'left',
				display: false,
			},
			{
				value: 'softBundledOfferingId',
				text: 'Bundle Id',
				type: 'id',
				display: false,
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: true,
			},
		],
		headersSoftBundledOfferingToProdCat: {
			enableInlineEditing: true,
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'defaultDisplayOrder',
					text: 'Default Display Order',
					align: 'left',
					display: true,
					type: 'number',
					isInlineEdit: true,
					inlineEditParentKey: 'prodCatalogId',
					vee: 'min_value:0',
				},
				{
					value: 'prodCatalogId',
					text: 'Product Catalog',
					align: 'left',
					type: 'reference',
					referenceType: 'ProductCatalog',
					referenceRepositoryName: 'repoProductCatalog',
					link: true,
					display: true,
				},
				{
					value: 'softBundledOfferingId',
					text: 'Bundle Id',
					align: 'left',
					display: false,
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					display: false,
				},
			],
		},
		// headersSoftBundledOfferingComponentStatement: [
		// 	{
		// 		value: 'id',
		// 		text: 'Id',
		// 		align: 'left',
		// 		display: false,
		// 	},
		// 	{
		// 		value: 'variableType',
		// 		text: 'Variable Type',
		// 		align: 'left',
		// 		listName: 'BusinessPolicyRuleStatementVariableType',
		// 		type: 'list',
		// 		display: true,
		// 	},
		// 	{
		// 		value: 'variableRef',
		// 		text: 'Variable Ref',
		// 		align: 'left',
		// 		type: 'text',
		// 		display: true,
		// 	},
		// 	{
		// 		value: 'operator',
		// 		text: 'Operator',
		// 		align: 'left',
		// 		listName: 'businessPolicyStatementOperator',
		// 		type: 'list',
		// 		display: true,
		// 	},
		// 	{
		// 		value: 'value.value',
		// 		text: 'Value',
		// 		align: 'left',
		// 		type: 'text',
		// 		display: true,
		// 	},
		// 	{
		// 		value: 'value.values',
		// 		text: 'Values',
		// 		align: 'left',
		// 		display: true,
		// 	},
		// 	{
		// 		value: 'value.valueFrom',
		// 		text: 'Value From',
		// 		align: 'left',
		// 		display: true,
		// 	},
		// 	{
		// 		value: 'value.valueTo',
		// 		text: 'Value To',
		// 		align: 'left',
		// 		display: true,
		// 	},
		// ],
		headersProductOfferingBundlingBehavior: {
			enableLocalization: true,
			headers: [
				{
					value: 'productOfferingId',
					text: 'Product Offering',
					type: 'reference',
					referenceRepositoryName: 'repoProductOffering',
					referenceType: 'ProductOffering',
					align: 'left',
					display: false,
				},
				/*				{
					value: 'contextProductOfferingId',
					text: 'Context Product Offering',
					type: 'reference',
					referenceRepositoryName: 'repoProductOffering',
					referenceType: 'ProductOffering',
					align: 'left',
					display: false,
					link: true,
				},*/
				{
					value: 'contextBundleId',
					text: 'Context Bundle',
					type: 'reference',
					referenceName: 'softBundledOffering',
					referenceRepositoryName: 'repoSoftBundledOffering',
					referenceType: 'SoftBundledOffering',
					align: 'left',
					display: true,
					link: true,
				},
				{
					value: 'isBundled',
					text: 'Is Being Bundled',
					type: 'bool',
					align: 'left',
					display: true,
				},
				{
					value: 'targetTechnicalCategoryId',
					text: 'Target Technical Category',
					type: 'reference',
					referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
					referenceType: 'ProductOfferingTechnicalCategory',
					align: 'left',
					display: true,
					link: true,
				},
				{
					value: 'targetProductCatalogId',
					text: 'Target Product Catalog',
					type: 'reference',
					referenceType: 'ProductCatalog',
					referenceRepositoryName: 'repoProductCatalog',
					align: 'left',
					display: true,
					link: true,
				},
				// {
				// 	value: 'targetProductOfferingIds',
				// 	text: 'Target Product Offerings',
				// 	type: 'reference',
				// 	referenceRepositoryName: 'repoProductOffering',
				// 	referenceType: 'ProductOffering',
				// 	multiple: true,
				// 	link: true,
				// 	align: 'left',
				// 	display: true,
				// },
			],
		},
		headersSoftBundledOfferingComponentProductOffering: {
			headers: [
				{
					value: 'name',
					text: 'Product Offering',
					align: 'right',
					display: true,
					type: 'text',
					link: true,
					renderLinkAsIcon: true,
					style: 'font-size: 1.25rem; font-weight: bold;',
				},
				{
					value: 'availableFrom',
					text: 'Available From',
					align: 'right',
					display: true,
					type: 'datetime',
				},
				{
					value: 'availableTo',
					text: 'Available To',
					align: 'right',
					display: true,
					type: 'datetime',
				},
			],
		},
		headersSoftBundledOfferingComponentDefaultProductOffering: {
			headers: [
				{
					value: 'name',
					text: 'Default Product Offering',
					align: 'right',
					display: true,
					type: 'text',
					link: 'true',
				},
				{
					value: 'availableFrom',
					text: 'Available From',
					align: 'right',
					display: true,
					type: 'datetime',
				},
				{
					value: 'availableTo',
					text: 'Available To',
					align: 'right',
					display: true,
					type: 'datetime',
				},
			],
		},
		headersSoftBundledOfferingComponentProductCatalog: {
			headers: [
				{
					value: 'name',
					text: 'Product Catalog',
					align: 'right',
					display: true,
					type: 'text',
					link: true,
					renderLinkAsIcon: true,
					style: 'font-size: 1.25rem; font-weight: bold;',
				},
			],
		},
	},
	entityListConfiguration: {
		listSoftBundledOfferingDiscount: {
			query: {
				entityQuery: 'softBundledOfferingDiscount',
				entityHeaders: 'headersSoftBundledOfferingDiscount',
				hasParent: true,
				children: [
					{
						entityQuery: 'promotion',
						entityHeaders: 'headersPromotion',
						entityHeadersPrefix: 'Promotion',
						showFields: ['name', 'displayName'],
						filterFields: ['name', 'displayName'],
						hasParent: false,
					},
				],
			},
		},
		listSoftBundledOfferingComponent: {
			query: {
				entityQuery: 'softBundledOfferingComponent',
				entityHeaders: 'headersSoftBundledOfferingComponent',
				hasParent: false,
				children: [
					{
						entityQuery: 'productCatalog',
						entityHeaders: 'headersProductCatalog',
						entityHeadersPrefix: 'Product Catalog',
						showFields: [],
						filterFields: [],
						hasParent: false,
					},
					{
						entityQuery: 'defaultProductOffering',
						entityHeaders: 'headersProductOffering',
						entityHeadersPrefix: 'Default Product Offering',
						showFields: [],
						filterFields: ['availableFrom', 'availableTo'],
						hasParent: false,
					},
					{
						entityQuery: 'productOffering',
						entityHeaders: 'headersProductOffering',
						entityHeadersPrefix: 'Product Offering',
						showFields: [],
						filterFields: ['availableFrom', 'availableTo'],
						hasParent: false,
					},
				],
			},
		},
	},
};
