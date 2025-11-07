export default {
	entityForms: {
		formPartnerIMSIRange: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'From',
									text: 'From',
									type: 'text-input',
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
									value: 'To',
									text: 'To',
									type: 'text-input',
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersPartnerIMSIRange: {
			enableServerPagination: false,
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'name',
					text: 'IMSI Range',
					align: 'left',
					display: true,
					type: 'text',
					width: '30%',
				},
				{
					value: 'imsiRangeFrom',
					text: 'From',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'imsiRangeTo',
					text: 'To',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'reuseSim',
					text: 'Reuse SIM',
					align: 'left',
					display: true,
					type: 'bool',
				},
				{
					value: 'imsiIdentifier',
					text: 'IMSI Identifier',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					display: true,
					type: 'text',
					width: '20%',
				},
			],
		},
	},
};
