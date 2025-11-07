export default {
	entityForms: {
		formReceivableGroup: {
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
									value: 'groupPriorityNumber',
									text: 'Priority Number',
									type: 'number-input',
									defaultValue: 0,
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
		headersReceivableGroup: [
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
				value: 'groupPriorityNumber',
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
