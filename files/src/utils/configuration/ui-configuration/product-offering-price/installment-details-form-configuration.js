export default {
	entityForms: {
		formInstallmentDetails: {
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
									value: 'downPaymentType',
									text: 'Down Payment Type',
									vee: 'required',
									type: 'list',
									listName: 'prodOfferingPriceDownPaymentType',
									defaultValue: 'Monetary',
									alwaysDisabled: true,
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
		headersInstallmentDetails: [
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
				value: 'description',
				text: 'Description',
				align: 'left',
				display: false,
			},
			{
				value: 'downPaymentType',
				text: 'Down Payment Type',
				align: 'left',
				display: true,
				type: 'list',
				listName: 'prodOfferingPriceDownPaymentType',
			},
		],
	},
	entityListConfiguration: {},
};
