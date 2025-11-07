export const SLOPricePlansTableConfiguration = {
	entityTableHeaders: {
		headersSLOPricePlans: {
			enableServerPagination: false,
			headers: [
				{
					value: 'tariffdesc',
					text: 'Price Plan Name',
					type: 'text',
					display: true,
					link: true,
					nameKey: 'tariffdesc',
				},
				{
					value: 'slotype',
					text: 'SLO Type',
					type: 'text',
					display: true,
				},
				{
					value: 'invoicedisplayboo',
					text: 'Display on Invoice',
					display: true,
					type: 'bool',
				},
				{
					value: 'prorateflag',
					text: 'ProRate MRC',
					display: true,
					type: 'bool',
				},
				{
					value: 'ppaCategory',
					text: 'Price Plan Category',
					display: true,
					type: 'text',
				},
				{
					value: 'ppaCharge',
					text: 'MRC ($)',
					display: true,
					type: 'text',
				},
				{
					value: 'ppaTaxCode',
					text: 'Tax Category/Code',
					display: true,
					type: 'text',
				},
				{
					value: 'ppastartdat',
					text: 'Valid From',
					display: true,
					type: 'date',
				},
				{
					value: 'ppaenddat',
					text: 'Valid To',
					display: false,
					type: 'date',
				},
			],
		},
	},
};
