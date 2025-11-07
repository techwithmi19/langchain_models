export default {
	entityForms: {
		formExternalRatingEventType: {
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
									value: 'externalEventTypeId',
									text: 'Event Type External Id',
									type: 'text-input',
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
		formExternalRatingEventTypeAttribute: {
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
									value: 'ratingEventTypeId',
									text: 'External Event Type',
									type: 'reference',
									referenceType: 'ExternalRatingEventType',
									referenceRepositoryName: 'repoExternalRatingEventType',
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
									value: 'attributeNumber',
									text: 'Attribute Number',
									type: 'number-input',
									vee: 'required|min_value:0',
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
		formExternalRatingPlanType: {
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
									value: 'externalRatingPlanTypeId',
									text: 'Rating Plan Type External Id',
									type: 'text-input',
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
		formExternalRatingPlan: {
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
									value: 'ratingPlanTypeId',
									text: 'Rating Plan Type',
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
									vee: 'required|min:5',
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
									value: 'externalRatingPlanId',
									text: 'Rating Plan External Id',
									type: 'text-input',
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
		formExternalRatingPlanTypeToEventType: {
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
									value: 'ratingPlanTypeId',
									text: 'Rating Plan Type',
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
									value: 'ratingEventTypeId',
									text: 'Event Type',
									type: 'reference',
									referenceRepositoryName: 'repoExternalRatingEventType',
									referenceType: 'ExternalRatingEventType',
									referenceName: 'ratingEventTypeIds',
									vee: 'required',
									notEditable: true,
									referenceCreation: {
										enabled: true,
										form: 'formExternalRatingEventType',
										repository: 'repoExternalRatingEventType',
										title: 'New Event Type',
										field: 'ratingEventTypeId',
										referenceType: 'ExternalRatingEventType',
									},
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
									value: 'startDate',
									text: 'Start Date',
									type: 'date-input',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'endDate',
									text: 'End Date',
									type: 'date-input',
									vee: 'dateToValidation:@startDate',
									editableIfActive: true,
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
		formProductOfferingUsagePrice: {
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
									vee: 'required|min:5',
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
									value: 'productOfferingId',
									text: 'Product Offering',
									type: 'reference',
									referenceName: 'productOffering',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									alwaysDisabled: true,
									vee: 'required',
									linkRouteName: 'product-offering',
								},
							],
						},
						{
							formFields: [
								{
									value: 'priceListId',
									text: 'Price List',
									type: 'reference',
									referenceName: 'priceListId',
									referenceRepositoryName: 'repoProdOfferingPriceList',
									referenceType: 'ProdOfferingPriceList',
									defaultConfigurationKey: 'priceList',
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
									value: 'priceEligibilityConditionId',
									text: 'Price Eligibility Condition',
									type: 'reference',
									referenceRepositoryName: 'repoProdOfferingPriceEligibilityCondition',
									referenceType: 'ProdOfferingPriceEligibilityCondition',
									linkRouteName: 'price-eligibility-condition',
								},
							],
						},
						{
							formFields: [
								{
									value: 'priceSpecificationId',
									text: 'Usage Price Specification',
									type: 'reference',
									referenceType: 'ProdOfferingPriceSpecification',
									referenceRepositoryName: 'repoProdOfferingPriceSpecification',
									defaultConfigurationKey: 'usagePriceSpecification',
									filterExpression: 'priceType=="Usage"',
									vee: 'required',
									linkRouteName: 'price-specification',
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
									editableIfActive: false,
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
									editableIfActive: false,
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
		formProductOfferingUsagePriceItem: {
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
									value: 'productOfferingUsagePriceId',
									text: 'Usage Price Id',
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
									value: 'externalRatingEventTypeId',
									text: 'External Event Type',
									vee: 'required',
									type: 'custom',
								},
							],
						},
						{
							formFields: [
								{
									value: 'externalRatingPlanId',
									text: 'External Rating Plan',
									vee: 'required',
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
		formProductOfferingUsagePriceToPolicyCondition: {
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
									value: 'productOfferingUsagePriceId',
									text: 'Usage Price Id',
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
									value: 'prodOfferingPriceConditionId',
									text: 'Price Policy Condition',
									vee: 'required',
									type: 'custom',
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
		headersExternalRatingEventType: [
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
				linkRouteName: 'rating-event-type',
			},
			{
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				display: true,
			},
			{
				value: 'externalEventTypeId',
				text: 'Event Type External Id',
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
		headersExternalRatingEventTypeAttribute: [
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
				value: 'attributeNumber',
				text: 'Attribute Number',
				align: 'left',
				display: true,
				type: 'number',
			},
			{
				value: 'ratingEventTypeId',
				text: 'External Event Type',
				align: 'left',
				display: true,
				type: 'reference',
				referenceType: 'ExternalRatingEventType',
				referenceRepositoryName: 'repoExternalRatingEventType',
			},
		],
		headersExternalRatingPlanType: [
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
				linkRouteName: 'rating-plan-type',
			},
			{
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				display: true,
			},
			{
				value: 'externalRatingPlanTypeId',
				text: 'Rating Plan Type External Id',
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
		headersExternalRatingPlan: [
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
				display: true,
			},
			{
				value: 'externalRatingPlanId',
				text: 'Rating Plan External Id',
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
		headersExternalRatingPlanTypeToEventType: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'ratingEventTypeId',
				text: 'External Event Type',
				align: 'left',
				display: true,
				type: 'reference',
				referenceType: 'ExternalRatingEventType',
				referenceRepositoryName: 'repoExternalRatingEventType',
			},
			{
				value: 'startDate',
				text: 'Start Date',
				align: 'left',
				type: 'date',
				display: true,
			},
			{
				value: 'endDate',
				text: 'End Date',
				align: 'left',
				type: 'date',
				display: true,
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: true,
			},
		],
		headersProductOfferingUsagePrice: [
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
				linkRouteName: 'po-usage-price',
			},
			{
				value: 'productOfferingId',
				text: 'Product Offering Id',
				align: 'left',
				display: false,
				type: 'text',
				hideInFilter: true,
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
				value: 'isBasePrice',
				text: 'Base',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'isDefaultPrice',
				text: 'Default Price',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: false,
			},
			{
				value: 'priceEligibilityConditionId',
				text: 'Price Eligibility Condition',
				type: 'reference',
				referenceRepositoryName: 'repoProdOfferingPriceEligibilityCondition',
				referenceType: 'ProdOfferingPriceEligibilityCondition',
				align: 'left',
				display: false,
				link: true,
				linkRouteName: 'price-eligibility-condition',
			},
			{
				value: 'priceSpecificationId',
				text: 'Usage Price Specification',
				type: 'reference',
				referenceType: 'ProdOfferingPriceSpecification',
				referenceRepositoryName: 'repoProdOfferingPriceSpecification',
				link: true,
				linkRouteName: 'price-specification',
			},
		],
		headersProductOfferingUsagePriceItem: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'name',
				text: 'Mapping Configuration',
				type: 'text',
				align: 'left',
				display: true,
			},
			{
				value: 'externalRatingEventTypeId',
				text: 'External Event Type',
				type: 'reference',
				referenceType: 'ExternalRatingEventType',
				referenceRepositoryName: 'repoExternalRatingEventType',
				align: 'left',
				display: true,
			},
			{
				value: 'externalRatingPlanId',
				text: 'External Rating Plan',
				type: 'reference',
				referenceRepositoryName: 'repoExternalRatingPlan',
				referenceType: 'ExternalRatingPlan',
				link: true,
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
		headersProductOfferingUsagePriceToPolicyCondition: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'prodOfferingPriceConditionId',
				text: 'Price Policy Condition',
				type: 'reference',
				referenceRepositoryName: 'repoProdOfferingPricePolicyCondition',
				referenceType: 'ProdOfferingPricePolicyCondition',
				link: true,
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
	entityListConfiguration: {
		listPoUsagePriceItem: {
			query: {
				entityQuery: 'prodOfferingUsagePriceItem',
				entityHeaders: 'headersProductOfferingUsagePriceItem',
				hasParent: true,
				children: [
					{
						entityQuery: 'ratingPlan',
						entityHeaders: 'headersExternalRatingPlan',
						entityHeadersPrefix: 'Rating Plan',
						showFields: ['name'],
						filterFields: ['name'],
						hasParent: false,
					},
				],
			},
		},
		listPoUsagePriceToPriceCondition: {
			query: {
				entityQuery: 'prodOfferingUsagePriceToPriceCondition',
				entityHeaders: 'headersProductOfferingUsagePriceToPolicyCondition',
				hasParent: true,
				children: [
					{
						entityQuery: 'prodOfferingPricePolicyCondition',
						entityHeaders: 'headersProdOfferingPricePolicyCondition',
						entityHeadersPrefix: 'Price Policy Condition',
						showFields: ['name'],
						filterFields: ['name'],
						hasParent: false,
					},
				],
			},
		},
		listPoUsagePrice: {
			query: {
				entityQuery: 'prodOfferingUsagePrice',
				entityHeaders: 'headersProductOfferingUsagePrice',
				hasParent: true,
				children: [
					{
						entityQuery: 'prodOfferingPricePolicyCondition',
						entityField: true,
						entityHeadersPrefix: 'Price Policy Conditions',
						filterFields: ['name'],
						entityNameKey: 'name',
						entityIdKey: 'id',
						multiple: true,
						hasParent: false,
						link: true,
						linkRouteName: 'price-condition',
					},
					{
						entityQuery: 'prodOfferingUsagePriceItem',
						entityField: true,
						entityHeadersPrefix: 'Mapping Configuration',
						filterFields: ['name'],
						entityNameKey: 'name',
						entityIdKey: 'id',
						multiple: true,
						hasParent: false,
					},
					{
						entityQuery: 'productOffering',
						entityField: true,
						entityHeadersPrefix: 'Product Offering',
						filterFields: ['name'],
						showFields: ['name'],
						entityNameKey: 'name',
						entityIdKey: 'id',
						multiple: true,
						hasParent: false,
						link: true,
						linkRouteName: 'product-offering',
					},
				],
			},
		},
		listPoUsagePriceConfiguration: {
			query: {
				entityQuery: 'productOffering',
				entityHeaders: 'headersProductOffering',
				filterFields: [],
				hasParent: false,
				children: [
					{
						entityQuery: 'productOfferingTemplate',
						entityHeaders: 'headersProductOfferingTemplate',
						filterFields: [],
						children: [
							{
								entityQuery: 'productOfferingTemplateToBillingSpecification',
								entityHeaders: 'headersProductOfferingTemplateToBillingSpecification',
								filterFields: [],
								children: [
									{
										entityQuery: 'billingSpecification',
										entityHeaders: 'headersBillingSpecification',
										filterFields: [],
										children: [
											{
												entityQuery: 'ratingEventType',
												entityHeaders: 'headersExternalRatingEventType',
												filterFields: [],
												children: [
													{
														entityQuery: 'ratingPlanType',
														entityHeaders: 'headersExternalRatingPlanType',
														filterFields: [],
														children: [
															{
																entityQuery: 'ratingPlan',
																entityHeaders: 'headersExternalRatingPlan',
																filterFields: ['id', 'name'],
															},
														],
													},
												],
											},
										],
									},
								],
							},
							{
								entityQuery: 'prodOfferingPricePolicyCondition',
								entityHeaders: 'headersProdOfferingPricePolicyCondition',
								filterFields: ['id', 'name'],
							},
						],
					},
				],
			},
		},
	},
};
