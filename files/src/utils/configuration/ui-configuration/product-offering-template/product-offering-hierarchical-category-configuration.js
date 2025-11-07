export default {
	entityForms: {
		formProductOfferingHierarchicalCategory: {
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
									vee: 'required',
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
									value: 'offeringsMinNew',
									text: 'New: Offerings Min',
									type: 'number-input',
									defaultValue: 0,
									vee: 'required|integer|min_value:0',
								},
							],
						},
						{
							formFields: [
								{
									value: 'offeringsMaxNew',
									text: 'New: Offerings Max',
									type: 'number-input',
									vee: 'integer|min_value:0|minMaxValidation:@offeringsMinNew',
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
									value: 'offeringsMinRetain',
									text: 'Retain: Offerings Min',
									type: 'number-input',
									defaultValue: 0,
									vee: 'required|integer|min_value:0',
								},
							],
						},
						{
							formFields: [
								{
									value: 'offeringsMaxRetain',
									text: 'Retain: Offerings Max',
									type: 'number-input',
									vee: 'integer|min_value:0|minMaxValidation:@offeringsMinRetain',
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
		formProductOfferingHierarchicalCategoryOverride: {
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
									value: 'overrideContextKeyId',
									text: 'Override Context Key',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingContextKey',
									referenceType: 'ProductOfferingContextKey',
									referenceName: 'ProductOfferingContextKey',
									vee: 'required',
									hidden: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'hierarchicalCategoryId',
									text: 'Hierarchical Category',
									type: 'reference',
									referenceName: 'productOfferingHierarchicalCategory',
									referenceRepositoryName: 'repoProductOfferingHierarchicalCategory',
									referenceType: 'ProductOfferingHierarchicalCategory',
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
									value: 'offeringsMinNew',
									text: 'New: Offerings Min',
									type: 'number-input',
									vee: 'integer|min_value:0',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'offeringsMaxNew',
									text: 'New: Offerings Max',
									type: 'number-input',
									vee: 'integer|min_value:0|minMaxValidation:@offeringsMinNew',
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
									value: 'offeringsMinRetain',
									text: 'Retain: Offerings Min',
									type: 'number-input',
									vee: 'integer|min_value:0',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'offeringsMaxRetain',
									text: 'Retain: Offerings Max',
									type: 'number-input',
									vee: 'integer|min_value:0|minMaxValidation:@offeringsMinRetain',
									editableIfActive: true,
								},
							],
						},
					],
				},
			],
		},
		formProductOfferingHierarchicalCategoryOverrideCreate: {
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
									value: 'overrideContextKeyId',
									text: 'Product Offering',
									type: 'custom',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'hierarchicalCategoryId',
									text: 'Hierarchical Category',
									type: 'reference',
									referenceName: 'productOfferingHierarchicalCategory',
									referenceRepositoryName: 'repoProductOfferingHierarchicalCategory',
									referenceType: 'ProductOfferingHierarchicalCategory',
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
									value: 'offeringsMinNew',
									text: 'New: Offerings Min',
									type: 'number-input',
									vee: 'integer|min_value:0',
								},
							],
						},
						{
							formFields: [
								{
									value: 'offeringsMaxNew',
									text: 'New: Offerings Max',
									type: 'number-input',
									vee: 'integer|min_value:0|minMaxValidation:@offeringsMinNew',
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
									value: 'offeringsMinRetain',
									text: 'Retain: Offerings Min',
									type: 'number-input',
									vee: 'integer|min_value:0',
								},
							],
						},
						{
							formFields: [
								{
									value: 'offeringsMaxRetain',
									text: 'Retain: Offerings Max',
									type: 'number-input',
									vee: 'integer|min_value:0|minMaxValidation:@offeringsMinRetain',
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersProductOfferingHierarchicalCategory: {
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
					linkRouteName: 'product-offering-hierarchical-category',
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
				{
					value: 'offeringsMinNew',
					text: 'New: Min',
					align: 'left',
					display: true,
				},
				{
					value: 'offeringsMaxNew',
					text: 'New: Max',
					align: 'left',
					display: true,
				},
				{
					value: 'offeringsMinRetain',
					text: 'Retain: Min',
					align: 'left',
					display: true,
				},
				{
					value: 'offeringsMaxRetain',
					text: 'Retain: Max',
					align: 'left',
					display: true,
				},
			],
		},
		headersProductOfferingHierarchicalCategoryOverride: {
			enableServerPagination: true,
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'productOffering',
					text: 'Context Product Offering',
					type: 'custom',
					display: true,
				},
				{
					value: 'overrideContextKeyId',
					text: 'Context Key Id',
					type: 'id',
					display: false,
				},
				{
					value: 'hierarchicalCategoryId',
					text: 'Hierarchical Category',
					type: 'reference',
					link: true,
					referenceName: 'productOfferingHierarchicalCategory',
					referenceRepositoryName: 'repoProductOfferingHierarchicalCategory',
					referenceType: 'ProductOfferingHierarchicalCategory',
					display: true,
				},
				{
					value: 'offeringsMinNew',
					text: 'New: Min',
					align: 'left',
					type: 'number',
					display: true,
				},
				{
					value: 'offeringsMaxNew',
					text: 'New: Max',
					align: 'left',
					type: 'number',
					display: true,
				},
				{
					value: 'offeringsMinRetain',
					text: 'Retain: Min',
					align: 'left',
					type: 'number',
					display: true,
				},
				{
					value: 'offeringsMaxRetain',
					text: 'Retain: Max',
					align: 'left',
					type: 'number',
					display: true,
				},
			],
		},

		headersProductOfferingHierarchicalCategoryOverrideUnderOffering: {
			enableServerPagination: true,
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'overrideContextKeyId',
					text: 'Context Key Id',
					type: 'id',
					display: false,
				},
				{
					value: 'hierarchicalCategoryId',
					text: 'Hierarchical Category',
					type: 'reference',
					link: true,
					referenceName: 'productOfferingHierarchicalCategory',
					referenceRepositoryName: 'repoProductOfferingHierarchicalCategory',
					referenceType: 'ProductOfferingHierarchicalCategory',
					display: true,
				},
				{
					value: 'offeringsMinNew',
					text: 'New: Min',
					align: 'left',
					type: 'number',
					display: true,
				},
				{
					value: 'offeringsMaxNew',
					text: 'New: Max',
					align: 'left',
					type: 'number',
					display: true,
				},
				{
					value: 'offeringsMinRetain',
					text: 'Retain: Min',
					align: 'left',
					type: 'number',
					display: true,
				},
				{
					value: 'offeringsMaxRetain',
					text: 'Retain: Max',
					align: 'left',
					type: 'number',
					display: true,
				},
			],
		},
	},
};
