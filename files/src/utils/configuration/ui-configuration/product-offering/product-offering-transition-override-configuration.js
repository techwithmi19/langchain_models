export default {
	entityForms: {
		formProductOfferingTransitionOverride: {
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
									value: 'sourceProductOfferingId',
									text: 'Source Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									referenceName: 'productOffering',
									vee: 'required',
									notEditable: true,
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
									value: 'targetProductOfferingId',
									text: 'Target Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									referenceName: 'productOffering',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isExclude',
									text: 'Exclude',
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
						{
							formFields: [],
						},
					],
				},
			],
		},
		formProductOfferingTransitionOverrideBulkAdding: {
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
									value: 'sourceProductOfferingId',
									text: 'Source Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									referenceName: 'productOffering',
									vee: 'required',
									notEditable: true,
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
									value: 'targetProductOfferingId',
									text: 'Target Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									referenceName: 'productOffering',
									vee: 'required',
									multiple: true,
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
									value: 'isExclude',
									text: 'Exclude',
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
	},
	entityTableHeaders: {
		headersProductOfferingTransitionOverride: {
			enableBulkRemoval: true,
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'targetProductOfferingId',
					text: 'Target Product Offering Id',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'isExclude',
					text: 'Exclude',
					type: 'bool',
					align: 'left',
					display: true,
				},
				{
					value: 'description',
					text: 'Description',
					type: 'text',
					align: 'left',
					display: false,
				},
			],
		},
		headersProductOfferingUpDownGrades: {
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
					linkRouteName: 'product-offering',
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'isActive',
					text: 'Active',
					align: 'center',
					display: true,
					type: 'bool',
				},
				{
					value: 'availableFrom',
					text: 'Available From',
					align: 'left',
					display: true,
					type: 'datetime',
				},
				{
					value: 'availableTo',
					text: 'Available To',
					align: 'left',
					display: true,
					type: 'datetime',
				},
				{
					value: 'eligibilityConditionId',
					text: 'Eligibility Condition',
					align: 'left',
					display: true,
					type: 'reference',
					referenceRepositoryName: 'repoEligibilityCondition',
					referenceType: 'EligibilityCondition',
					link: true,
					linkRouteName: 'eligibility-condition',
				},
				{
					value: 'tangibleProductId',
					text: 'Tangible Product Id',
					display: false,
					align: 'left',
					type: 'text',
					hideInFilter: true,
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'skuId',
					text: 'SKU Id',
					align: 'center',
					type: 'text',
					display: false,
				},
				{
					value: 'weight',
					text: 'Weight',
					align: 'center',
					type: 'number',
					isInlineEdit: true,
					vee: 'min_value:0',
					display: true,
				},
				{
					value: 'defaultDisplayOrder',
					text: 'Default Display Order',
					align: 'center',
					type: 'number',
					isInlineEdit: true,
					display: false,
					vee: 'min_value:0',
				},
				{
					value: 'billingName',
					text: 'Billing Name',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'isBundleOnly',
					text: 'Bundle Only',
					align: 'center',
					display: false,
					type: 'bool',
				},
				{
					value: 'templateId',
					text: 'Template Name',
					align: 'left',
					display: false,
					type: 'reference',
					sortable: false,
					referenceType: 'ProductOfferingTemplate',
					referenceRepositoryName: 'repoProductOfferingTemplate',
				},
				{
					value: 'productFamilyId',
					text: 'Product Family',
					align: 'left',
					type: 'reference',
					display: false,
					referenceType: 'ProductFamily',
					referenceRepositoryName: 'repoProductFamily',
				},
				{
					value: 'productOfferingChargingType',
					text: 'Charging Type',
					type: 'list',
					listName: 'ProductOfferingChargingType',
					align: 'left',
					display: false,
				},
				{
					value: 'extendedParameters',
					text: 'Extended Parameters',
					type: 'json',
					align: 'left',
					display: false,
				},
				{
					value: 'tags',
					text: 'Tags',
					align: 'left',
					type: 'tags',
					display: true,
				},
				{
					value: 'eliminatedFrom',
					text: 'Eliminated From',
					type: 'datetime',
					align: 'left',
					display: false,
				},
				{
					value: 'archivedFrom',
					text: 'Archived From',
					type: 'datetime',
					align: 'left',
					display: false,
				},
				/* {
					value: 'duration',
					text: 'Duration',
					type: 'number',
					align: 'left',
					display: false,
				},
				{
					value: 'durationUnits',
					text: 'Duration Units',
					type: 'list',
					listName: 'chargePeriodUnitType',
					align: 'left',
					display: false,
				}, */
				{
					value: 'appliedBusinessBarringSpecId',
					text: 'Applied Business Barring',
					type: 'reference',
					referenceName: 'businessBarringSpecification',
					referenceRepositoryName: 'repoBusinessBarringSpecification',
					referenceType: 'BusinessBarringSpecification',
					align: 'left',
					link: true,
					display: false,
				},
				{
					value: 'upDowngrade',
					text: 'Up/Downgrade',
					type: 'custom',
					align: 'left',
					display: true,
					sortable: false,
				},
			],
		},
	},
	entityListConfiguration: {
		listProductOfferingTransitionOverride: {
			query: {
				entityQuery: 'productOfferingTransitionOverride',
				entityHeaders: 'headersProductOfferingTransitionOverride',
				hasParent: true,
				children: [
					{
						entityQuery: 'targetProductOffering',
						entityHeaders: 'headersProductOffering',
						entityHeadersPrefix: 'Target Product Offering',
						showFields: ['name'],
						filterFields: ['name'],
						hasParent: false,
					},
				],
			},
		},
	},
};
