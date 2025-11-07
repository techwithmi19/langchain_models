export default {
	entityTableHeaders: {
		headersViewModeOTCExceptions: {
			enableServerPagination: false,
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'brand',
					text: 'Brand',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'pricePlanExceptions',
					text: 'Price Plan Exceptions',
					type: 'custom',
					display: true,
				},
				{
					value: 'tloExceptions',
					text: 'TLO Exceptions',
					type: 'custom',
					display: true,
				},
				{
					value: 'spidExceptions',
					text: 'SPID Exceptions',
					type: 'custom',
					display: true,
				},
			],
		},
	},
};
