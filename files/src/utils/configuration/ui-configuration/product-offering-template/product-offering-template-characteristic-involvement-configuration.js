export default {
	entityForms: {
		formProdOfferingCharInvolvement: {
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
					name: 'Row 2 (template)',
					hideOnCreate: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'productOfferingTemplateId',
									text: 'Template',
									type: 'reference',
									referenceName: 'productOfferingTemplate',
									referenceRepositoryName: 'repoProductOfferingTemplate',
									referenceType: 'ProductOfferingTemplate',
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
									vee: 'required',
									pickNameFromReference: 'productOfferingCharacteristics',
									pickNameFromReferenceType: 'store',
									pickNameFromReferenceField: 'prodOfferingCharId',
								},
							],
						},
						{
							formFields: [
								{
									value: 'prodOfferingCharId',
									text: 'Characteristic',
									type: 'custom',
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
									vee: 'required',
									pickFromName: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'availableValueIds',
									text: 'Available Values',
									type: 'custom',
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
									value: 'defaultValue',
									text: 'Default Value',
									type: 'custom',
									vee: 'integer',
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
									value: 'isMandatory',
									text: 'Mandatory',
									type: 'checkbox',
									defaultValue: false,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isModifiable',
									text: 'Modifiable',
									type: 'checkbox',
									defaultValue: true,
									tooltipMessageCode: 'formProdOfferingCharInvolvement.isModifiable',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isVisible',
									text: 'Visible',
									type: 'checkbox',
									defaultValue: true,
								},
							],
						},
					],
				},
				{
					name: 'Row 11 (Persistant)',
					hideOnCreate: false,
					formRowCols: [
						{
							formFields: [
								{
									value: 'isConstant',
									text: 'Constant',
									type: 'checkbox',
									defaultValue: false,
									tooltipMessageCode: 'formProdOfferingCharInvolvement.isConstant',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isPropagateValueToChildren',
									text: 'Propagate To Children',
									type: 'checkbox',
									defaultValue: false,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isQuantityCharacteristic',
									text: 'Quantity Characteristic',
									type: 'checkbox',
									defaultValue: false,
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
									value: 'isTechnical',
									text: 'Technical',
									type: 'checkbox',
									defaultValue: false,
									vee: 'required',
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
					title: 'ADVANCED - NUMERIC',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'minValue',
									text: 'Min Value',
									type: 'custom',
								},
							],
						},
						{
							formFields: [
								{
									value: 'maxValue',
									text: 'Max Value',
									type: 'custom',
									vee: 'minMaxValidation:@minValue',
								},
							],
						},
					],
				},
				{
					title: 'Pricing',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'isPriceImpacting',
									text: 'Price Impacting',
									type: 'checkbox',
									defaultValue: false,
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					title: 'Billing',
					collapse: true,
					hideIfEmpty: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'billingSpecificationCharacteristicId',
									text: 'Billing Product Specification Characteristic',
									type: 'custom',
									showIfSubModule: 'billing',
								},
							],
						},
					],
				},
				{
					name: 'Row 10 (common)',
					hideOnCreate: false,
					title: 'ADVANCED - BULK OPERATION BEHAVIOR',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'isCommon',
									text: 'Common',
									type: 'checkbox',
									defaultValue: false,
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					title: 'Advanced - User Interface',
					hideOnCreate: false,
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
									value: 'resourcePoolSpecificationId',
									text: 'Resource Pool Specification',
									type: 'reference',
									referenceType: 'ResourcePoolSpecification',
									referenceRepositoryName: 'repoResourcePoolSpecification',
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
		formProductOfferingCharacteristicInvolvementDetails: {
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
									value: 'prodOfferingCharId',
									text: 'Characteristic',
									type: 'reference',
									referenceType: 'ProductOfferingCharacteristic',
									referenceRepositoryName: 'repoProductOfferingCharacteristic',
									notEditable: true,
									linkRouteName: 'product-offering-characteristic',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'defaultValueField',
									text: 'Default Value',
									type: 'custom',
									notUnique: true,
									returnObject: false,
									vee: 'integer',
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
									value: 'isMandatory',
									text: 'Mandatory',
									type: 'checkbox',
									defaultValue: false,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isModifiable',
									text: 'Modifiable',
									type: 'checkbox',
									defaultValue: true,
								},
							],
						},
					],
				},
				{
					name: 'Row 5.5 (Constant)',
					hideOnCreate: false,
					formRowCols: [
						{
							formFields: [
								{
									value: 'isVisible',
									text: 'Visible',
									type: 'checkbox',
									defaultValue: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'isQuantityCharacteristic',
									text: 'Quantity Characteristic',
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
									value: 'isConstant',
									text: 'Constant',
									type: 'checkbox',
									defaultValue: false,
									tooltipMessageCode: 'formProdOfferingCharInvolvement.isConstant',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isPropagateValueToChildren',
									text: 'Propagate To Children',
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
									value: 'isTechnical',
									text: 'Technical',
									type: 'checkbox',
									defaultValue: false,
									vee: 'required',
								},
							],
						},
					],
				},
				{
					title: 'ADVANCED - NUMERIC',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'minValue',
									text: 'Min Value',
									type: 'custom',
									vee: 'integer',
								},
							],
						},
						{
							formFields: [
								{
									value: 'maxValue',
									text: 'Max Value',
									type: 'custom',
									vee: 'integer|minMaxValidation:@minValue',
								},
							],
						},
					],
				},
				{
					title: 'Pricing',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'isPriceImpacting',
									text: 'Price Impacting',
									type: 'checkbox',
									defaultValue: false,
								},
							],
						},
					],
				},
				{
					title: 'Billing',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'billingSpecificationCharacteristicId',
									text: 'Billing Product Specification Characteristic',
									type: 'custom',
								},
							],
						},
						/*{

							formFields: [],
						},*/
					],
				},
				{
					title: 'Advanced - Bulk Operation Behavior',
					collapse: true,
					hideOnCreate: false,
					formRowCols: [
						{
							formFields: [
								{
									value: 'isCommon',
									text: 'Common',
									type: 'checkbox',
									defaultValue: false,
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					title: 'Advanced - User Interface',
					hideOnCreate: false,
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
									value: 'resourcePoolSpecificationId',
									text: 'Resource Pool Specification',
									type: 'reference',
									referenceType: 'ResourcePoolSpecification',
									referenceRepositoryName: 'repoResourcePoolSpecification',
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
		formProductOfferingCharacteristicInvolvementToRatingEventType: {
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
									value: 'externalRatingEventTypeId',
									text: 'Rating Event Type',
									type: 'custom',
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formProdOfferingCharInvolvementAvailableValue: {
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
									value: 'charValueId',
									text: 'Characteristic Value',
									type: 'reference',
									referenceType: 'ExternalRatingEventType',
									referenceRepositoryName: 'repoExternalRatingEventType',
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersProdOfferingCharInvolvement: {
			enableServerPagination: true,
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
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'prodOfferingCharId',
					text: 'Characteristic',
					align: 'left',
					display: true,
					type: 'reference',
					referenceType: 'ProductOfferingCharacteristic',
					referenceRepositoryName: 'repoProductOfferingCharacteristic',
					link: true,
				},
				// {
				// 	value: 'defaultValue.name',
				// 	text: 'Default Value',
				// 	type: 'text',
				// },
				{
					value: 'defaultDisplayOrder',
					text: 'Default Display Order',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'resourcePoolSpecificationId',
					text: 'Resource Pool Specification',
					align: 'left',
					display: true,
					type: 'reference',
					referenceType: 'ResourcePoolSpecification',
					referenceRepositoryName: 'repoResourcePoolSpecification',
				},
				{
					value: 'isPriceImpacting',
					text: 'Price Impacting',
					align: 'left',
					display: true,
					additionalDetails: true,
					type: 'bool',
				},
				{
					value: 'isMandatory',
					text: 'Mandatory',
					align: 'left',
					display: true,
					additionalDetails: true,
					type: 'bool',
				},
				{
					value: 'isModifiable',
					text: 'Modifiable',
					align: 'left',
					display: true,
					additionalDetails: true,
					type: 'bool',
				},
				{
					value: 'isVisible',
					text: 'Visible',
					align: 'left',
					display: true,
					additionalDetails: true,
					type: 'bool',
				},
				// {
				// 	value: 'isCommon',
				// 	text: 'Common',
				// 	align: 'left',
				// 	display: true,
				// 	additionalDetails: true,
				// 	type: 'bool',
				// },
				// {
				// 	value: 'isConstant',
				// 	text: 'Constant',
				// 	align: 'left',
				// 	display: true,
				// 	additionalDetails: true,
				// 	type: 'bool',
				// },
				// {
				// 	value: 'billingSpecificationCharacteristicId',
				// 	text: 'Billing Specification Characteristic',
				// 	align: 'left',
				// 	display: false,
				// 	type: 'text',
				// },
				{
					value: 'isPropagateValueToChildren',
					text: 'Propagate To Children',
					align: 'left',
					display: true,
					additionalDetails: true,
					type: 'bool',
				},
				{
					value: 'isQuantityCharacteristic',
					text: 'Quantity Characteristic',
					align: 'left',
					display: true,
					additionalDetails: true,
					type: 'bool',
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					display: false,
					type: 'text',
				},
				{
					value: 'isTechnical',
					text: 'Technical',
					type: 'bool',
					align: 'left',
					display: true,
					additionalDetails: true,
				},
			],
		},
		headersProductOfferingCharacteristicInvolvementPriceVar: [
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
		headersProductOfferingCharacteristicInvolvementToRatingEventType: [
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
};
