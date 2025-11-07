export default {
	entityForms: {
		formMarketingEnrichmentContainer: {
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
									link: true,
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
					formRowCols: [
						{
							formFields: [
								{
									value: 'mcEnrichmentSpecId',
									text: 'Enrichment Specification',
									type: 'reference',
									referenceName: 'enrichmentSpec',
									referenceRepositoryName: 'repoMarketingEnrichmentSpec',
									referenceType: 'MarketingEnrichmentSpec',
									notEditable: true,
									display: true,
									vee: 'required',
									link: true,
									linkRouteName: 'marketing-enrichment-component-spec',
								},
							],
						},
						{
							formFields: [
								{
									value: 'parentContainerId',
									text: 'Parent Enrichment Container',
									type: 'reference',
									referenceName: 'enrichmentContainer',
									//	referenceRepositoryName: 'repoMarketingEnrichmentContainer',
									referenceRepositoryName: 'repoMarketingEnrichmentSpecEnrichmentContainer',
									subResourceParentKey: 'mcEnrichmentSpecId',
									link: true,
									linkRouteName: 'marketing-enrichment-container',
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
									vee: 'required',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'staticEnrichmentValues',
									text: 'Static Enrichment Data',
									type: 'json',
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
									value: 'referenceType',
									text: 'Reference',
									type: 'toggle',
									referenceGroupSelector: true,
									referenceGroup: 'referenceType',
									referenceGroupSelectorValue: 'referenceId',
									values: [
										{
											value: 'ProductOffering',
											text: 'Product Offering',
										},
										{
											value: 'SoftBundledOffering',
											text: 'Bundle',
										},
										{
											value: 'TangibleProduct',
											text: 'Tangible Product',
										},
										{
											value: 'ProductCatalog',
											text: 'Product Catalog',
										},
										{
											value: 'Promotion',
											text: 'Promotion',
										},
									],
									defaultValue: 'ProductOffering',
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
									value: 'referenceId',
									text: 'Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									pickTypeFrom: 'referenceType',
									referenceName: 'productOffering',
									linkRouteName: 'product-offering',
									referenceGroup: 'referenceType',
									referenceGroupItem: 'ProductOffering',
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
									value: 'referenceId',
									text: 'Bundle',
									type: 'reference',
									referenceRepositoryName: 'repoSoftBundledOffering',
									referenceType: 'SoftBundledOffering',
									pickTypeFrom: 'referenceType',
									linkRouteName: 'soft-bundled-offering',
									referenceGroup: 'referenceType',
									referenceGroupItem: 'SoftBundledOffering',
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
									value: 'referenceId',
									text: 'Tangible Product',
									type: 'reference',
									referenceRepositoryName: 'repoTangibleProduct',
									referenceType: 'TangibleProduct',
									referenceName: 'tangibleProduct',
									linkRouteName: 'tangible-product',
									pickTypeFrom: 'referenceType',
									referenceGroup: 'referenceType',
									referenceGroupItem: 'TangibleProduct',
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
									value: 'referenceId',
									text: 'Product Catalog',
									type: 'reference',
									referenceType: 'ProductCatalog',
									referenceRepositoryName: 'repoProductCatalog',
									pickTypeFrom: 'referenceType',
									linkRouteName: 'product-catalog',
									referenceGroup: 'referenceType',
									referenceGroupItem: 'ProductCatalog',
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
									value: 'referenceId',
									text: 'Promotion',
									type: 'reference',
									referenceRepositoryName: 'repoPromotion',
									referenceType: 'Promotion',
									pickTypeFrom: 'referenceType',
									linkRouteName: 'promotion',
									referenceGroup: 'referenceType',
									referenceGroupItem: 'Promotion',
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
		formMarketingEnrichmentContainerWrapper: {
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
					formRowCols: [
						{
							formFields: [
								{
									value: 'mcEnrichmentContainerId',
									text: 'Enrichment Container',
									type: 'reference',
									referenceName: 'enrichmentContainer',
									referenceRepositoryName: 'repoMarketingEnrichmentContainer',
									referenceType: 'MarketingEnrichmentContainer',
									display: true,
									vee: 'required',
									link: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'channelApplications',
									text: 'Channel Applications',
									type: 'list',
									listName: 'MarketingEnrichmentContainerWrapperChannelApplication',
									multiple: true,
									array: true,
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
									value: 'isDefault',
									text: 'Default',
									type: 'checkbox',
									display: true,
									vee: 'required',
									defaultValue: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'isActive',
									text: 'Active',
									type: 'checkbox',
									defaultValue: true,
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
									value: 'mcEnrichmentValues',
									text: 'Enrichment Content',
									type: 'json',
									vee: 'required',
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
		formMarketingEnrichmentSpec: {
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
		formMarketingEnrichmentSpecAttrUse: {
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
									value: 'mcEnrichmentSpecId',
									text: 'Enrichment Specification',
									type: 'text-input',
									vee: 'required',
									notEditable: true,
									hidden: true,
								},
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
									vee: 'required',
									pickFromName: true,
									editableIfActive: true,
								},
								{
									value: 'enrichmentAttrSpec',
									text: 'Attribute Specification',
									type: 'list',
									listName: 'MarketingAttributeSpecType',
									vee: 'required',
								},
								{
									value: 'groupName',
									text: 'Group Name',
									type: 'text-input',
								},
								{
									value: 'enrichmentAttrListName',
									text: 'Attribute Specification List',
									type: 'list',
									listName: '__lists__',
									vee: 'mandatoryIfValueIs:@enrichmentAttrSpec,LIST',
									disableIf: 'enrichmentAttrSpec != LIST',
									nullifyIf: 'enrichmentAttrSpec != LIST',
								},
							],
						},
					],
				},
			],
		},
		formMarketingEnrichmentSpecComponentUse: {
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
									value: 'mcEnrichmentSpecId',
									text: 'Enrichment Specification',
									type: 'text-input',
									vee: 'required',
									notEditable: true,
									hidden: true,
								},
								{
									value: 'mcEnrichmentComponentSpecId',
									text: 'Component Spec',
									align: 'left',
									type: 'reference',
									referenceName: 'enrichmentComponentSpec',
									referenceRepositoryName: 'repoMarketingEnrichmentComponentSpec',
									referenceType: 'MarketingEnrichmentComponentSpec',
									display: true,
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
									value: 'defaultDisplayOrder',
									text: 'Default Display Order',
									type: 'number-input',
									vee: 'required|min_value:0',
									defaultValue: 0,
									editableIfActive: true,
								},
							],
						},
						/*{

							formFields: [],
						},*/
					],
				},
			],
		},
		formMarketingEnrichmentComponentSpec: {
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
									value: 'groupName',
									text: 'Group Name',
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
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									vee: 'required',
									pickFromName: true,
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
									value: 'minCount',
									text: 'Min Components',
									type: 'number-input',
									vee: 'required|min_value:1',
									defaultValue: 1,
								},
							],
						},
						{
							formFields: [
								{
									value: 'maxCount',
									text: 'Max Components',
									type: 'number-input',
									editableIfActive: true,
									defaultValue: 1,
									vee: 'required|min_value:1|max_value:9999999|minMaxValidation:@minCount',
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
		formMarketingEnrichmentComponentSpecAttrUse: {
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
									value: 'mcEnrichmentComponentSpecId',
									text: 'Component Spec Id',
									type: 'text-input',
									vee: 'required',
									notEditable: true,
									hidden: true,
								},
								{
									value: 'name',
									text: 'Name',
									type: 'text-input',
									vee: 'required',
								},
								{
									value: 'enrichmentAttrSpec',
									text: 'Attribute Specification',
									type: 'list',
									listName: 'MarketingAttributeSpecType',
									vee: 'required',
								},
								{
									value: 'enrichmentAttrListName',
									text: 'Attribute Specification List',
									type: 'list',
									listName: '__lists__',
									vee: 'mandatoryIfValueIsNot:@enrichmentAttrSpec,LIST',
									disableIf: 'enrichmentAttrSpec != LIST',
									nullifyIf: 'enrichmentAttrSpec != LIST',
								},
								{
									value: 'isGroupAttr',
									text: 'Group Level Attribute',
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
		headersMarketingEnrichmentContainer: {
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
					display: true,
					type: 'text',
					link: true,
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'mcEnrichmentSpecId',
					text: 'Enrichment Specification',
					align: 'left',
					display: true,
					type: 'reference',
					referenceName: 'enrichmentSpec',
					referenceRepositoryName: 'repoMarketingEnrichmentSpec',
					referenceType: 'MarketingEnrichmentSpec',
					link: true,
				},
				{
					value: 'isActive',
					text: 'Active',
					align: 'left',
					type: 'bool',
					display: true,
				},
				{
					value: 'referenceType',
					text: 'Reference Type',
					align: 'left',
					type: 'text',
					display: true,
					hideInFilter: true,
				},
				{
					value: 'referenceId',
					text: 'Reference Item',
					align: 'left',
					type: 'custom',
					filterType: 'reference',
					filterRepositories: [
						{
							name: 'repoProductOffering',
							label: 'Product Offering',
						},
						{
							name: 'repoTangibleProduct',
							label: 'Tangible Product',
						},
					],
					display: true,
				},
				{
					value: 'parentContainerId',
					text: 'Parent Enrichment Container',
					align: 'left',
					type: 'reference',
					referenceRepositoryName: 'repoMarketingEnrichmentContainer',
					referenceType: 'MarketingEnrichmentContainer',
					display: true,
					link: true,
				},
				{
					value: 'availableFrom',
					text: 'Available From',
					align: 'left',
					type: 'datetime',
					display: true,
				},
				{
					value: 'availableTo',
					text: 'Available To',
					align: 'left',
					type: 'datetime',
					display: true,
				},
				{
					value: 'staticEnrichmentValues',
					text: 'Static Enrichment Data',
					type: 'json',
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
		headersMarketingEnrichmentContainerWrapper: {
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
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'mcEnrichmentContainerId',
					text: 'Enrichment Container',
					align: 'left',
					type: 'reference',
					referenceRepositoryName: 'repoMarketingEnrichmentContainer',
					referenceType: 'MarketingEnrichmentContainer',
					display: true,
					link: true,
				},
				{
					value: 'isDefault',
					text: 'Default',
					align: 'left',
					type: 'bool',
					display: true,
				},
				{
					value: 'isActive',
					text: 'Active',
					align: 'left',
					type: 'bool',
					display: true,
				},
				{
					value: 'channelApplications',
					text: 'Channel Applications',
					type: 'list',
					listName: 'MarketingEnrichmentContainerWrapperChannelApplication',
					multiple: true,
					array: true,
					display: true,
				},
				{
					value: 'mcEnrichmentValues',
					text: 'Enrichment Content',
					align: 'left',
					type: 'json',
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
		headersMarketingEnrichmentSpec: {
			enableExtendedParameters: true,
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
					display: false,
				},
			],
		},
		headersMarketingEnrichmentSpecAttrUse: {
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
					link: true,
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'enrichmentAttrSpec',
					text: 'Attribute Specification',
					align: 'left',
					type: 'list',
					listName: 'MarketingAttributeSpecType',
					display: true,
				},
				{
					value: 'enrichmentAttrListName',
					text: 'Attribute Specification List',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'groupName',
					text: 'Group Name',
					type: 'text',
					display: true,
				},
				// {
				// 	value: 'isMultiple',
				// 	text: 'Multiple',
				// 	type: 'bool',
				// 	display: true,
				// },
			],
		},
		headersMarketingEnrichmentSpecComponentUse: {
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'mcEnrichmentComponentSpecId',
					text: 'Component Spec',
					align: 'left',
					type: 'reference',
					referenceName: 'enrichmentComponentSpec',
					referenceRepositoryName: 'repoMarketingEnrichmentComponentSpec',
					referenceType: 'MarketingEnrichmentComponentSpec',
					link: true,
					display: true,
				},
				{
					value: 'defaultDisplayOrder',
					text: 'Default Display Order',
					align: 'left',
					type: 'text',
					display: true,
				},
			],
		},
		headersMarketingEnrichmentComponentSpec: {
			enableExtendedParameters: true,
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
					link: true,
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'groupName',
					text: 'Group Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'minCount',
					text: 'Min Components',
					align: 'left',
					type: 'number',
					display: true,
				},
				{
					value: 'maxCount',
					text: 'Max Components',
					align: 'left',
					type: 'number',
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
		headersMarketingEnrichmentComponentSpecAttrUse: {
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
					link: true,
				},
				{
					value: 'enrichmentAttrSpec',
					text: 'Attribute Specification',
					align: 'left',
					type: 'list',
					listName: 'MarketingAttributeSpecType',
					display: true,
				},
				{
					value: 'isGroupAttr',
					text: 'Group Level Attribute',
					type: 'bool',
					display: true,
				},
				{
					value: 'enrichmentAttrListName',
					text: 'Attribute Specification List',
					align: 'left',
					type: 'text',
					display: true,
				},
				// {
				// 	value: 'isMultiple',
				// 	text: 'Multiple',
				// 	type: 'bool',
				// 	display: true,
				// },
			],
		},
	},
};
