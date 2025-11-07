export default {
	entityForms: {
		formProductOfferingTemplateC2ORelation: {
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
									value: 'hierarchicalCategoryId',
									text: 'Parent Product Offering Category',
									type: 'reference',
									referenceName: 'productOfferingHierarchicalCategory',
									referenceRepositoryName: 'repoProductOfferingHierarchicalCategory',
									referenceType: 'ProductOfferingHierarchicalCategory',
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
									value: 'name',
									text: 'Name',
									type: 'text-input',
									pickNameFromReference: 'childTemplateId|hierarchicalCategoryId',
									pickNameFromReferenceType: 'reference',
									pickNameFromReferenceField: 'childTemplateId',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'childTemplateId',
									text: 'Child Offering Template',
									type: 'reference',
									referenceName: 'productOfferingTemplate',
									referenceRepositoryName: 'repoProductOfferingTemplate',
									referenceType: 'ProductOfferingTemplate',
									notEditable: true,
									linkRouteName: 'product-offering-template',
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
						{
							formFields: [
								{
									value: 'businessRelationType',
									text: 'Business Relation Type',
									type: 'list',
									listName: 'BusinessRelationType',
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
									value: 'isRetainChildOffers',
									text: 'Retain Child Offers',
									type: 'checkbox',
									defaultValue: true,
								},
							],
						},
						{

							formFields: [],
						},
					],
				},*/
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
									defaultValue: 0,
									vee: 'min_value:0',
								},
							],
						},
						{
							formFields: [
								{
									value: 'productOfferingRelationType',
									text: 'Type',
									type: 'list',
									listName: 'productOfferingRelationType',
									defaultValue: 'C2O',
									hidden: true,
									vee: 'required',
								},
							],
						},
					],
				},
				// {
				// 	title: 'DETAILED DESCRIPTION',
				// 	collapse: true,
				// 	formRowCols: [
				// 		{
				// 			formFields: [
				// 				{
				// 					value: 'description',
				// 					text: 'Description',
				// 					type: 'text-description',
				// 				},
				// 			],
				// 		},
				// 	],
				// },
			],
		},
		formProductOfferingRelation: {
			formRows: [
				{
					name: 'Row 1',
					hideOnCreate: true,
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
									value: 'parentTemplateId',
									text: 'Template',
									type: 'reference',
									referenceName: 'productOfferingTemplate',
									referenceRepositoryName: 'repoProductOfferingTemplate',
									referenceType: 'ProductOfferingTemplate',
									notEditable: true,
								},
							],
						},
					],
				},
				{
					name: 'Row 3.0 (Child)',
					// rowGroupSelector: true,
					// rowGroup: 'childType',
					// rowGroupName: 'Child Type:',
					// rowGroupItemDefault: 'childTemplateId',
					// rowGroupItems: [
					// 	{
					// 		value: 'childTemplateId',
					// 		text: 'Product Offering Template',
					// 	},
					// 	{
					// 		value: 'hierarchicalCategoryId',
					// 		text: 'Product Offering Hierarchical Category',
					// 	},
					// ],
					formRowCols: [
						{
							formFields: [
								{
									value: 'productOfferingRelationType',
									text: 'Relation Type',
									type: 'radio',
									notEditable: true,
									referenceGroupSelector: true,
									referenceGroup: 'productOfferingRelationType',
									// referenceGroupSelectorValue: 'referenceId',
									referenceGroupSelectorValues: ['childTemplateId', 'hierarchicalCategoryId'],
									values: [
										{
											value: 'O2O',
											text: 'Product Offering Template',
										},
										{
											value: 'O2C',
											text: 'Product Offering Hierarchical Category',
										},
									],
									defaultValue: 'O2O',
								},
							],
						},
					],
				},
				{
					name: 'Row 3.1',
					// rowGroup: 'childType',
					// rowGroupItem: 'childTemplateId',
					formRowCols: [
						{
							formFields: [
								{
									value: 'childTemplateId',
									text: 'Child Product Offering Template',
									type: 'reference',
									referenceName: 'productOfferingTemplate',
									referenceRepositoryName: 'repoProductOfferingTemplate',
									referenceType: 'ProductOfferingTemplate',
									notEditable: true,
									referenceGroup: 'productOfferingRelationType',
									referenceGroupItem: 'O2O',
								},
							],
						},
					],
				},
				{
					name: 'Row 3.2',
					// rowGroup: 'childType',
					// rowGroupItem: 'hierarchicalCategoryId',
					formRowCols: [
						{
							formFields: [
								{
									value: 'hierarchicalCategoryId',
									text: 'Child Product Offering Category',
									type: 'reference',
									referenceName: 'productOfferingHierarchicalCategory',
									referenceRepositoryName: 'repoProductOfferingHierarchicalCategory',
									referenceType: 'ProductOfferingHierarchicalCategory',
									notEditable: true,
									referenceGroup: 'productOfferingRelationType',
									referenceGroupItem: 'O2C',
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
									value: 'cardinalityMin',
									text: 'Min',
									type: 'number-input',
									defaultValue: 0,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'cardinalityMax',
									text: 'Max',
									type: 'number-input',
									defaultValue: 999,
									vee: 'required|minMaxValidation:@cardinalityMin',
								},
							],
						},
						{
							formFields: [
								{
									value: 'cardinalityDefault',
									text: 'Default',
									type: 'number-input',
									defaultValue: 0,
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
									pickNameFromReference: 'childTemplateId|hierarchicalCategoryId',
									pickNameFromReferenceType: 'reference',
									pickNameFromReferenceField: 'childTemplateId|hierarchicalCategoryId',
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
						{
							formFields: [
								{
									value: 'businessRelationType',
									text: 'Business Relation Type',
									type: 'list',
									listName: 'BusinessRelationType',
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
									value: 'isRetainChildOffers',
									text: 'Retain Child Offers',
									type: 'checkbox',
									defaultValue: true,
									tooltipMessageCode: 'formProductOfferingRelation.isRetainChildOffers',
								},
							],
						},
						{
							formFields: [],
						},
						{
							formFields: [],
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
				/*{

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
				},*/
			],
		},
		formProductOfferingRelationForOTC: {
			formRows: [
				{
					name: 'Row 1',
					hideOnCreate: true,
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
									value: 'parentTemplateId',
									text: 'Template',
									type: 'reference',
									referenceName: 'productOfferingTemplate',
									referenceRepositoryName: 'repoProductOfferingTemplate',
									referenceType: 'ProductOfferingTemplate',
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
									value: 'productOfferingRelationType',
									text: 'Relation Type',
									type: 'radio',
									notEditable: true,
									referenceGroupSelector: true,
									referenceGroup: 'productOfferingRelationType',
									// referenceGroupSelectorValue: 'referenceId',
									referenceGroupSelectorValues: ['childTemplateId', 'hierarchicalCategoryId'],
									values: [
										{
											value: 'O2O',
											text: 'Product Offering Template',
										},
										{
											value: 'O2C',
											text: 'Product Offering Hierarchical Category',
										},
									],
									defaultValue: 'O2O',
								},
							],
						},
					],
				},
				{
					name: 'Row 3.1',
					// rowGroup: 'childType',
					// rowGroupItem: 'childTemplateId',
					formRowCols: [
						{
							formFields: [
								{
									value: 'childTemplateId',
									text: 'Child Product Offering Template',
									type: 'reference',
									referenceName: 'productOfferingTemplate',
									referenceRepositoryName: 'repoProductOfferingTemplate',
									referenceType: 'ProductOfferingTemplate',
									notEditable: true,
									referenceGroup: 'productOfferingRelationType',
									referenceGroupItem: 'O2O',
									filterExpression: 'isOneTimeOffering==true',
								},
							],
						},
					],
				},
				{
					name: 'Row 3.2',
					// rowGroup: 'childType',
					// rowGroupItem: 'hierarchicalCategoryId',
					formRowCols: [
						{
							formFields: [
								{
									value: 'hierarchicalCategoryId',
									text: 'Child Product Offering Category',
									type: 'reference',
									referenceName: 'productOfferingHierarchicalCategory',
									referenceRepositoryName: 'repoProductOfferingHierarchicalCategory',
									referenceType: 'ProductOfferingHierarchicalCategory',
									notEditable: true,
									referenceGroup: 'productOfferingRelationType',
									referenceGroupItem: 'O2C',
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
									value: 'cardinalityMin',
									text: 'Min',
									type: 'number-input',
									defaultValue: 0,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'cardinalityMax',
									text: 'Max',
									type: 'number-input',
									defaultValue: 999,
									vee: 'required|minMaxValidation:@cardinalityMin',
								},
							],
						},
						{
							formFields: [
								{
									value: 'cardinalityDefault',
									text: 'Default',
									type: 'number-input',
									defaultValue: 0,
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
									pickNameFromReference: 'childTemplateId|hierarchicalCategoryId',
									pickNameFromReferenceType: 'reference',
									pickNameFromReferenceField: 'childTemplateId|hierarchicalCategoryId',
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
						{
							formFields: [
								{
									value: 'businessRelationType',
									text: 'Business Relation Type',
									type: 'list',
									listName: 'BusinessRelationType',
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
									value: 'isRetainChildOffers',
									text: 'Retain Child Offers',
									type: 'checkbox',
									defaultValue: true,
									tooltipMessageCode: 'formProductOfferingRelation.isRetainChildOffers',
								},
							],
						},
						{
							formFields: [],
						},
						{
							formFields: [],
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
		formProductOfferingRelationProperty: {
			formRows: [
				{
					name: 'Row 1',
					hideOnCreate: true,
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
									value: 'productOfferingRelationId',
									text: 'Relation Id',
									type: 'text',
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
									value: 'effectiveStartDate',
									text: 'Start Date',
									type: 'date-input',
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
									value: 'cardinalityMin',
									text: 'Min',
									type: 'number-input',
									defaultValue: 0,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'cardinalityMax',
									text: 'Max',
									type: 'number-input',
									defaultValue: 999,
									vee: 'required|minMaxValidation:@cardinalityMin',
								},
							],
						},
						{
							formFields: [
								{
									value: 'cardinalityDefault',
									text: 'Default',
									type: 'number-input',
									defaultValue: 0,
									vee: 'required',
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
		formProductOfferingRelationPropertyForNewRelation: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'cardinalityMin',
									text: 'Min',
									type: 'number-input',
									defaultValue: 0,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'cardinalityMax',
									text: 'Max',
									type: 'number-input',
									defaultValue: 999,
									vee: 'required|minMaxValidation:@cardinalityMin',
								},
							],
						},
						{
							formFields: [
								{
									value: 'cardinalityDefault',
									text: 'Default',
									type: 'number-input',
									defaultValue: 0,
									vee: 'required',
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
	},
	entityTableHeaders: {
		headersProductOfferingRelation: {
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
					type: 'text',
					display: true,
				},
				{
					value: 'childTemplateId',
					text: 'Child Template',
					type: 'reference',
					referenceType: 'ProductOfferingTemplate',
					referenceRepositoryName: 'repoProductOfferingTemplate',
					align: 'left',
					display: true,
					link: true,
					linkRouteName: 'product-offering-template',
				},
				{
					value: 'hierarchicalCategoryId',
					text: 'Child Hierarchical Category',
					type: 'reference',
					referenceType: 'ProductOfferingHierarchicalCategory',
					referenceRepositoryName: 'repoProductOfferingHierarchicalCategory',
					align: 'left',
					display: true,
					link: true,
					linkRouteName: 'product-offering-hierarchical-category',
				},
				{
					value: 'productOfferingRelationType',
					text: 'Type',
					align: 'left',
					display: true,
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: false,
				},
				// {
				// 	value: 'description',
				// 	text: 'Description',
				// 	align: 'left',
				// 	type: 'text',
				// 	display: false,
				// },
				{
					value: 'cardinalityMin',
					text: 'Min',
					align: 'left',
					display: true,
					hideInFilter: true,
				},
				{
					value: 'cardinalityMax',
					text: 'Max',
					align: 'left',
					display: true,
					hideInFilter: true,
				},
				{
					value: 'cardinalityDefault',
					text: 'Default',
					align: 'left',
					display: true,
					hideInFilter: true,
				},
				{
					value: 'defaultDisplayOrder',
					text: 'Default Display Order',
					align: 'left',
					display: false,
					hideInFilter: true,
				},
				{
					value: 'businessRelationType',
					text: 'Business Relation Type',
					type: 'list',
					listName: 'BusinessRelationType',
					align: 'left',
					display: false,
				},
				{
					value: 'isRetainChildOffers',
					text: 'Retain Child Offers',
					type: 'bool',
					align: 'left',
					display: true,
				},
			],
		},
		headersProductOfferingParentRelation: {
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
					type: 'text',
					display: true,
				},
				{
					value: 'parentTemplateId',
					text: 'Parent Template',
					type: 'reference',
					referenceType: 'ProductOfferingTemplate',
					referenceRepositoryName: 'repoProductOfferingTemplate',
					align: 'left',
					display: true,
					link: true,
					linkRouteName: 'product-offering-template',
				},
				{
					value: 'hierarchicalCategoryId',
					text: 'Parent Hierarchical Category',
					type: 'reference',
					referenceType: 'ProductOfferingHierarchicalCategory',
					referenceRepositoryName: 'repoProductOfferingHierarchicalCategory',
					align: 'left',
					display: true,
					link: true,
					linkRouteName: 'product-offering-hierarchical-category',
				},
				{
					value: 'productOfferingRelationType',
					text: 'Type',
					align: 'left',
					display: true,
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: false,
				},
				// {
				// 	value: 'description',
				// 	text: 'Description',
				// 	align: 'left',
				// 	type: 'text',
				// 	display: false,
				// },
				{
					value: 'cardinalityMin',
					text: 'Min',
					align: 'left',
					display: true,
				},
				{
					value: 'cardinalityMax',
					text: 'Max',
					align: 'left',
					display: true,
				},
				{
					value: 'cardinalityDefault',
					text: 'Default',
					align: 'left',
					display: true,
				},
				{
					value: 'defaultDisplayOrder',
					text: 'Default Display Order',
					align: 'left',
					display: false,
				},
				{
					value: 'businessRelationType',
					text: 'Business Relation Type',
					type: 'list',
					listName: 'BusinessRelationType',
					align: 'left',
					display: false,
				},
				{
					value: 'isRetainChildOffers',
					text: 'Retain Child Offers',
					type: 'bool',
					align: 'left',
					display: true,
				},
			],
		},
		headersProductOfferingTemplateC2ORelation: {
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
					type: 'text',
					display: true,
				},

				{
					value: 'childTemplateId',
					text: 'Child Template',
					type: 'reference',
					referenceType: 'ProductOfferingTemplate',
					referenceRepositoryName: 'repoProductOfferingTemplate',
					align: 'left',
					display: true,
					link: true,
					linkRouteName: 'product-offering-template',
				},
				{
					value: 'businessRelationType',
					text: 'Business Relation Type',
					type: 'list',
					listName: 'BusinessRelationType',
					align: 'left',
					display: true,
				},
				{
					value: 'productOfferingRelationType',
					text: 'Type',
					align: 'left',
					display: false,
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'defaultDisplayOrder',
					text: 'Default Display Order',
					align: 'left',
					display: false,
				},
			],
		},
		headersProductOfferingTemplateC2OParentRelation: {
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
					type: 'text',
					display: true,
				},
				{
					value: 'parentTemplateId',
					text: 'Parent Template',
					type: 'reference',
					referenceType: 'ProductOfferingTemplate',
					referenceRepositoryName: 'repoProductOfferingTemplate',
					align: 'left',
					display: true,
					link: true,
					linkRouteName: 'product-offering-template',
				},
				{
					value: 'businessRelationType',
					text: 'Business Relation Type',
					type: 'list',
					listName: 'BusinessRelationType',
					align: 'left',
					display: true,
				},
				{
					value: 'productOfferingRelationType',
					text: 'Type',
					align: 'left',
					display: false,
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'defaultDisplayOrder',
					text: 'Default Display Order',
					align: 'left',
					display: false,
				},
			],
		},
		headersProductOfferingRelationProperty: {
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'productOfferingRelationId',
					text: 'Relation Id',
					type: 'text',
				},
				{
					value: 'effectiveStartDate',
					text: 'Start Date',
					type: 'date',
					display: true,
				},
				{
					value: 'cardinalityMin',
					text: 'Min',
					align: 'left',
					display: true,
				},
				{
					value: 'cardinalityMax',
					text: 'Max',
					align: 'left',
					display: true,
				},
				{
					value: 'cardinalityDefault',
					text: 'Default',
					align: 'left',
					display: true,
				},
				{
					value: 'defaultDisplayOrder',
					text: 'Default Display Order',
					align: 'left',
					display: true,
				},
			],
		},
	},
};
