export default {
	entityForms: {
		formProdOfferingCharInvolvementOverride: {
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
									value: 'productOfferingId',
									text: 'Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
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
									value: 'productOfferingCharacteristicInvolvementId',
									text: 'Product Offering Characteristic Involvement',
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
									value: 'defaultValueText',
									text: 'defaultValue',
									type: 'custom',
									editableIfActive: true,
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
									value: 'availableValueIds',
									text: 'Available Values',
									type: 'custom',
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
									value: 'defaultValueId',
									text: 'Default Value',
									type: 'custom',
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
									value: 'isMandatory',
									text: 'Mandatory',
									type: 'checkbox',
									defaultValue: false,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'isModifiable',
									text: 'Modifiable',
									type: 'checkbox',
									defaultValue: false,
									editableIfActive: true,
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
									value: 'isPropagateValueToChildren',
									text: 'Propagate To Children',
									type: 'checkbox',
									defaultValue: false,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'isTechnical',
									text: 'Technical',
									type: 'checkbox',
									defaultValue: false,
									editableIfActive: true,
									vee: 'required',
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
									value: 'info',
									text: 'Info',
									type: 'custom',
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
								},
							],
						},
						{
							formFields: [
								{
									value: 'maxValue',
									text: 'Max Value',
									type: 'custom',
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
									value: 'resourcePoolSpecificationId',
									text: 'Resource Pool Specification',
									type: 'reference',
									referenceType: 'ResourcePoolSpecification',
									referenceRepositoryName: 'repoResourcePoolSpecification',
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
		headersProdOfferingCharInvolvementOverride: {
			enableExtendedParameters: true,
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'prodOfferingCharInvolvement.prodOfferingCharId',
					text: 'Characteristic',
					type: 'reference',
					referenceType: 'ProductOfferingCharacteristic',
					referenceRepositoryName: 'repoProductOfferingCharacteristic',
					align: 'left',
					display: true,
					link: true,
				},
				{
					value: 'defaultValueId',
					text: 'Default Value',
					align: 'left',
					display: true,
					type: 'reference',
					referenceType: 'ProductOfferingCharacteristicValue',
					referenceRepositoryName: 'repoProductOfferingCharacteristicValue',
				},
				{
					value: 'defaultValueText',
					text: 'Default Value (non-list)',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'availableValueIds',
					text: 'Available Values',
					align: 'left',
					display: true,
					type: 'reference',
					referenceType: 'ProductOfferingCharacteristicValue',
					referenceRepositoryName: 'repoProductOfferingCharacteristicValue',
					multiple: true,
				},
				{
					value: 'isMandatory',
					text: 'Mandatory',
					align: 'left',
					display: true,
					type: 'bool',
				},
				{
					value: 'isModifiable',
					text: 'Modifiable',
					align: 'left',
					display: true,
					type: 'bool',
				},
				{
					value: 'isVisible',
					text: 'Visible',
					align: 'left',
					display: true,
					type: 'bool',
				},
				{
					value: 'minValue',
					text: 'Min Value',
					align: 'left',
					display: false,
				},
				{
					value: 'maxValue',
					text: 'Max Value',
					align: 'left',
					display: false,
				},
				{
					value: 'defaultDisplayOrder',
					text: 'Default Display Order',
					align: 'left',
					display: false,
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
					value: 'isPropagateValueToChildren',
					text: 'Propagate To Children',
					align: 'left',
					display: false,
					type: 'bool',
				},
				{
					value: 'isTechnical',
					text: 'Technical',
					type: 'bool',
					align: 'left',
					display: true,
				},
			],
		},
	},
};
