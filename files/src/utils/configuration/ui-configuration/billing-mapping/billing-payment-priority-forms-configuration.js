export default {
	entityForms: {
		formPaymentPriority: {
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
									value: 'priorityNumber',
									text: 'Priority Number',
									type: 'number-input',
									defaultValue: 0,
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
									value: 'isAgeIndependent',
									text: 'Age Independent',
									type: 'checkbox',
									defaultValue: true,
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
	},
	entityTableHeaders: {
		headersPaymentPriority: [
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
			},
			{
				value: 'isAgeIndependent',
				text: 'Age Independent',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'priorityNumber',
				text: 'Priority Number',
				align: 'left',
				display: true,
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: false,
			},
		],
	},
};
