export default {
	entityForms: {
		formIrgPricePlans: {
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
	},
	entityTableHeaders: {
		headersIrgPricePlans: {
			enableServerPagination: true,
			headers: [
				{
					value: 'irg',
					text: 'Slo Name',
					align: 'left',
					type: 'custom',
					nameKey: 'irg',
					display: true,
				},
				{
					value: 'eventType',
					text: 'Event Type',
					align: 'left',
					type: 'custom',
					multiple: true,
					link: true,
					display: true,
				},
			],
		},
	},
};
