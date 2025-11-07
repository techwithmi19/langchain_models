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
		formViewSuspendForm: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'suspendFees',
									text: 'Suspend Charge',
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
