export default {
	entityForms: {
		formPricePlan: {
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
			],
		},
		formViewAccessForm: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'accessFee',
									text: 'Access Fee',
									type: 'text',
								},
								{
									value: 'category',
									text: 'Price Plan Category',
									type: 'text',
								},
							],
						},
						{
							formFields: [
								{
									value: 'codeTaxCategory',
									text: 'Tax Category/Code',
									type: 'text',
								},
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date',
								},
							],
						},
					],
				},
			],
		},
	},
};
