export default {
	entityForms: {
		formProductCharacteristicValue: {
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
									value: 'productCharSpecId',
									text: 'Product Characteristic Specification',
									type: 'reference',
									referenceRepositoryName: 'repoProductCharacteristicSpecification',
									referenceType: 'ProductCharacteristicSpecification',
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
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'value',
									text: 'Value',
									type: 'text-input',
									pickFromName: true,
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formProductCharacteristicNumberValue: {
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
									value: 'productCharSpecId',
									text: 'Product Characteristic Specification',
									type: 'reference',
									referenceRepositoryName: 'repoProductCharacteristicSpecification',
									referenceType: 'ProductCharacteristicSpecification',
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
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'value',
									text: 'Value',
									type: 'number-input',
								},
							],
						},
					],
				},
			],
		},
		formProductCharacteristicDateTimeValue: {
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
									value: 'productCharSpecId',
									text: 'Product Characteristic Specification',
									type: 'reference',
									referenceRepositoryName: 'repoProductCharacteristicSpecification',
									referenceType: 'ProductCharacteristicSpecification',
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
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'value',
									text: 'Value',
									type: 'date-input',
								},
							],
						},
					],
				},
			],
		},
		formProductCharacteristicBooleanValue: {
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
									value: 'productCharSpecId',
									text: 'Product Characteristic Specification',
									type: 'reference',
									referenceRepositoryName: 'repoProductCharacteristicSpecification',
									referenceType: 'ProductCharacteristicSpecification',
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
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'value',
									text: 'Value',
									type: 'checkbox',
									defaultValue: false,
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersProductCharacteristicValue: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'productCharSpecId',
				text: 'Product Characteristic Specification',
				align: 'left',
				type: 'reference',
				referenceRepositoryName: 'repoProductCharacteristicSpecification',
				referenceType: 'ProductCharacteristicSpecification',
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
				value: 'value',
				text: 'Value',
				type: 'text',
				align: 'left',
				display: true,
			},
		],
	},
};
