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
		formViewMrcGlAllocationForm: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'mrc',
									text: 'MRC',
									type: 'percentage',
								},
								{
									value: 'voice',
									text: 'Voice',
									type: 'percentage',
								},
								{
									value: 'sms',
									text: 'SMS',
									type: 'percentage',
								},
								{
									value: 'data',
									text: 'Data',
									type: 'percentage',
								},
								{
									value: 'glAccountException',
									text: 'GL Account Exception',
									type: 'custom',
								},
								{
									value: 'mrcGlAccount',
									text: 'MRC GL Account',
									type: 'text',
									hideIf: '!glAccountException',
								},
								{
									value: 'mrcGlAccountDescription',
									text: 'MRC GL Account Description',
									type: 'text',
									hideIf: '!glAccountException',
								},
								{
									value: 'mrcOverageGlAccount',
									text: 'MRC Overage GL Account',
									type: 'text',
									hideIf: '!glAccountException',
								},
								{
									value: 'mrcOverageGlAccountDescription',
									text: 'MRC Overage GL Account Description',
									type: 'text',
									hideIf: '!glAccountException',
								},
							],
						},
					],
				},
			],
		},
	},
};
