export default {
	entityForms: {
		formProductOfferingContextKey: {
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
									notEditable: false,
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
									notEditable: true,
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									referenceName: 'productOffering',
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
		headersProductOfferingContextKey: [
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
				value: 'productOfferingId',
				text: 'Product Offering',
				align: 'left',
				display: false,
				type: 'reference',
				referenceName: 'productOfferingId',
				referenceRepositoryName: 'repoProductOffering',
				referenceType: 'ProductOffering',
			},
		],
	},
};
