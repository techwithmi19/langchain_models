export default {
	entityForms: {
		fromWholesalePrice: {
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
		headersWholesalePrice: {
			headers: [
				{
					value: 'id',
					text: 'Promo ID',
					align: 'left',
					display: false,
				},
				{
					value: 'promotionName',
					text: 'Promotion Name',
					type: 'text',
					align: 'left',
					display: true,
					link: true,
					nameKey: 'promotionName',
				},
				{
					value: 'partnerName',
					text: 'Partner Name',
					type: 'text',
					align: 'left',
					display: true,
					link: true,
					linkTypeOverride: 'PartnerId',
					nameKey: 'partnerName',
				},
				{
					value: 'promotionDescription',
					text: 'Promotion Description',
					type: 'text',
					align: 'left',
					display: true,
				},
				{
					value: 'promotionInvoiceDescription',
					text: 'Promotion Invoice Description',
					type: 'text',
					align: 'left',
					display: true,
				},
				{
					value: 'priorityNum',
					text: 'Priority Number',
					type: 'list',
					filterType: 'list',
					listName: 'priorityNum',
					align: 'left',
					display: true,
					width: '7%',
				},
				{
					value: 'promotionStatus',
					text: 'Status',
					type: 'color-status',
					filterType: 'list',
					listName: 'promotionStatus',
					align: 'left',
					display: true,
				},
			],
		},
	},
};
