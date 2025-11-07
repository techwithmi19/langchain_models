export default {
	entityForms: {
		formProductOfferingTechnicalCategory: {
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
		formProductOfferingTechnicalCategoryToProductOffering: {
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
									value: 'techCategoryId',
									text: 'Technical Category',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
									referenceType: 'ProductOfferingTechnicalCategory',
									alwaysDisabled: true,
									notEditable: true,
									vee: 'required',
								},
							],
						},
					],
				},
				/*{

					formRowCols: [
						{

							formFields: [
								{
									value: 'name',
									text: 'Name',
									type: 'text-input',
									pickNameFromReference: 'productOfferingId',
									pickNameFromReferenceType: 'reference',
									pickNameFromReferenceField: 'productOfferingId',
									alwaysDisabled: true,
								},
							],
						},
					],
				},*/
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
									referenceName: 'productOfferingId',
									vee: 'required',
									notEditable: true,
									multiple: true,
								},
							],
						},
					],
				},
			],
		},
		formProductOfferingTechnicalCategoriesToProductOfferingsParent: {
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
									value: 'techCategoryId',
									text: 'Technical Category',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
									referenceType: 'ProductOfferingTechnicalCategory',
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
									value: 'productOfferingId',
									text: 'Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									referenceName: 'productOffering',
									vee: 'required',
									alwaysDisabled: true,
									notEditable: true,
								},
							],
						},
					],
				},
			],
		},
		formProductOfferingTechnicalCategoryRelation: {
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
									value: 'parentTechCategoryId',
									text: 'Parent Technical Category',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
									referenceType: 'ProductOfferingTechnicalCategory',
									notEditable: true,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'childTechCategoryId',
									text: 'Child Technical Category',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
									referenceType: 'ProductOfferingTechnicalCategory',
									notEditable: true,
									vee: 'required',
									link: true,
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersProductOfferingTechnicalCategory: {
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
					type: 'text',
					align: 'left',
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
					value: 'description',
					text: 'Description',
					align: 'left',
					type: 'text',
				},
			],
		},
		headersProductOfferingTechnicalCategoryToProductOffering: {
			enableExtendedParameters: true,
			enableServerPagination: true,
			enableBulkRemoval: true,
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				/*			{
				value: 'name',
				text: 'Name',
				align: 'left',
				type: 'text',
				display: false,
			},*/
				{
					value: 'productOfferingId',
					text: 'Product Offering Id',
					align: 'left',
					display: false,
				},
			],
		},
		headersProductOfferingTechnicalCategoriesToProductOfferingsParent: {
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
					value: 'techCategoryId',
					text: 'Technical Category',
					align: 'left',
					type: 'reference',
					referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
					referenceType: 'ProductOfferingTechnicalCategory',
					display: true,
					link: true,
					linkRouteName: 'technical-category',
				},
			],
		},
		headersProductOfferingTechnicalCategoryRelation: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'parentTechCategoryId',
				text: 'Parent Technical Category',
				type: 'reference',
				referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
				referenceType: 'ProductOfferingTechnicalCategory',
				align: 'left',
				display: true,
			},
			{
				value: 'childTechCategoryId',
				text: 'Child Technical Category',
				type: 'reference',
				referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
				referenceType: 'ProductOfferingTechnicalCategory',
				align: 'left',
				display: true,
				link: true,
			},
		],
		headersProductOfferingTechnicalCategoryParentRelation: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'parentTechCategoryId',
				text: 'Parent Technical Category',
				type: 'reference',
				referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
				referenceType: 'ProductOfferingTechnicalCategory',
				align: 'left',
				display: true,
				link: true,
			},
			{
				value: 'childTechCategoryId',
				text: 'Child Technical Category',
				type: 'reference',
				referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
				referenceType: 'ProductOfferingTechnicalCategory',
				align: 'left',
				display: true,
				link: true,
			},
		],
	},
	entityListConfiguration: {
		listTechCategoriesSubOfferings: {
			defaultLimit: 10,
			query: {
				entityQuery: 'productOfferingTechnicalCategoryParentToProductOffering',
				entityHeaders: 'headersProductOfferingTechnicalCategoryToProductOffering',
				hasParent: true,
				children: [
					{
						entityQuery: 'productOffering',
						entityHeaders: 'headersProductOffering',
						entityHeadersPrefix: 'Product Offering',
						showFields: ['name', 'displayName', 'createdTimestamp'],
						filterFields: ['name', 'displayName', 'createdTimestamp'],
					},
				],
			},
		},
	},
};
