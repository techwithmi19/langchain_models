export default {
	entityTableHeaders: {
		headersExclusiveSloOffering: {
			enableServerPagination: true,
			headers: [
				{
					value: 'id',
					text: 'NC ID',
					align: 'left',
					display: false,
					width: '17%',
				},
				{
					value: 'name',
					text: 'SLO Name',
					align: 'left',
					display: true,
					type: 'text',
					appendTextKey: 'defaultOffer',
					appendedText: 'Default',
					link: true,
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'offerId',
					text: 'Offer ID',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'availableFrom',
					text: 'Available From',
					align: 'left',
					display: true,
					type: 'datetime',
				},
				{
					value: 'availableTo',
					text: 'Available To',
					align: 'left',
					display: true,
					type: 'datetime',
				},
				{
					value: 'status',
					text: 'Status',
					align: 'left',
					display: true,
					type: 'color-status',
					listName: 'OfferingStatusDictionary',
					filterType: 'list',
				},
			],
		},
	},
};
