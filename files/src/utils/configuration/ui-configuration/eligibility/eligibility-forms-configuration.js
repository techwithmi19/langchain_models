export default {
	entityForms: {
		formBrand: {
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
									value: 'disabled',
									text: 'Disabled',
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
		formMarket: {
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
									value: 'parentMarketId',
									text: 'Parent Market',
									type: 'reference',
									referenceName: 'market',
									referenceRepositoryName: 'repoMarket',
									referenceType: 'Market',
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
									value: 'disabled',
									text: 'Disabled',
									type: 'checkbox',
									defaultValue: false,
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
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									pickFromName: true,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'legacyId',
									text: 'Legacy Id',
									type: 'text-input',
									editableIfActive: true,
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
									editableIfActive: true,
								},
							],
						},
					],
				},
			],
		},
		formDistributionChannel: {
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
									value: 'parentDistributionChannelId',
									text: 'Parent Distribution Channel',
									type: 'reference',
									referenceRepositoryName: 'repoDistributionChannel',
									referenceType: 'DistributionChannel',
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
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									pickFromName: true,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'legacyId',
									text: 'Legacy Id',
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
									value: 'disabled',
									text: 'Disabled',
									type: 'checkbox',
									defaultValue: false,
									editableIfActive: true,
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
									editableIfActive: true,
								},
							],
						},
					],
				},
			],
		},
		formCustomerCategory: {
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
									value: 'parentCustomerCategoryId',
									text: 'Parent Customer Category',
									type: 'reference',
									referenceRepositoryName: 'repoCustomerCategory',
									referenceType: 'CustomerCategory',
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
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									pickFromName: true,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'legacyId',
									text: 'Legacy Id',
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
									value: 'disabled',
									text: 'Disabled',
									type: 'checkbox',
									defaultValue: false,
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
									value: 'partyType',
									text: 'Party Type',
									type: 'list',
									listName: 'PartyType',
									editableIfActive: true,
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
									editableIfActive: true,
								},
							],
						},
					],
				},
			],
		},
		formEligibilityCondition: {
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
									value: 'includedBrandIds',
									text: 'Includes Brands',
									type: 'reference',
									referenceRepositoryName: 'repoBrand',
									referenceType: 'Brand',
									multiple: true,
									link: true,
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
									value: 'includedMarketIds',
									text: 'Includes Markets',
									type: 'reference',
									referenceRepositoryName: 'repoMarket',
									referenceType: 'Market',
									multiple: true,
									link: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'excludedMarketIds',
									text: 'Excludes Markets',
									type: 'reference',
									referenceRepositoryName: 'repoMarket',
									referenceType: 'Market',
									multiple: true,
									link: true,
									filterExpression: 'parentMarketId!=null',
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
									value: 'includedDistributionChannelIds',
									text: 'Includes Distribution Channels',
									type: 'reference',
									referenceRepositoryName: 'repoDistributionChannel',
									referenceType: 'DistributionChannel',
									multiple: true,
									link: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'excludedDistributionChannelIds',
									text: 'Excludes Distribution Channels',
									type: 'reference',
									referenceRepositoryName: 'repoDistributionChannel',
									referenceType: 'DistributionChannel',
									multiple: true,
									link: true,
									filterExpression: 'parentDistributionChannelId!=null',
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
									value: 'includedCustomerCategoryIds',
									text: 'Includes Customer Categories',
									type: 'reference',
									referenceRepositoryName: 'repoCustomerCategory',
									referenceType: 'CustomerCategory',
									multiple: true,
									link: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'excludedCustomerCategoryIds',
									text: 'Excludes Customer Categories',
									type: 'reference',
									referenceRepositoryName: 'repoCustomerCategory',
									referenceType: 'CustomerCategory',
									multiple: true,
									link: true,
									filterExpression: 'parentCustomerCategoryId!=null',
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
									editableIfActive: true,
								},
							],
						},
					],
				},
			],
		},
		formEligibilityConditionWizard: {
			formRows: [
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
		headersEligibilityCondition: {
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
					linkRouteName: 'eligibility-condition',
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'includedBrandIds',
					text: 'Includes Brands',
					type: 'reference',
					referenceRepositoryName: 'repoBrand',
					referenceType: 'Brand',
					multiple: true,
					link: true,
					align: 'left',
					display: true,
				},
				{
					value: 'includedMarketIds',
					text: 'Includes Markets',
					type: 'reference',
					referenceRepositoryName: 'repoMarket',
					referenceType: 'Market',
					multiple: true,
					link: true,
					align: 'left',
					display: true,
				},
				{
					value: 'excludedMarketIds',
					text: 'Excludes Markets',
					type: 'reference',
					referenceRepositoryName: 'repoMarket',
					referenceType: 'Market',
					multiple: true,
					link: true,
					align: 'left',
					display: true,
				},
				{
					value: 'includedDistributionChannelIds',
					text: 'Includes Distribution Channels',
					type: 'reference',
					referenceRepositoryName: 'repoDistributionChannel',
					referenceType: 'DistributionChannel',
					multiple: true,
					link: true,
					align: 'left',
					display: true,
				},
				{
					value: 'excludedDistributionChannelIds',
					text: 'Excludes Distribution Channels',
					type: 'reference',
					referenceRepositoryName: 'repoDistributionChannel',
					referenceType: 'DistributionChannel',
					multiple: true,
					link: true,
					align: 'left',
					display: true,
				},
				{
					value: 'includedCustomerCategoryIds',
					text: 'Includes Customer Categories',
					type: 'reference',
					referenceRepositoryName: 'repoCustomerCategory',
					referenceType: 'CustomerCategory',
					multiple: true,
					link: true,
					align: 'left',
					display: true,
				},
				{
					value: 'excludedCustomerCategoryIds',
					text: 'Excludes Customer Categories',
					type: 'reference',
					referenceRepositoryName: 'repoCustomerCategory',
					referenceType: 'CustomerCategory',
					multiple: true,
					link: true,
					align: 'left',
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
		},
		headersBrand: {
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
					linkRouteName: 'eligibility-condition',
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
		},
		headersMarket: {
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
					linkRouteName: 'eligibility-condition',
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
		},
		headersDistributionChannel: {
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
					linkRouteName: 'eligibility-condition',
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
		},
		headersCustomerCategory: {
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
					linkRouteName: 'eligibility-condition',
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
		},
	},
	entityListConfiguration: {
		listProductOfferingsToEligibility: {
			query: {
				entityQuery: 'productOffering',
				entityHeaders: 'headersProductOffering',
				hasParent: true,
				parentKeyName: 'eligibilityConditionId',
			},
		},
		listBundlesToEligibility: {
			query: {
				entityQuery: 'softBundledOffering',
				entityHeaders: 'headersSoftBundledOffering',
				hasParent: true,
				parentKeyName: 'eligibilityConditionId',
			},
		},
	},
};
