export default {
	entityForms: {
		formDAVoicePricePlan: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'pricingCategory',
									text: 'Call Type',
									type: 'list',
									listName: 'dAVoicePricingCategory',
									defaultValue: 'Directory Assistance',
									alwaysDisabled: true,
									vee: 'required',
								},
								{
									value: 'onNetAirTimeCharge',
									text: 'On-Net Air Charge/Min',
									type: 'money-input',
									vee: 'required|min_value:0|decimal:6|maxIntegerDigits:4',
									editableIfActive: true,
									tooltipMessageCode: 'formPricesDA.charge',
								},
								{
									value: 'onNetTollCharge',
									text: 'On-Net Toll Charge/Call',
									type: 'money-input',
									vee: 'required|min_value:0|decimal:6|maxIntegerDigits:4',
									editableIfActive: true,
									tooltipMessageCode: 'formPricesDA.charge',
								},
								{
									value: 'offNetAirTimeCharge',
									text: 'Off-Net Air Charge/Min',
									type: 'money-input',
									vee: 'required|min_value:0|decimal:6|maxIntegerDigits:4',
									editableIfActive: true,
									tooltipMessageCode: 'formPricesDA.charge',
								},
								{
									value: 'offNetTollCharge',
									text: 'Off-Net Toll Charge/Call',
									type: 'money-input',
									vee: 'required|min_value:0|decimal:6|maxIntegerDigits:4',
									editableIfActive: true,
									tooltipMessageCode: 'formPricesDA.charge',
								},
								{
									value: 'costRounding',
									text: 'Costing Rule',
									type: 'reference',
									returnObject: true,
									referenceRepositoryName: 'repoIldCostingRules',
									vee: 'required',
									editableIfActive: true,
								},
							],
						},
					],
				},
			],
		},
		formViewDAVoiceForm: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'thresholdValueAttribute',
									text: 'Thresholds Value Attribute',
									type: 'number',
								},
								{
									value: 'chargeAppliedAttribute',
									text: 'Charge Applied Attribute',
									type: 'text',
								},
								{
									value: 'unitOfMeasurement',
									text: 'Unit of Measurement',
									type: 'text',
								},
								{
									value: 'scalarRounding',
									text: 'ScalarRounding',
									type: 'text',
								},
								{
									value: 'scalarRoundingValue',
									text: 'ScalarRounding Value',
									type: 'text',
								},
								{
									value: 'scalarRoundingUnit',
									text: 'ScalarRoundingUnit',
									type: 'text',
								},
								{
									value: 'costRounding',
									text: 'Costing Rule',
									type: 'object',
								},
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date',
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersDAVoicePricePlan: {
			enableServerPagination: false,
			headers: [
				{
					value: 'validFrom',
					text: 'Valid From',
					align: 'left',
					display: true,
					type: 'date',
				},
				{
					value: 'pricingCategory',
					text: 'Call Type',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'onNetAirTimeCharge',
					text: 'On-Net Air Charge/Min ($)',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'onNetTollCharge',
					text: 'On-Net Toll Charge/Call ($)',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'offNetAirTimeCharge',
					text: 'Off-Net Air Charge/Min ($)',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'offNetTollCharge',
					text: 'Off-Net Toll Charge/Call ($)',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'costRounding.name',
					text: 'Costing Rule',
					align: 'left',
					display: true,
					type: 'text',
				},
			],
		},
		headersDAModifyVoicePricePlan: {
			enableServerPagination: false,
			headers: [
				{
					value: 'startDtm',
					text: 'Valid From',
					align: 'left',
					display: true,
					type: 'date',
				},
				{
					value: 'pricingCategory',
					text: 'Call Type',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'onNetAirTimeCharge',
					text: 'On-Net Air Charge/Min ($)',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'onNetTollCharge',
					text: 'On-Net Toll Charge/Call ($)',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'offNetAirTimeCharge',
					text: 'Off-Net Air Charge/Min ($)',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'offNetTollCharge',
					text: 'Off-Net Toll Charge/Call ($)',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'costingRuleName',
					text: 'Costing Rule',
					align: 'left',
					display: true,
					type: 'text',
				},
			],
		},
		headersViewDAVoicePricePlan: {
			enableServerPagination: false,
			headers: [
				{
					value: 'startDtm',
					text: 'Valid From',
					align: 'left',
					display: true,
					type: 'date',
				},
				{
					value: 'pricingCategory',
					text: 'Call Type',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'onNetAirTimeCharge',
					text: 'On-Net Air Charge/Min ($)',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'onNetTollCharge',
					text: 'On-Net Toll Charge/Call ($)',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'onNetEventClassName',
					text: 'On-Net Event Class',
					align: 'left',
					display: false,
					type: 'custom',
				},
				{
					value: 'offNetAirTimeCharge',
					text: 'Off-Net Air Charge/Min ($)',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'offNetTollCharge',
					text: 'Off-Net Toll Charge/Call ($)',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'offNetEventClassName',
					text: 'Off-Net Event Class',
					align: 'left',
					display: false,
					type: 'custom',
				},
				{
					value: 'costingRuleName',
					text: 'Costing Rule',
					align: 'left',
					display: true,
					type: 'text',
				},
			],
		},
	},
};
