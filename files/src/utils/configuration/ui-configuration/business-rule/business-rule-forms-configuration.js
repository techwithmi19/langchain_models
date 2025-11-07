export default {
	entityForms: {
		formBusinessPolicyRule: {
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
									vee: 'required|min:5|max:100',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									vee: 'required',
									pickFromName: true,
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
									value: 'event',
									text: 'Events',
									type: 'list',
									listName: 'BusinessPolicyRuleEventType',
									array: true,
									multiple: true,
									tooltipMessageCode: 'formBusinessPolicyRule.event',
								},
							],
						},
						{
							formFields: [
								{
									value: 'policyActionId',
									text: 'Policy Action',
									type: 'reference',
									referenceRepositoryName: 'repoBusinessPolicyAction',
									referenceType: 'BusinessPolicyAction',
									referenceName: 'action',
									vee: 'required',
									linkRouteName: 'rule-action',
									link: true,
									// triggerCreationOfReference: true,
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
									text: 'Enabled',
									type: 'checkbox',
									defaultValue: true,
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
		formBusinessPolicyActionMessage: {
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
									value: 'actionCode',
									text: 'Action Code',
									type: 'text-input',
									isDuplicateCheck: true,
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
		formBusinessPolicyCondition: {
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
									editableIfActive: true,
								},
							],
						},
					],
				},
				{
					name: 'Row 3 (Condition Type Selector)',
					rowGroupSelector: true,
					rowGroup: 'conditionType',
					rowGroupName: 'Condition Type:',
					rowGroupItemDefault: 'conditionCriteriaId',
					rowGroupItems: [
						{
							value: 'conditionCriteriaId',
							text: 'Default',
						},
						{
							value: 'customCondition',
							text: 'Custom',
						},
					],
					formRowCols: [],
				},
				{
					name: 'Row 3.1 (Condition Criteria, Statements)',
					rowGroup: 'conditionType',
					rowGroupItem: 'conditionCriteriaId',
					formRowCols: [
						{
							formFields: [
								{
									value: 'conditionCriteriaId',
									text: 'Condition Criteria',
									type: 'reference',
									referenceRepositoryName: 'repoBusinessPolicyConditionCriteria',
									referenceType: 'BusinessPolicyConditionCriteria',
									validateIfEmpty: true,
									vee: 'required',
									editableIfActive: true,
									referenceCreation: {
										enabled: true,
										form: 'formBusinessPolicyConditionCriteria',
										repository: 'repoBusinessPolicyConditionCriteria',
										title: 'New Business Rule Condition Criteria',
										field: 'conditionCriteriaId',
										referenceType: 'BusinessPolicyConditionCriteria',
									},
								},
							],
						},
					],
				},
				{
					name: 'Row 3.2 (Min Count, Max Count',
					rowGroup: 'conditionType',
					rowGroupItem: 'customCondition',
					formRowCols: [
						{
							formFields: [
								{
									value: 'customCondition',
									text: 'Custom Condition',
									type: 'text-input',
									validateIfEmpty: true,
									vee: 'required',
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
									value: 'minCount',
									text: 'Min Count',
									type: 'number-input',
									vee: 'min_value:0',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'maxCount',
									text: 'Max Count',
									type: 'number-input',
									vee: 'min_value:0|minMaxValidation:@minCount',
									editableIfActive: true,
								},
							],
						},
					],
				},
			],
		},
		formBusinessPolicyRuleToCondition: {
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
									value: 'policyRuleId',
									text: 'Business Rule',
									type: 'reference',
									referenceRepositoryName: 'repoBusinessPolicyRule',
									referenceType: 'BusinessPolicyRule',
									alwaysDisabled: true,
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
									value: 'name',
									text: 'Name',
									type: 'text-input',
									alwaysDisabled: false,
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
									value: 'policyConditionId',
									text: 'Policy Condition',
									type: 'custom',
									referenceRepositoryName: 'repoBusinessPolicyRuleToCondition',
									referenceType: 'BusinessPolicyCondition',
									notEditable: true,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'calculationMode',
									text: 'Calculation Mode',
									type: 'list',
									listName: 'BusinessPolicyConditionCalculationMode',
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
									value: 'conditionScope',
									text: 'Policy Condition Scope',
									type: 'custom',
									listName: 'BusinessPolicyRuleConditionScope',
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formBusinessPolicyRuleToConditionShort: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'name',
									text: 'Name',
									type: 'text-input',
									alwaysDisabled: false,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'policyConditionId',
									text: 'Policy Condition',
									type: 'custom',
									referenceRepositoryName: 'repoBusinessPolicyRuleToCondition',
									referenceType: 'BusinessPolicyCondition',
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
									value: 'calculationMode',
									text: 'Calculation Mode',
									type: 'list',
									listName: 'BusinessPolicyConditionCalculationMode',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'conditionScope',
									text: 'Policy Condition Scope',
									type: 'custom',
									//type: 'list',
									listName: 'BusinessPolicyRuleConditionScope',
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formBusinessPolicyConditionToStatement: {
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
									value: 'policyConditionId',
									text: 'Business Rule Condition',
									type: 'reference',
									referenceRepositoryName: 'repoBusinessPolicyRuleToCondition',
									referenceType: 'BusinessPolicyCondition',
									alwaysDisabled: true,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'policyStatementId',
									text: 'Business Rule Statement',
									type: 'reference',
									referenceRepositoryName: 'repoBusinessPolicyStatement',
									referenceType: 'BusinessPolicyStatement',
									notEditable: true,
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formBusinessPolicyConditionCriteria: {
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
									value: 'quoteItemActions',
									text: 'Quote Item Actions',
									type: 'list',
									listName: 'BusinessPolicyRuleQuoteItemActionType',
									array: true,
									multiple: true,
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formBusinessPolicyRuleFilter: {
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
							formFields: [],
						},
						{
							formFields: [
								{
									value: 'policyRuleId',
									text: 'Business Rule',
									type: 'reference',
									referenceRepositoryName: 'repoBusinessPolicyRule',
									referenceType: 'BusinessPolicyRule',
									notEditable: true,
									alwaysDisabled: true,
									vee: 'required',
								},
							],
						},
					],
				},
				{
					name: 'Row 3 (Reference Type Selector)',
					rowGroupSelector: true,
					rowGroup: 'referenceType',
					rowGroupName: 'Reference type:',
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
						{
							value: 'hCategoryId',
							text: 'Hierarchical Category',
						},
						{
							value: 'technicalCategoryId',
							text: 'Technical Category',
						},
					],
					formRowCols: [],
				},
				{
					name: 'Row 4.1 (prodCat)',
					rowGroup: 'referenceType',
					rowGroupItem: 'productCatalogId',
					formRowCols: [
						{
							formFields: [
								{
									value: 'productCatalogId',
									text: 'Product Catalog',
									type: 'reference',
									referenceRepositoryName: 'repoProductCatalog',
									referenceType: 'ProductCatalog',
									validateIfEmpty: true,
									vee: 'oneOfValidation:@productOfferingId,@hCategoryId,@technicalCategoryId',
								},
							],
						},
					],
				},
				{
					name: 'Row 4.2 (prodOffering)',
					rowGroup: 'referenceType',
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
									validateIfEmpty: true,
									vee: 'oneOfValidation:@productCatalogId,@hCategoryId,@technicalCategoryId',
								},
							],
						},
					],
				},
				{
					name: 'Row 4.3 (productOfferingHierarchicalCategory)',
					rowGroup: 'referenceType',
					rowGroupItem: 'hCategoryId',
					formRowCols: [
						{
							formFields: [
								{
									value: 'hCategoryId',
									text: 'Product Offering Hierarchical Category',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingHierarchicalCategory',
									referenceType: 'ProductOfferingHierarchicalCategory',
									validateIfEmpty: true,
									vee: 'oneOfValidation:@productCatalogId,@productOfferingId,@technicalCategoryId',
								},
							],
						},
					],
				},
				{
					name: 'Row 4.4 (productOfferingTechnicalCategoryId)',
					rowGroup: 'referenceType',
					rowGroupItem: 'technicalCategoryId',
					formRowCols: [
						{
							formFields: [
								{
									value: 'technicalCategoryId',
									text: 'Product Offering Technical Category',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
									referenceType: 'ProductOfferingTechnicalCategory',
									validateIfEmpty: true,
									vee: 'oneOfValidation:@productCatalogId,@productOfferingId,@hCategoryId',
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
									value: 'isIgnoreSubCategories',
									text: 'Ignore Sub Categories',
									type: 'checkbox',
									defaultValue: false,
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersBusinessPolicyRule: {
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
					linkRouteName: 'business-rule',
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'policyActionId',
					text: 'Policy Action Id',
					type: 'text',
					align: 'left',
					display: false,
				},
				{
					value: 'isEnabled',
					text: 'Enabled',
					type: 'bool',
					align: 'left',
					display: true,
				},
				{
					value: 'event',
					text: 'Events',
					type: 'list',
					multiple: true,
					listName: 'BusinessPolicyRuleEventType',
					align: 'left',
					display: false,
				},
				{
					value: 'conditionsBooleanExpression',
					text: 'Conditions Boolean Expression',
					type: 'text',
					align: 'left',
					display: false,
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					type: 'text',
					display: false,
				},
			],
		},
		headersBusinessPolicyActionMessage: {
			enableLocalization: true,
			enableServerPagination: true,
			headers: [
				{
					value: 'id',
					text: 'Id',
					type: 'id',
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
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'actionCode',
					text: 'Action Code',
					type: 'text',
					align: 'left',
					display: true,
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					type: 'text',
					display: false,
				},
			],
		},
		headersBusinessPolicyConditionToStatement: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'policyStatement.id',
				text: 'Business Rule Statement Id',
				align: 'left',
				type: 'text',
				display: false,
			},
			{
				value: 'policyStatement.name',
				text: 'Business Rule Statement Name',
				align: 'left',
				type: 'text',
				display: true,
				link: true,
				linkRouteName: 'rule-statement',
			},
			{
				value: 'policyStatement.variableType',
				text: 'Business Rule Statement Variable Type',
				align: 'left',
				type: 'list',
				listName: 'BusinessPolicyRuleStatementVariableType',
				display: true,
			},
			{
				value: 'variableRef',
				text: 'Business Rule Statement Variable',
				align: 'left',
				type: 'custom',
				display: true,
			},
			{
				value: 'policyStatement.operator',
				text: 'Business Rule Statement Operator',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'value',
				text: 'Business Rule Statement Value ',
				align: 'left',
				type: 'custom',
				display: true,
			},
		],
		headersBusinessPolicyConditionCriteria: [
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
				value: 'quoteItemActions',
				text: 'Quote Item Actions',
				align: 'left',
				type: 'list',
				listName: 'BusinessPolicyRuleQuoteItemActionType',
				multiple: true,
				display: true,
			},
		],
		headersBusinessPolicyCondition: {
			enableExtendedParameters: true,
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
					link: true,
					linkRouteName: 'rule-condition',
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'conditionCriteria.name',
					text: 'Condition Criteria',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'policyStatementIds',
					text: 'Statements',
					align: 'left',
					type: 'reference',
					referenceRepositoryName: 'repoBusinessPolicyStatement',
					referenceType: 'BusinessPolicyStatement',
					multiple: true,
					display: true,
					link: true,
					sortable: false,
					linkRouteName: 'rule-statement',
				},
				{
					value: 'customCondition',
					text: 'Custom Condition',
					type: 'text',
					align: 'left',
					display: true,
				},
				{
					value: 'maxCount',
					text: 'Max Count',
					align: 'left',
					display: false,
				},
				{
					value: 'minCount',
					text: 'Min Count',
					align: 'left',
					display: false,
				},
			],
		},
		headersBusinessPolicyRuleToCondition: [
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
				linkRouteName: 'rule-condition',
			},
			{
				value: 'conditionScope',
				text: 'Policy Condition Scope',
				align: 'left',
				type: 'list',
				listName: 'BusinessPolicyRuleConditionScope',
				display: true,
			},
			{
				value: 'calculationMode',
				text: 'Calculation Mode',
				type: 'list',
				listName: 'BusinessPolicyConditionCalculationMode',
				align: 'left',
				display: true,
			},
			/*			{
        value: 'statements',
        text: 'Statements',
        align: 'left',
        type: 'custom',
        display: true,
      },*/
		],
		headersBusinessPolicyRuleFilter: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'policyRuleId',
				text: 'Business Rule',
				align: 'left',
				display: false,
			},
			{
				value: 'productOfferingId',
				text: 'Product Offering Id',
				align: 'left',
				display: false,
			},
			{
				value: 'productCatalogId',
				text: 'Product Catalog Id',
				align: 'left',
				display: false,
			},
			{
				value: 'technicalCategoryId',
				text: 'Technical Category Id',
				align: 'left',
				display: false,
			},
			{
				value: 'hCategoryId',
				text: 'Hierarchical Category Id',
				align: 'left',
				display: false,
			},
			{
				value: 'isIgnoreSubCategories',
				text: 'Ignore Sub Categories',
				type: 'bool',
				align: 'left',
				display: true,
			},
		],
	},
	entityListConfiguration: {
		listBusinessPolicyRule: {
			query: {
				entityQuery: 'businessPolicyRule',
				entityHeaders: 'headersBusinessPolicyRule',
				hasParent: false,
				children: [
					{
						entityQuery: 'policyAction',
						entityHeaders: 'headersBusinessPolicyAction',
						entityHeadersPrefix: 'Policy Action',
						showFields: ['name', 'policyActionType', 'createdTimestamp'],
						filterFields: ['name', 'policyActionType', 'createdTimestamp'],
						singular: true,
					},
				],
			},
		},
		listBusinessPolicyRuleFilter: {
			query: {
				entityQuery: 'businessPolicyRuleFilter',
				entityHeaders: 'headersBusinessPolicyRuleFilter',
				hasParent: true,
				children: [
					{
						entityQuery: 'productOffering',
						entityHeaders: 'headersProductOffering',
						entityHeadersPrefix: 'Product Offering',
						showFields: ['name', 'createdTimestamp'],
						filterFields: ['name', 'createdTimestamp'],
					},
					{
						entityQuery: 'productCatalog',
						entityHeaders: 'headersProductCatalog',
						entityHeadersPrefix: 'Product Catalog',
						showFields: ['name', 'createdTimestamp'],
						filterFields: ['name', 'createdTimestamp'],
					},
					{
						entityQuery: 'productOfferingTechnicalCategory',
						entityHeaders: 'headersProductOfferingTechnicalCategory',
						entityHeadersPrefix: 'Technical Category',
						showFields: ['name', 'createdTimestamp'],
						filterFields: ['name', 'createdTimestamp'],
					},
					{
						entityQuery: 'productOfferingHierarchicalCategory',
						entityHeaders: 'headersProductOfferingHierarchicalCategory',
						entityHeadersPrefix: 'Hierarchical Category',
						showFields: ['name', 'createdTimestamp'],
						filterFields: ['name', 'createdTimestamp'],
					},
				],
			},
		},
		listBusinessRuleSubCondition: {
			query: {
				entityQuery: 'businessPolicyRuleToPolicyCondition',
				entityHeaders: 'headersBusinessPolicyRuleToCondition',
				hasParent: true,
				children: [
					{
						entityQuery: 'businessPolicyCondition',
						entityHeaders: 'headersBusinessPolicyCondition',
						entityHeadersPrefix: 'Policy Condition',
						showFields: ['name'],
						filterFields: ['name', 'createdTimestamp'],
						hasParent: false,
						children: [
							{
								entityQuery: 'conditionCriteria',
								entityHeaders: 'headersBusinessPolicyConditionCriteria',
								entityHeadersPrefix: 'Condition Criteria',
								showFields: ['name'],
								filterFields: ['name', 'createdTimestamp'],
								singular: true,
							},
							{
								entityField: true,
								entityQuery: 'policyConditionStatement',
								entityHeadersPrefix: 'Statements',
								showFields: ['name'],
								filterFields: ['name', 'createdTimestamp'],
								entityNameKey: 'name',
								entityIdKey: 'id',
								multiple: true,
								hasParent: false,
								link: true,
								linkRouteName: 'rule-statement',
							},
						],
					},
				],
			},
		},
	},
};
