export default {
	entityForms: {
		formProdOfferingRelationOverride: {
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
									value: 'parentProductOfferingId',
									text: 'Parent Offering',
									type: 'reference',
									referenceName: 'parentProductOfferingId',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									/*	filterExpression: 'productOfferingTemplate.isOneTimeOffering==false',*/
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
									value: 'childProductOfferingId',
									text: 'Child Product Offering',
									type: 'reference',
									referenceName: 'productOffering',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									notEditable: true,
									validateIfEmpty: true,
									vee: 'oneOfValidation:@childProductOfferingHierarchicalCategoryId',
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
									value: 'childProductOfferingHierarchicalCategoryId',
									text: 'Child Product Offering Category',
									type: 'reference',
									referenceName: 'productOfferingHierarchicalCategory',
									referenceRepositoryName: 'repoProductOfferingHierarchicalCategory',
									referenceType: 'ProductOfferingHierarchicalCategory',
									notEditable: true,
									validateIfEmpty: true,
									vee: 'oneOfValidation:@childProductOfferingId',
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
									value: 'overrideContextKeyId',
									text: 'Override Context Key',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingContextKey',
									referenceType: 'ProductOfferingContextKey',
									subResourceParentKey: 'parentProductOfferingId',
									notEditable: true,
									hidden: true,
									//		vee: 'required',
								},
							],
						},
					],
				},
				/*	{

					formRowCols: [
						{

							formFields: [
								{
									value: 'cardinalityMin',
									text: 'Min',
									type: 'number-input',
									defaultValue: 0,
									vee: 'required|between:0,99999',
									editableIfActive: true,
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
									vee: 'required|between:0,99999|minMaxValidation:@cardinalityMin',
									editableIfActive: true,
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
									vee: 'required|between:0,99999|valueDefaultValidation:@cardinalityMin,@cardinalityMax',
									editableIfActive: true,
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
									value: 'overrideProperties[0].cardinalityMin',
									text: 'Min',
									type: 'number-input',
									vee: 'required|between:0,99999',
								},
							],
						},
						{
							formFields: [
								{
									value: 'overrideProperties[0].cardinalityMax',
									text: 'Max',
									type: 'number-input',
									vee: 'required|between:0,99999|minMaxValidation:@cardinalityMin',
								},
							],
						},
						{
							formFields: [
								{
									value: 'overrideProperties[0].cardinalityDefault',
									text: 'Default',
									type: 'number-input',
									vee: 'required|between:0,99999|valueDefaultValidation:@overrideProperties[0].cardinalityMin,@overrideProperties[0].cardinalityMax',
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
									editableIfActive: true,
								},
							],
						},
					],
				},
				{
					title: 'Advanced - User Interface',
					hideIfEmpty: true,
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'overrideProperties[0].defaultDisplayOrder',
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
									value: 'overrideProperties[0].effectiveStartDate',
									text: 'Start Date',
									type: 'date-input',
									defaultValue: '@current',
								},
							],
						},
					],
				},
				/*{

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
				},*/
			],
		},
		formProdOfferingRelationOverrideProperty: {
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
									value: 'effectiveStartDate',
									text: 'Start Date',
									type: 'date-input',
									vee: 'required|dateTimeNotInPastValidation',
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
									vee: 'required|between:0,99999',
								},
							],
						},
						{
							formFields: [
								{
									value: 'cardinalityMax',
									text: 'Max',
									type: 'number-input',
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
									vee: 'required|between:0,99999|valueDefaultValidation:@cardinalityMin,@cardinalityMax',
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
									editableIfActive: true,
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
		headersProdOfferingRelationOverride: {
			enableExtendedParameters: true,
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'parentProductOfferingId',
					text: 'Parent Product Offering',
					align: 'left',
					type: 'reference',
					display: true,
					link: true,
					referenceRepositoryName: 'repoProductOffering',
					referenceType: 'ProductOffering',
					linkRouteName: 'product-offering',
					idKey: 'parentProductOfferingId',
				},
				{
					value: 'childProductOfferingId',
					text: 'Child Product Offering',
					align: 'left',
					type: 'reference',
					display: true,
					link: true,
					referenceRepositoryName: 'repoProductOffering',
					referenceType: 'ProductOffering',
					linkRouteName: 'product-offering',
					idKey: 'childProductOfferingId',
				},
				{
					value: 'childProductOfferingHierarchicalCategoryId',
					text: 'Child Category',
					align: 'left',
					display: true,
					type: 'reference',
					referenceType: 'ProductOfferingHierarchicalCategory',
					referenceRepositoryName: 'repoProductOfferingHierarchicalCategory',
					link: true,
					idKey: 'childProductOfferingHierarchicalCategoryId',
				},
				{
					value: 'productOfferingRelationType',
					text: 'Type',
					align: 'left',
					display: true,
				},
				{
					value: 'currentCardinalityMin',
					text: 'Current Min',
					align: 'left',
					display: true,
					hideInFilter: true,
				},
				{
					value: 'currentCardinalityMax',
					text: 'Current Max',
					align: 'left',
					display: true,
					hideInFilter: true,
				},
				{
					value: 'currentCardinalityDefault',
					text: 'Current Default',
					align: 'left',
					display: true,
					hideInFilter: true,
				},
				/*				{
					value: 'overrideContextKeyId',
					text: 'Override Context Key',
					type: 'reference',
					referenceName: 'overrideContextKey',
					referenceRepositoryName: 'repoOverrideContextKey',
					display: false,
				},*/
				{
					value: 'isRetainChildOffers',
					text: 'Retain Child Offers',
					type: 'bool',
					display: false,
				},
				{
					value: 'overrideProperties',
					text: 'Override Properties',
					type: 'json',
					display: false,
				},
			],
		},
		headersProdOfferingRelationOverrideProperty: {
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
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
