export default {
	entityForms: {
		formProductOfferingCharacteristic: {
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
									value: 'valueType',
									text: 'Value Type',
									type: 'list',
									listName: 'ProductOfferingCharacteristicDataType',
									defaultValue: 'TEXT',
									vee: 'required',
									notEditable: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'valueUnits',
									text: 'Value Units',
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
									value: 'businessType',
									text: 'Business Type',
									type: 'list',
									listName: 'ProductOfferingCharacteristicBusinessType',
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
									value: 'isIndexing',
									text: 'Indexing in Install Base',
									type: 'checkbox',
									defaultValue: false,
								},
							],
						},
						{
							formFields: [
								{
									value: 'isList',
									text: 'List Value',
									type: 'checkbox',
									defaultValue: false,
									vee: 'required',
									notEditable: true,
									disableIf: 'businessType == SALE_TYPE || valueType == REFERENCE',
									nullifyIf: 'businessType == SALE_TYPE || valueType == REFERENCE',
								},
							],
						},
					],
				},
				{
					title: 'Mask',
					collapse: true,
					formRowCols: [
						{
							name: 'Col 1',

							formFields: [
								{
									value: 'mask',
									text: 'Mask',
									type: 'text-input',
									info: '04__Product_Offering_Templates/2__Product_Offering_Characteristics/product-offering-characteristics',
									tooltipMessageCode: 'formProductOfferingCharacteristic.mask',
									disableIf: 'isList == true',
									nullifyIf: 'isList == true',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					title: 'Advanced',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'attributeId',
									text: 'Product Characteristic',
									type: 'reference',
									referenceName: 'productSpecificationCharacteristic',
									referenceRepositoryName: 'repoProductCharacteristicSpecification',
									referenceType: 'ProductCharacteristicSpecification',
									filterExpression: 'behavior!=technical',
									//type: 'text-input',
								},
							],
						},
						{
							formFields: [
								{
									value: 'staticConfiguration',
									text: 'Static Configuration',
									type: 'list',
									listName: 'ProductOfferingCharacteristicStaticConfigType',
								},
							],
						},
					],
				},
				{
					title: 'External',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'externalId',
									text: 'External Id',
									type: 'text-input',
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
		formProductOfferingCharacteristicValue: {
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
									value: 'productOfferingCharacteristicId',
									text: 'Characteristic',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingCharacteristicValue',
									referenceType: 'ProductOfferingCharacteristicValue',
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
									value: 'value',
									text: 'Value',
									type: 'text-input',
									vee: 'required',
									pickFromName: true,
								},
							],
						},
					],
				},
				{
					title: 'ADVANCED - USER INTERFACE',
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
		formProductOfferingCharacteristicNumericValue: {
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
									value: 'value',
									text: 'Value',
									type: 'number-input',
									vee: 'required',
									pickFromName: true,
								},
							],
						},
					],
				},
				{
					title: 'ADVANCED - USER INTERFACE',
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
		formProductOfferingCharacteristicNumericValueInteger: {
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
									value: 'value',
									text: 'Value',
									type: 'number-input',
									vee: 'required|integer',
									pickFromName: true,
								},
							],
						},
					],
				},
				{
					title: 'ADVANCED - USER INTERFACE',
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
		formProductOfferingCharacteristicValueSaleType: {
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
									pickNameFromReference: 'tangibleProductSaleTypes',
									pickNameFromReferenceType: 'store',
									pickNameFromReferenceField: 'tangibleProductSaleTypeId',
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
									value: 'tangibleProductSaleTypeId',
									text: 'Sale Type',
									type: 'custom',
									vee: 'required',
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
	},
	entityTableHeaders: {
		headersProductOfferingCharacteristic: {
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
					linkRouteName: 'product-offering-characteristic',
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'valueType',
					text: 'Value Type',
					type: 'list',
					listName: 'ProductOfferingCharacteristicDataType',
					align: 'left',
					display: true,
				},
				{
					value: 'valueUnits',
					text: 'Value Units',
					type: 'text',
					align: 'left',
					display: false,
				},
				{
					value: 'businessType',
					text: 'Business Type',
					type: 'list',
					listName: 'ProductOfferingCharacteristicBusinessType',
					align: 'left',
					display: true,
				},
				{
					value: 'isIndexing',
					text: 'Indexing in Install Base',
					type: 'bool',
					align: 'left',
					display: false,
				},
				{
					value: 'isList',
					text: 'List Value',
					type: 'bool',
					align: 'left',
					display: true,
				},
				{
					value: 'mask',
					text: 'Mask',
					type: 'text',
					align: 'left',
					display: false,
				},
				{
					value: 'attributeId',
					text: 'Product Characteristic',
					align: 'left',
					display: false,
					type: 'reference',
					referenceRepositoryName: 'repoProductCharacteristicSpecification',
					referenceType: 'ProductCharacteristicSpecification',
				},
				{
					value: 'staticConfiguration',
					text: 'Static Configuration',
					type: 'list',
					listName: 'ProductOfferingCharacteristicStaticConfigType',
					align: 'left',
					display: false,
				},
				{
					value: 'externalId',
					text: 'External Id',
					align: 'left',
					display: false,
					type: 'text',
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					display: false,
					type: 'text',
				},
			],
		},
		headersProductOfferingCharacteristicValue: {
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
					display: true,
					type: 'text',
				},
				{
					value: 'value',
					text: 'Value',
					align: 'left',
					display: true,
				},
				{
					value: 'defaultDisplayOrder',
					text: 'Default Display Order',
					align: 'left',
					display: true,
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					display: false,
					type: 'text',
				},
			],
		},
		headersProductOfferingCharacteristicValueSaleType: {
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
					display: true,
					type: 'text',
				},
				{
					value: 'tangibleProductSaleTypeId',
					text: 'Sale Type',
					align: 'left',
					display: true,
					type: 'reference',
					referenceType: 'TangibleProductSaleType',
					referenceRepositoryName: 'repoTangibleProductSaleType',
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					display: false,
					type: 'text',
				},
			],
		},
	},
	entityListConfiguration: {
		listProductOfferingCharacteristicInvolvementDetails: {
			query: {
				entityQuery: 'productOfferingCharacteristicInvolvement',
				entityHeaders: 'headersProdOfferingCharInvolvement',
				hasParent: false,
				entityHeadersPrefix: 'Involvement',
				filterFields: [
					'name',
					'resourcePoolSpecificationId',
					'isPriceImpacting',
					'isMandatory',
					'isModifiable',
					'isVisible',
				],
				children: [
					{
						entityQuery: 'defaultValue',
						hasParent: false,
						entityHeadersPrefix: 'Involvement Default Value',
						showFields: ['name'],
						filterFields: ['name'],
						entityField: true,
						entityIdKey: 'id',
						multiple: true,
					},
					{
						entityQuery: 'availableValues',
						// entityHeaders: 'headersAvailableValue',
						hasParent: false,
						entityHeadersPrefix: 'Involvement Available Values',
						showFields: [],
						filterFields: [],
						entityField: true,
						entityIdKey: 'value[0].id',
						entityNameKey: 'value[0].name',
						multiple: true,
						nestedProperty: {
							value: ['id', 'name'],
						},
					},
					{
						entityQuery: 'productOfferingTemplate',
						entityHeaders: 'headersProductOfferingTemplate',
						hasParent: false,
						entityHeadersPrefix: 'Template',
						showFields: ['name'],
						filterFields: ['name'],
						children: [
							{
								entityQuery: 'productOffering',
								hasParent: false,
								entityHeadersPrefix: 'Offering',
								showFields: ['name'],
								filterFields: ['name'],
								multiple: true,
								entityField: true,
								entityIdKey: 'id',
								link: true,
							},
						],
					},
				],
			},
		},
	},
};
