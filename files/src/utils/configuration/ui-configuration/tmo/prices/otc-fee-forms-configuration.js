export default {
	entityForms: {
		formViewOTCFeeConfiguration: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'otcFee.name',
									text: 'OTC Fee',
									type: 'text',
								},
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'text',
								},
								{
									value: 'otcTierLevel',
									text: 'OTC Tier (Level)',
									type: 'text',
								},
								{
									value: 'chargeOtcFee.name',
									text: 'Convert OTC to',
									type: 'text',
								},
								{
									value: 'priority.name',
									text: 'Priority',
									type: 'text',
								},
								{
									value: 'glMapping.name',
									text: 'GL Mapping',
									type: 'text',
								},
								{
									value: 'voiceOrData',
									text: 'Voice Or Data Enabled',
									type: 'text',
								},
								{
									value: 'defaultTaxCategory.name',
									text: 'Default Tax Category/Code',
									type: 'text',
								},
								{
									value: 'reApply',
									text: 'Reapply',
									type: 'custom',
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersViewOTCFeeConfiguration: {
			enableServerPagination: false,
			headers: [
				{
					value: 'configuration',
					valueKey: 'configuration.otcFee.name',
					nameKey: 'configuration.otcFee.name',
					text: 'OTC Fee',
					align: 'left',
					display: true,
					type: 'text',
					link: true,
				},
				{
					value: 'configuration.otcTierLevel',
					text: 'OTC Tier (Level)',
					align: 'left',
					display: true,
				},
				{
					value: 'configuration.chargeOtcFee.name',
					text: 'Charge OTC Fee as',
					align: 'left',
					display: true,
				},
				{
					value: 'configuration.priority.name',
					text: 'Priority',
					align: 'left',
					display: true,
				},
				{
					value: 'configuration.reapply',
					text: 'Reapply',
					align: 'left',
					display: true,
					type: 'bool',
				},
				{
					value: 'configuration.glMapping.name',
					text: 'GL Mapping',
					align: 'left',
					display: true,
				},
				{
					value: 'configuration.voice',
					text: 'Voice',
					align: 'left',
					display: true,
					type: 'custom',
				},
				{
					value: 'configuration.data',
					text: 'Data',
					align: 'left',
					display: true,
					type: 'custom',
				},
				{
					value: 'configuration.defaultTaxCategory.name',
					text: 'Default Tax Category/Code',
					align: 'left',
					display: true,
				},
			],
		},
	},
};
