export default {
	entityForms: {
		formPartnerTaxExemption: {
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
		headersPartnerTaxExemption: {
			enableServerPagination: false,
			headers: [
				{
					value: 'exemptionType',
					text: 'Tax Exemption Code',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'stateCode',
					text: 'State Code',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'taxType',
					text: 'Tax Type',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'taxAuthRBM',
					text: 'Tax Authority RBM',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'taxAuthVertex',
					text: 'Tax Authority Vertex',
					align: 'left',
					display: true,
					type: 'text',
				},
			],
		},
	},
};
