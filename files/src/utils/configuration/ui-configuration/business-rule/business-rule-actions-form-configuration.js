export default {
	entityForms: {
		formBusinessPolicyAction: {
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
									value: 'policyActionType',
									text: 'Policy Action Type',
									type: 'list',
									listName: 'BusinessPolicyActionType',
									notEditable: true,
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formBusinessRuleActionWarning: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'actionMessageId',
									text: 'Action Message',
									type: 'reference',
									referenceRepositoryName: 'repoBusinessPolicyActionMessage',
									referenceType: 'BusinessPolicyActionMessage',
									link: true,
									vee: 'required',
									referenceCreation: {
										enabled: true,
										form: 'formBusinessPolicyActionMessage',
										repository: 'repoBusinessPolicyActionMessage',
										field: 'actionMessageId',
										referenceType: 'BusinessPolicyActionMessage',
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
									value: 'alertLevel',
									text: 'Alert Level',
									type: 'list',
									listName: 'BusinessPolicyActionAlertLevel',
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formBusinessRuleActionCustom: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'customAction',
									text: 'Custom Action',
									type: 'text-input',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'actionMessageId',
									text: 'Action Message',
									type: 'reference',
									referenceRepositoryName: 'repoBusinessPolicyActionMessage',
									referenceType: 'BusinessPolicyActionMessage',
									link: true,
									vee: 'required',
									referenceCreation: {
										enabled: true,
										form: 'formBusinessPolicyActionMessage',
										repository: 'repoBusinessPolicyActionMessage',
										field: 'actionMessageId',
										referenceType: 'BusinessPolicyActionMessage',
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
									value: 'alertLevel',
									text: 'Alert Level',
									type: 'list',
									listName: 'BusinessPolicyActionAlertLevel',
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formBusinessRuleActionProjectCustomTypes: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'customAction',
									text: 'Custom Action',
									type: 'text-input',
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formBusinessRuleActionRequiresAuto: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'scope',
									text: 'Scope',
									type: 'list',
									vee: 'required',
									defaultValue: 'SELF',
									listName: 'BusinessPolicyRuleConditionScope',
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
									value: 'productOfferingIds',
									text: 'Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									vee: 'required',
									multiple: true,
									link: true,
								},
							],
						},
					],
				},
			],
		},
		formBusinessRuleActionRequires: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'scope',
									text: 'Scope',
									type: 'list',
									vee: 'required',
									defaultValue: 'SELF',
									listName: 'BusinessPolicyRuleConditionScope',
								},
							],
						},
					],
				},
				{
					rowGroupSelector: true,
					rowGroup: 'actionComponent',
					rowGroupName: 'Reference:',
					rowGroupItemDefault: 'productCatalogId',
					rowGroupItems: [
						{
							value: 'productCatalogId',
							text: 'Product Catalog',
						},
						{
							value: 'productOfferingIds',
							text: 'Product Offerings',
						},
						{
							value: 'hierarchicalCategoryId',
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
					rowGroup: 'actionComponent',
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
									filterExpression: 'isForBundleOnly==false',
									validateIfEmpty: true,
									vee: 'oneOfValidation:@productOfferingIds,@hierarchicalCategoryId,@technicalCategoryId',
									link: true,
								},
							],
						},
					],
				},
				{
					rowGroup: 'actionComponent',
					rowGroupItem: 'productOfferingIds',
					formRowCols: [
						{
							formFields: [
								{
									value: 'productOfferingIds',
									text: 'Product Offerings',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									referenceName: 'productOffering',
									multiple: true,
									validateIfEmpty: true,
									vee: 'oneOfValidation:@productCatalogId,@hierarchicalCategoryId,@technicalCategoryId',
									link: true,
								},
							],
						},
					],
				},
				{
					rowGroup: 'actionComponent',
					rowGroupItem: 'hierarchicalCategoryId',
					formRowCols: [
						{
							formFields: [
								{
									value: 'hierarchicalCategoryId',
									text: 'Hierarchical Category',
									type: 'reference',
									referenceType: 'ProductOfferingHierarchicalCategory',
									referenceRepositoryName: 'repoProductOfferingHierarchicalCategory',
									validateIfEmpty: true,
									vee: 'oneOfValidation:@productCatalogId,@productOfferingIds,@technicalCategoryId',
									link: true,
								},
							],
						},
					],
				},
				{
					rowGroup: 'actionComponent',
					rowGroupItem: 'technicalCategoryId',
					formRowCols: [
						{
							formFields: [
								{
									value: 'technicalCategoryId',
									text: 'Technical Category',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
									referenceType: 'ProductOfferingTechnicalCategory',
									validateIfEmpty: true,
									vee: 'oneOfValidation:@productCatalogId,@productOfferingIds,@hierarchicalCategoryId',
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
									value: 'actionMessageId',
									text: 'Action Message',
									type: 'reference',
									referenceRepositoryName: 'repoBusinessPolicyActionMessage',
									referenceType: 'BusinessPolicyActionMessage',
									vee: 'required',
									link: true,
									referenceCreation: {
										enabled: true,
										form: 'formBusinessPolicyActionMessage',
										repository: 'repoBusinessPolicyActionMessage',
										field: 'actionMessageId',
										referenceType: 'BusinessPolicyActionMessage',
									},
								},
							],
						},
						{
							formFields: [
								{
									value: 'alertLevel',
									text: 'Alert Level',
									type: 'list',
									listName: 'BusinessPolicyActionAlertLevel',
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formBusinessRuleActionCharacteristicRequires: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'characteristicId',
									text: 'Product Offering Characteristic',
									type: 'reference',
									referenceType: 'ProductOfferingCharacteristic',
									referenceRepositoryName: 'repoProductOfferingCharacteristic',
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
									value: 'actionMessageId',
									text: 'Action Message',
									type: 'reference',
									referenceRepositoryName: 'repoBusinessPolicyActionMessage',
									referenceType: 'BusinessPolicyActionMessage',
									vee: 'required',
									link: true,
									referenceCreation: {
										enabled: true,
										form: 'formBusinessPolicyActionMessage',
										repository: 'repoBusinessPolicyActionMessage',
										field: 'actionMessageId',
										referenceType: 'BusinessPolicyActionMessage',
									},
								},
							],
						},
						{
							formFields: [
								{
									value: 'alertLevel',
									text: 'Alert Level',
									type: 'list',
									listName: 'BusinessPolicyActionAlertLevel',
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formBusinessRuleActionCharacteristicSetValue: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'characteristicId',
									text: 'Product Offering Characteristic',
									type: 'reference',
									referenceType: 'ProductOfferingCharacteristic',
									referenceRepositoryName: 'repoProductOfferingCharacteristic',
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
									value: 'characteristicValueId',
									text: 'Characteristic Value',
									type: 'custom',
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
									value: 'characteristicValueText',
									text: 'Characteristic Value Text',
									type: 'custom',
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersBusinessPolicyAction: {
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
					linkRouteName: 'rule-action',
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'policyActionType',
					text: 'Policy Action Type',
					align: 'left',
					type: 'list',
					listName: 'BusinessPolicyActionType',
					display: true,
				},
				{
					value: 'scope',
					text: 'Scope',
					type: 'list',
					listName: 'BusinessPolicyRuleConditionScope',
					display: true,
					align: 'left',
				},
				{
					value: 'actionMessageName',
					text: 'Action Message',
					type: 'custom',
					align: 'left',
					display: true,
					sortable: false,
				},
				{
					value: 'action',
					text: 'Action Parameter',
					type: 'custom',
					align: 'left',
					display: true,
					sortable: false,
				},
				{
					value: 'actionMessageId',
					text: 'Action Message Id',
					type: 'id',
					align: 'left',
					display: false,
				},
				{
					value: 'alertLevel',
					text: 'Alert Level',
					type: 'list',
					listName: 'BusinessPolicyActionAlertLevel',
					align: 'left',
					display: true,
				},
				{
					value: 'characteristicId',
					text: 'Product Offering Characteristic',
					type: 'reference',
					referenceType: 'ProductOfferingCharacteristic',
					referenceRepositoryName: 'repoProductOfferingCharacteristic',
					align: 'left',
					display: false,
				},
				{
					value: 'characteristicValueId',
					text: 'Characteristic Value',
					type: 'reference',
					referenceType: 'ProductOfferingCharacteristicValue',
					referenceRepositoryName: 'repoProductOfferingCharacteristicValue',
					link: true,
					align: 'left',
					display: false,
				},
				{
					value: 'characteristicValueText',
					text: 'Characteristic Value Text',
					type: 'custom',
					align: 'left',
					display: false,
				},
				{
					value: 'productCatalogId',
					text: 'Product Catalog Id',
					type: 'id',
					align: 'left',
					display: false,
				},
				{
					value: 'productOfferingIds',
					text: 'Product Offering Ids',
					multiple: true,
					type: 'id',
					align: 'left',
					display: false,
				},
				{
					value: 'hierarchicalCategoryId',
					text: 'Hierarchical Category Id',
					type: 'id',
					align: 'left',
					display: false,
				},
				{
					value: 'technicalCategoryId',
					text: 'Technical Category Id',
					type: 'id',
					align: 'left',
					display: false,
				},
				{
					value: 'customAction',
					text: 'Custom Action',
					type: 'text',
					align: 'left',
					display: true,
				},
			],
		},
		headersBusinessPolicyActionSimple: {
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
					linkRouteName: 'rule-action',
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'policyActionType',
					text: 'Policy Action Type',
					align: 'left',
					type: 'list',
					listName: 'BusinessPolicyActionType',
					display: true,
				},
				{
					value: 'scope',
					text: 'Scope',
					type: 'list',
					listName: 'BusinessPolicyRuleConditionScope',
					display: true,
					align: 'left',
				},
				{
					value: 'actionMessageId',
					text: 'Action Message Id',
					type: 'id',
					align: 'left',
					display: false,
				},
				{
					value: 'alertLevel',
					text: 'Alert Level',
					type: 'list',
					listName: 'BusinessPolicyActionAlertLevel',
					align: 'left',
					display: true,
				},
				{
					value: 'characteristicId',
					text: 'Product Offering Characteristic',
					type: 'reference',
					referenceType: 'ProductOfferingCharacteristic',
					referenceRepositoryName: 'repoProductOfferingCharacteristic',
					align: 'left',
					display: false,
				},
				{
					value: 'characteristicValueId',
					text: 'Characteristic Value',
					type: 'reference',
					referenceType: 'ProductOfferingCharacteristicValue',
					referenceRepositoryName: 'repoProductOfferingCharacteristicValue',
					link: true,
					align: 'left',
					display: false,
				},
				{
					value: 'characteristicValueText',
					text: 'Characteristic Value Text',
					type: 'custom',
					align: 'left',
					display: false,
				},
				{
					value: 'productCatalogId',
					text: 'Product Catalog Id',
					type: 'id',
					align: 'left',
					display: false,
				},
				{
					value: 'productOfferingIds',
					text: 'Product Offering Ids',
					multiple: true,
					type: 'id',
					align: 'left',
					display: false,
				},
				{
					value: 'hierarchicalCategoryId',
					text: 'Hierarchical Category Id',
					type: 'id',
					align: 'left',
					display: false,
				},
				{
					value: 'technicalCategoryId',
					text: 'Technical Category Id',
					type: 'id',
					align: 'left',
					display: false,
				},
				{
					value: 'customAction',
					text: 'Custom Action',
					type: 'text',
					align: 'left',
					display: true,
				},
			],
		},
	},
	entityListConfiguration: {
		listBusinessPolicyAction: {
			query: {
				entityQuery: 'businessPolicyAction',
				entityHeaders: 'headersBusinessPolicyAction',
				hasParent: false,
				excludeFields: ['actionMessageName', 'action'],
				children: [
					{
						entityQuery: 'productOffering',
						entityHeaders: 'headersProductOffering',
						entityHeadersPrefix: 'Product Offering',
						showFields: [],
						filterFields: [],
						entityField: true,
						link: true,
					},
					{
						entityQuery: 'actionMessage',
						entityHeaders: 'headersBusinessPolicyActionMessage',
						entityHeadersPrefix: 'Action Message',
						showFields: [],
						filterFields: [],
						entityField: true,
					},
				],
			},
		},
	},
};
