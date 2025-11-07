export default {
	entityForms: {
		formRatePlan: {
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
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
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
									value: 'isDefault',
									text: 'Default',
									type: 'checkbox',
									defaultValue: false,
								},
							],
						},
					],
				},
				{
					collapse: true,
					title: 'Detailed Description',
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
		headersRatePlan: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'name',
				text: 'Name',
				type: 'text',
				align: 'left',
				display: true,
				link: true,
			},
			{
				value: 'ratingTariffTypeName',
				text: 'Tariff Type Name',
				align: 'left',
				display: true,
			},
			{
				value: 'supplRatePlanName',
				text: 'Rate Plan Name',
				align: 'left',
				display: true,
			},
			{
				value: 'salesStartDate',
				text: 'Available From',
				align: 'left',
				display: true,
				type: 'datetime',
			},
			{
				value: 'salesEndDate',
				text: 'Available From',
				align: 'left',
				display: true,
				type: 'datetime',
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				type: 'text',
				display: true,
			},
		],
	},
};
