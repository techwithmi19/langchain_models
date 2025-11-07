export default {
	entityForms: {
		formMMSPricePlan: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									editableIfActive: true,
									vee: 'dateNotInPastValidation',
									validateBillPeriod: true,
								},
								{
									value: 'thresholdValueAttribute',
									text: 'Thresholds Value Attribute',
									type: 'list',
									listName: 'ThresholdValueAttribute',
									editableIfActive: true,
									filterListTag: 'MMS',
									tooltipMessageCode: 'formPrices.thresholdValueAttribute',
								},
								{
									value: 'chargeAppliedAttribute',
									text: 'Charge Applied Attribute',
									type: 'list',
									listName: 'ChargeAppliedAttribute',
									alwaysDisabled: true,
									filterExpression: '(value=="Duration")',
									defaultValue: 'Duration',
									tooltipMessageCode: 'formPrices.chargeAppliedAttribute',
								},
								{
									value: 'unitOfMeasurement',
									text: 'Unit of Measurement',
									type: 'list',
									listName: 'UnitOfMeasurement',
									filterExpression: '(value=="Message Count")',
									editableIfActive: true,
									defaultValue: 'Message Count',
								},
								{
									value: 'scalarRounding',
									text: 'ScalarRounding',
									type: 'list',
									listName: 'ScalarRounding',
									filterExpression: '(value!="None";value!="RoundUp")',
									defaultValue: 'N/A',
									editableIfActive: true,
									alwaysDisabled: true,
									tooltipMessageCode: 'formPrices.scalarRounding',
								},
								{
									value: 'scalarRoundingValue',
									text: 'ScalarRoundingValue',
									type: 'number-input',
									editableIfActive: true,
									tooltipMessageCode: 'formPrices.scalarRoundingValue',
									alwaysDisabled: true,
								},
								{
									value: 'scalarRoundingUnit',
									text: 'ScalarRoundingUnit',
									type: 'list',
									listName: 'ScalarRounding',
									filterExpression: '(value!="None";value!="RoundUp")',
									defaultValue: 'N/A',
									editableIfActive: true,
									tooltipMessageCode: 'formPrices.scalarRoundingUnit',
									alwaysDisabled: true,
								},
								{
									value: 'costRounding',
									text: 'Cost Rounding',
									type: 'list',
									listName: 'CostRounding',
									editableIfActive: true,
									defaultValue: 'Nearest',
									alwaysDisabled: true,
									tooltipMessageCode: 'formPrices.costRounding',
								},
							],
						},
						{
							formFields: [],
						},
						{
							formFields: [],
						},
					],
				},
			],
		},
		formMMSPricing: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'pricingType',
									text: '',
									type: 'radio',
									vee: 'required',
									values: [
										{
											value: 'On-Net Pricing',
											text: 'On-Net Pricing',
											id: 'On-Net Pricing',
										},
									],
									defaultValue: 'On-Net Pricing',
									editableIfActive: true,
									tooltipMessageCode: 'formPrices.pricingType',
									hideErrorMessages: true,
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
									value: 'banner',
									text: '',
									type: 'custom',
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
									value: 'pricingSchema',
									text: 'Pricing Name',
									type: 'custom',
									vee: 'required|mandatoryIfFalse:@customizedPricing',
									editableIfActive: true,
									tooltipMessageCode: 'formPricesOverage.pricingSchema',
									disableIf: 'customizedPricing',
									hideErrorMessages: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'customizedPricing',
									text: 'Customized Pricing',
									type: 'switch-input',
									defaultValue: false,
									editableIfActive: true,
									hideErrorMessages: true,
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
									value: 'eventClassCostBandCombinations',
									text: '',
									type: 'custom',
								},
							],
						},
					],
				},
				{
					formRowCols: [
						{
							hideIfEmpty: true,
							formFields: [
								{
									value: 'charge',
									text: 'Charge',
									type: 'money-input',
									vee: 'required|min_value:0|max_value:9999|decimal:6',
									editableIfActive: true,
									tooltipMessageCode: 'formPricesOverage.charge',
									hideErrorMessages: true,
									customMoneyIconSize: '15px',
								},
							],
						},
						{
							hideIfEmpty: true,
							formFields: [
								{
									value: 'measurement',
									text: 'Measurement',
									type: 'list',
									listName: 'UnitOfMeasurement',
									vee: 'required',
									editableIfActive: true,
									filterListTag: 'MMS',
									tooltipMessageCode: 'formPricesOverage.measurement',
									filterExpression: '(value=="Message Count")',
									defaultValue: 'Message Count',
									hideErrorMessages: true,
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
									value: 'scalarRounding',
									text: 'ScalarRounding',
									type: 'list',
									listName: 'ScalarRounding',
									vee: 'required',
									editableIfActive: true,
									alwaysDisabled: true,
									filterExpression: '(value!="None";value!="RoundUp")',
									defaultValue: 'N/A',
									tooltipMessageCode: 'formPricesOverage.scalarRounding',
									hideErrorMessages: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'scalarRoundingValue',
									text: 'ScalarRoundingValue',
									type: 'number-input',
									editableIfActive: true,
									alwaysDisabled: true,
									tooltipMessageCode: 'formPricesOverage.scalarRoundingValue',
									hideErrorMessages: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'scalarRoundingUnit',
									text: 'ScalarRoundingUnit',
									type: 'list',
									listName: 'ScalarRounding',
									filterExpression: '(value!="None";value!="RoundUp")',
									defaultValue: 'N/A',
									editableIfActive: true,
									alwaysDisabled: true,
									tooltipMessageCode: 'formPricesOverage.scalarRoundingUnit',
									hideErrorMessages: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'costRounding',
									text: 'Cost Rounding',
									type: 'list',
									listName: 'CostRounding',
									vee: 'required',
									editableIfActive: true,
									defaultValue: 'Nearest',
									alwaysDisabled: true,
									tooltipMessageCode: 'formPricesOverage.costRounding',
									hideErrorMessages: true,
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersMmsPricePlan: {
			enableServerPagination: false,
			headers: [
				{
					value: 'pricingType',
					text: 'Pricing Type',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'eventClass.name',
					text: 'Event Class',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'costBand.name',
					text: 'Cost Band',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'validFrom',
					text: 'Valid From',
					align: 'left',
					display: true,
					type: 'date',
				},
				{
					value: 'mrcIncdOverage',
					text: 'MRC Incd Overage',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'overageUnit',
					text: 'Overage Unit ',
					align: 'left',
					display: true,
					type: 'datetime',
				},
				{
					value: 'charge',
					text: 'Charge($)',
					align: 'left',
					display: true,
					type: 'number',
				},
				{
					value: 'measurement',
					text: 'Measurement',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'costRounding',
					text: 'Cost Rounding',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'scalarRounding',
					text: 'ScalarRounding',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'scalarRoundingValue',
					text: 'ScalarRoundingValue',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'scalarRoundingUnit',
					text: 'ScalarRoundingUnit',
					align: 'left',
					display: true,
					type: 'text',
				},
			],
		},
	},
};
