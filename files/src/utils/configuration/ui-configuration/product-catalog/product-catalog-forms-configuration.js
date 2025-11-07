export default {
	entityForms: {
		formProductCatalog: {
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
									value: 'tags',
									type: 'tags',
									text: 'Tags',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'isForBundleOnly',
									text: 'Only For Bundles ',
									type: 'checkbox',
									defaultValue: false,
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
									value: 'productCatalogSpecificationId',
									text: 'Product Catalog Specification',
									type: 'reference',
									referenceRepositoryName: 'repoProductCatalogSpecification',
									referenceType: 'ProductCatalogSpecification',
									referenceName: 'productCatalogSpecification',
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
									vee: 'min_value:0',
									editableIfActive: true,
									defaultValue: 0,
								},
							],
						},
						{
							formFields: [
								{
									value: 'isHidden',
									text: 'Hidden',
									type: 'checkbox',
									defaultValue: false,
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
		formProductCatalogSpecification: {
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
								},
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
		formProdCatProdOfferBulkAdding: {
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
									value: 'productCatalogId',
									text: 'Product Catalog',
									type: 'reference',
									referenceType: 'ProductCatalog',
									referenceRepositoryName: 'repoProductCatalog',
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
									value: 'productOfferingId',
									text: 'Saleable Standalone Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTLO',
									referenceType: 'ProductOffering',
									vee: 'required',
									multiple: true,
									notEditable: true,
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
			],
		},
		formProdCatProdOffer: {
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
									value: 'productCatalogId',
									text: 'Product Catalog',
									type: 'reference',
									referenceType: 'ProductCatalog',
									referenceRepositoryName: 'repoProductCatalog',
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
									value: 'productOfferingId',
									text: 'Saleable Standalone Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTLO',
									referenceType: 'ProductOffering',
									vee: 'required',
									notEditable: true,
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
			],
		},
		formProdCatBundledOffer: {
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
									notEditable: true,
									vee: 'required',
									filterExpression: 'isForBundleOnly==true',
									tooltipMessageCode: 'formProdCatToBundledOffer.prodCatalogId',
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
			],
		},
		formProdCatBundledOfferBulkAdding: {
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
									notEditable: true,
									vee: 'required',
									filterExpression: 'isForBundleOnly==true',
									tooltipMessageCode: 'formProdCatToBundledOffer.prodCatalogId',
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
									multiple: true,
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
			],
		},
		formProductCatalogRelation: {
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
									value: 'parentProdCatalogId',
									text: 'Parent Product Catalog',
									type: 'reference',
									referenceType: 'ProductCatalog',
									referenceRepositoryName: 'repoProductCatalog',
									notEditable: true,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'childProdCatalogId',
									text: 'Child Product Catalog',
									type: 'reference',
									referenceRepositoryName: 'repoProductCatalog',
									referenceType: 'ProductCatalog',
									filterExpression: 'isForBundleOnly==false',
									notEditable: true,
									vee: 'required',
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
									vee: 'min_value:0',
									editableIfActive: true,
									defaultValue: 0,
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
		formProductCatalogCharacteristicInvolvement: {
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
									value: 'productCatalogId',
									text: 'Product Catalog',
									type: 'reference',
									referenceType: 'ProductCatalog',
									referenceRepositoryName: 'repoProductCatalog',
									notEditable: true,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'characteristicId',
									text: 'Characteristic',
									type: 'reference',
									referenceType: 'ProductOfferingCharacteristic',
									referenceRepositoryName: 'repoProductOfferingCharacteristic',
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
									type: 'number-input',
									editableIfActive: true,
									vee: 'min_value:0',
								},
							],
						},
						{
							formFields: [
								{
									value: 'groupName',
									text: 'Group Name',
									type: 'text-input',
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
									value: 'uiSelectorType',
									text: 'UI Selector Type',
									type: 'list',
									listName: 'ProductCatalogCharacteristicInvolvementUIType',
									editableIfActive: true,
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
		formProductCatalogConstraint: {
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
									value: 'productCatalogId',
									text: 'Product Catalog',
									type: 'reference',
									referenceType: 'ProductCatalog',
									referenceRepositoryName: 'repoProductCatalog',
									notEditable: true,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'scope',
									text: 'Scope',
									type: 'list',
									listName: 'ProductCatalogConstraintScope',
									defaultValue: 'QUOTE',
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
									value: 'offeringsMin',
									text: 'Offerings Min',
									type: 'number-input',
									defaultValue: 0,
									vee: 'required|min_value:0',
								},
							],
						},
						{
							formFields: [
								{
									value: 'offeringsMax',
									text: 'Offerings Max',
									type: 'number-input',
									vee: 'min_value:0',
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersProductCatalog: {
			enableExtendedParameters: true,
			enableLocalization: true,
			enableInlineEditing: true,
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
					linkRouteName: 'product-catalog',
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'defaultDisplayOrder',
					text: 'Default Display Order',
					align: 'center',
					type: 'number',
					isInlineEdit: true,
					vee: 'min_value:0',
					display: true,
				},
				{
					value: 'tags',
					text: 'Tags',
					align: 'left',
					type: 'tags',
					display: true,
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'productCatalogSpecificationId',
					text: 'Product Catalog Specification',
					type: 'reference',
					referenceName: 'repoProductCatalogSpecification',
					referenceType: 'ProductCatalogSpecification',
					link: true,
					linkRouteName: 'product-catalog-specification',
					align: 'left',
					display: false,
				},
				{
					value: 'isForBundleOnly',
					text: 'Only For Bundles ',
					type: 'bool',
					align: 'left',
					display: true,
				},
				{
					value: 'isHidden',
					text: 'Hidden',
					type: 'bool',
					align: 'left',
					display: true,
				},
			],
		},
		headersProductCatalogOfferingWizard: {
			enableInlineEditing: false,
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
					linkRouteName: 'product-catalog',
				},
			],
		},
		headersProductCatalogSpecification: [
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
				linkRouteName: 'product-catalog-specification',
			},
			{
				value: 'displayName',
				text: 'Display Name',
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
			},
		],
		headersProdCatProdOffer: {
			enableInlineEditing: true,
			enableExtendedParameters: true,
			enableBulkRemoval: true,
			headers: [
				{
					value: 'id',
					text: 'Id',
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
					value: 'defaultDisplayOrder',
					text: 'Default Display Order',
					align: 'left',
					display: true,
					isInlineEdit: true,
					vee: 'min_value:0',
					inlineEditParentKey: 'productCatalogId',
					type: 'number',
				},
			],
		},
		headersProdCatBundledOffer: {
			enableInlineEditing: true,
			enableExtendedParameters: true,
			enableBulkRemoval: true,
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'prodCatalogId',
					text: 'Product Catalog',
					type: 'reference',
					referenceType: 'ProductCatalog',
					referenceRepositoryName: 'repoProductCatalog',
					link: true,
					linkRouteName: 'product-catalog',
					align: 'left',
					display: true,
				},
				{
					value: 'defaultDisplayOrder',
					text: 'Default Display Order',
					align: 'left',
					display: true,
					type: 'number',
					isInlineEdit: true,
					vee: 'min_value:0',
					inlineEditParentKey: 'productCatalogId',
				},
				{
					value: 'softBundledOfferingId',
					text: 'Bundle Id',
					align: 'left',
					display: false,
					type: 'id',
				},
			],
		},
		headersProductCatalogRelation: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'parentProdCatalogId',
				text: 'Parent Product Catalog',
				type: 'reference',
				referenceType: 'ProductCatalog',
				referenceRepositoryName: 'repoProductCatalog',
				align: 'left',
				display: true,
				link: true,
				linkRouteName: 'product-catalog',
			},
			{
				value: 'childProdCatalogId',
				text: 'Child Product Catalog',
				type: 'reference',
				referenceType: 'ProductCatalog',
				referenceRepositoryName: 'repoProductCatalog',
				align: 'left',
				display: true,
				link: true,
				linkRouteName: 'product-catalog',
			},
			{
				value: 'defaultDisplayOrder',
				text: 'Default Display Order',
				align: 'center',
				display: true,
			},
		],
		headersProductCatalogParentRelation: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'parentProdCatalogId',
				text: 'Parent Product Catalog',
				type: 'reference',
				referenceType: 'ProductCatalog',
				referenceRepositoryName: 'repoProductCatalog',
				align: 'left',
				display: true,
				link: true,
				linkRouteName: 'product-catalog',
			},
			{
				value: 'childProdCatalogId',
				text: 'Child Product Catalog',
				type: 'reference',
				referenceType: 'ProductCatalog',
				referenceRepositoryName: 'repoProductCatalog',
				align: 'left',
				display: true,
				link: true,
				linkRouteName: 'product-catalog',
			},
			{
				value: 'defaultDisplayOrder',
				text: 'Default Display Order',
				align: 'center',
				display: true,
			},
		],
		headersProductCatalogCharacteristicInvolvement: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'characteristicId',
				text: 'Characteristic Name',
				type: 'reference',
				referenceType: 'ProductOfferingCharacteristic',
				referenceRepositoryName: 'repoProductOfferingCharacteristic',
				link: true,
				linkRouteName: 'product-offering-characteristic',
				display: true,
			},
			{
				value: 'defaultDisplayOrder',
				text: 'Default Display Order',
				type: 'number',
				align: 'left',
				display: true,
			},
			{
				value: 'groupName',
				text: 'Group Name',
				type: 'text',
				align: 'left',
				display: true,
			},
			{
				value: 'uiSelectorType',
				text: 'UI Selector Type',
				type: 'list',
				listName: 'ProductCatalogCharacteristicInvolvementUIType',
				align: 'left',
				display: false,
			},
		],
		headersProductCatalogConstraint: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'scope',
				text: 'Scope',
				type: 'list',
				listName: 'ProductCatalogConstraintScope',
				align: 'left',
				display: true,
			},
			{
				value: 'offeringsMin',
				text: 'Offerings Min',
				align: 'center',
				display: true,
			},
			{
				value: 'offeringsMax',
				text: 'Offerings Max',
				align: 'center',
				display: true,
			},
		],
	},
	entityListConfiguration: {
		listProdCatProdOffer: {
			query: {
				entityQuery: 'prodCatParentProdOfferingChild',
				entityHeaders: 'headersProdCatProdOffer',
				hasParent: true,
				children: [
					{
						entityQuery: 'productOffering',
						entityHeaders: 'headersProductOffering',
						entityHeadersPrefix: 'Product Offering',
						showFields: ['name', 'displayName', 'createdTimestamp'],
						filterFields: ['name', 'displayName', 'createdTimestamp'],
						children: [
							{
								entityQuery: 'productOfferingTemplate',
								entityHeaders: 'headersProductOfferingTemplate',
								entityHeadersPrefix: 'Product Offering Template',
								showFields: ['name'],
								filterFields: ['name', 'isActive', 'isSaleableStandAlone'],
								hasParent: false,
							},
						],
					},
				],
			},
		},
		listProdCatBundledOffer: {
			query: {
				entityQuery: 'prodCatBundledOffer',
				entityHeaders: 'headersProdCatBundledOffer',
				hasParent: true,
				children: [
					{
						entityQuery: 'softBundledOffering',
						entityHeaders: 'headersSoftBundledOffering',
						entityHeadersPrefix: 'Bundle',
						showFields: ['name', 'displayName'],
						filterFields: ['name', 'displayName'],
						hasParent: false,
					},
				],
			},
		},
	},
};
