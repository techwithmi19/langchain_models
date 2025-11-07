export const SLOOfferingsPricePlansTableConfiguration = {
	entityTableHeaders: {
		headersSloOfferingsPricePlans: {
			enableServerPagination: false,
			headers: [
				{
					value: 'partnerName.name',
					text: 'Partner Name',
					type: 'text',
					display: true,
					link: true,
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
					value: 'ppaName',
					text: 'Price Plan Name',
					display: true,
					type: 'text',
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
					text: 'Available From',
					display: true,
					type: 'datetime',
				},
				{
					value: 'ppaenddat',
					text: 'Available To',
					display: true,
					type: 'datetime',
				},
			],
		},
	},
};
