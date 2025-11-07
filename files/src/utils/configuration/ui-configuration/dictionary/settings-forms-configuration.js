export default {
	entityForms: {
		environment: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'name',
									text: 'Name',
									type: 'text-input',
									vee: 'required|alpha_dash',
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
									value: 'type',
									text: 'Environment Type',
									type: 'list',
									listName: 'environmentType',
									vee: 'required',
									defaultValue: 'catalogRuntime',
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
									value: 'publicGateway',
									text: 'Public Gateway URL',
									type: 'text-input',
									vee: 'mandatoryIfValueIs:@type,catalogRuntime',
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
									value: 'privateGateway',
									text: 'Private Gateway URL',
									type: 'text-input',

									vee: 'mandatoryIfValueIsNotIn:@type,contentHubEnvironment',

									tooltipMessageCode: 'environment.privateGateway',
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
									value: 'tenantName',
									text: 'Tenant Name',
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
									value: 'runtimeCatalogEndpoint',
									text: 'Endpoint',
									type: 'text-input',
									defaultValue: '/catalog-service/v2/reload-catalog',
									vee: 'mandatoryIfValueIs:@type,catalogRuntime',
									//	tooltipMessageCode: 'environment.endpoint',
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
									value: 'isActive',
									text: 'Active',
									type: 'checkbox',
									defaultValue: true,
								},
							],
						},
						/*{

							formFields: [
								{
									value: 'isBillingSync',
									text: 'Billing Sync',
									type: 'checkbox',
									defaultValue: false,
								},
							],
						},*/
					],
				},
			],
		},
		catalogValidation: {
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
									vee: 'required|alpha_dash',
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
									value: 'implementationName',
									text: 'Implementation Name',
									type: 'text-input',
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
									value: 'submodule',
									text: 'Module',
									type: 'text-input',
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
									value: 'isEnabled',
									text: 'Enabled',
									type: 'checkbox',
									defaultValue: true,
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersEnvironment: [
			{
				value: 'name',
				text: 'Name',
				align: 'left',
				type: 'text',
				display: true,
				link: true,
				linkTypeOverride: 'ConfigurationEnvironment',
			},
			{
				value: 'type',
				text: 'Environment Type',
				type: 'list',
				listName: 'environmentType',
				align: 'left',
				display: true,
			},
			{
				value: 'publicGateway',
				text: 'Public Gateway URL',
				align: 'left',
				display: true,
			},
			{
				value: 'privateGateway',
				text: 'Private Gateway URL',
				align: 'left',
				display: true,
			},
			{
				value: 'tenantName',
				text: 'Tenant Name',
				align: 'left',
				display: true,
			},
			{
				value: 'runtimeCatalogEndpoint',
				text: 'Endpoint',
				align: 'left',
				display: true,
			},
			{
				value: 'isActive',
				text: 'Active',
				align: 'center',
				type: 'bool',
				display: true,
				sortable: true,
			},
			{
				value: 'isBillingSync',
				text: 'Billing Sync',
				align: 'center',
				type: 'bool',
				display: false,
				sortable: true,
			},
			{
				value: 'createdTimestamp',
				text: 'Created Timestamp',
				type: 'datetime',
				align: 'left',
				display: false,
			},
			{
				value: 'updatedTimestamp',
				text: 'Updated Timestamp',
				type: 'datetime',
				align: 'left',
				display: false,
			},
			{
				value: 'createdUser',
				text: 'Created by',
				align: 'left',
				display: false,
				sortable: false,
			},
			{
				value: 'createdUserId',
				text: 'Created by user id',
				align: 'left',
				display: false,
				sortable: false,
			},
			{
				value: 'updatedUser',
				text: 'Updated by',
				align: 'left',
				display: false,
				sortable: false,
			},
			{
				value: 'updatedUserId',
				text: 'Updated by user id',
				align: 'left',
				display: false,
				sortable: false,
			},
		],
		headersValidation: [
			{
				value: 'name',
				text: 'Name',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				type: 'text',
				display: true,
				dialogView: true,
			},
			{
				value: 'implementationName',
				text: 'Implementation Name',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'submodule',
				text: 'Module',
				type: 'text',
				align: 'left',
				display: true,
			},
			{
				value: 'isEnabled',
				text: 'Enabled',
				type: 'bool',
				align: 'center',
				display: true,
				sortable: true,
			},
			{
				value: 'createdTimestamp',
				text: 'Created Timestamp',
				type: 'datetime',
				align: 'left',
				display: false,
			},
			{
				value: 'updatedTimestamp',
				text: 'Updated Timestamp',
				type: 'datetime',
				align: 'left',
				display: false,
			},
			{
				value: 'createdUser',
				text: 'Created by',
				align: 'left',
				display: false,
				sortable: false,
			},
			{
				value: 'createdUserId',
				text: 'Created by user id',
				align: 'left',
				display: false,
				sortable: false,
			},
			{
				value: 'updatedUser',
				text: 'Updated by',
				align: 'left',
				display: false,
				sortable: false,
			},
			{
				value: 'updatedUserId',
				text: 'Updated by user id',
				align: 'left',
				display: false,
				sortable: false,
			},
		],
		headersFeatureConfiguration: [
			{
				value: 'name',
				text: 'Feature',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'isEnabled',
				text: 'Enabled',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: true,
				type: 'text',
			},
		],
		headersEntityTypeList: [
			{
				value: 'tableName',
				text: 'Table Name',
				align: 'left',
				display: false,
			},
			{
				value: 'businessType',
				text: 'Entity Type',
				align: 'left',
				display: true,
			},
			{
				value: 'type',
				text: 'Versioning Type',
				align: 'left',
				display: true,
			},
		],
		headersRuntimeCatalogActualizationStatus: [
			{
				value: 'serviceName',
				text: 'Service Name',
				display: true,
			},
			{
				value: 'podName',
				text: 'Pod Name',
				display: true,
			},
			{
				value: 'productOfferingCatalogVersion',
				text: 'Catalog Version',
				display: true,
			},
			{
				value: 'productOfferingCatalogLoadDate',
				text: 'Catalog Reload Date',
				display: true,
			},
		],
		headersRuntimeCatalogErrors: [
			{
				value: 'id',
				text: 'Id',
				type: 'custom',
				display: true,
			},
			{
				value: 'type',
				text: 'Type',
				display: true,
				type: 'custom',
			},
			{
				value: 'recordEntries',
				text: 'Errors',
				display: true,
				type: 'custom',
			},
		],
		headersRuntimeCatalogStatus: [
			{
				value: 'syncStatus',
				text: 'Sync Status',
				display: true,
				type: 'custom',
			},
			{
				value: 'currentDate',
				text: "Current Environment's Date",
				display: true,
				type: 'date',
			},
			{
				value: 'productMetaInfo.version',
				text: 'Product Catalog / Version',
				display: true,
			},
			{
				value: 'productMetaInfo.loadTime',
				text: 'Product Catalog / Loaded At',
				display: true,
				type: 'date',
			},
			{
				value: 'productMetaInfo.distributionInfo.masterRevisionId',
				text: 'Product Catalog / Master Revision',
				display: true,
			},
			{
				value: 'productMetaInfo.distributionInfo.mergedBranchId',
				text: 'Product Catalog / Branch',
				display: true,
				type: 'reference',
				referenceRepositoryName: 'repoBranch',
				referenceType: 'Branch',
				link: true,
			},
			{
				value: 'marketingMetaInfo.version',
				text: 'Marketing Catalog / Version',
				display: true,
			},
			{
				value: 'marketingMetaInfo.loadTime',
				text: 'Marketing Catalog / Loaded At',
				display: true,
				type: 'dateTime',
			},
			{
				value: 'marketingMetaInfo.distributionInfo.masterRevisionId',
				text: 'Marketing Catalog / Master Revision',
				display: true,
			},
			{
				value: 'marketingMetaInfo.distributionInfo.mergedBranchId',
				text: 'Marketing Catalog / Branch',
				display: true,
				type: 'reference',
				referenceRepositoryName: 'repoBranch',
				referenceType: 'Branch',
				link: true,
			},
		],
	},
};
