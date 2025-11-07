export default {
	entityForms: {
		formSMSPricePlan: {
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
									vee: 'required|dateNotInPastValidation',
									validateBillPeriod: true,
									tooltipMessageCode: 'formPrices.validFrom',
								},
								{
									value: 'thresholdValueAttribute',
									text: 'Thresholds Value Attribute',
									type: 'list',
									vee: 'required',
									listName: 'ThresholdValueAttribute',
									editableIfActive: true,
									filterListTag: 'SMS',
									tooltipMessageCode: 'formPrices.thresholdValueAttribute',
								},
								{
									value: 'chargeAppliedAttribute',
									text: 'Charge Applied Attribute',
									type: 'list',
									listName: 'ChargeAppliedAttribute',
									alwaysDisabled: true,
									filterExpression: '(value=="Number of Events")',
									defaultValue: 'Number of Events',
									tooltipMessageCode: 'formPrices.chargeAppliedAttribute',
								},
								{
									value: 'unitOfMeasurement',
									text: 'Unit of Measurement',
									type: 'list',
									listName: 'UnitOfMeasurement',
									editableIfActive: true,
									vee: 'required',
									filterListTag: 'SMS',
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
									editableIfActive: true,
									filterExpression: '(value!="None";value!="RoundUp")',
									defaultValue: 'N/A',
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
		formSMSPricing: {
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
											value: 'Overage',
											text: 'Included Usage',
											id: 'Overage',
										},
										{
											value: 'On-Net Pricing',
											text: 'On-Net Pricing',
											id: 'On-Net Pricing',
										},
										{
											value: 'Domestic Roaming',
											text: 'Domestic Roaming',
											id: 'Domestic Roaming',
										},
									],
									tooltipMessageCode: 'formPrices.pricingType',
									defaultValue: 'Overage',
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
							formFields: [
								{
									value: 'isNonPooled',
									text: '',
									type: 'radio',
									defaultValue: false,
									hideIf: 'pricingType != "Overage"',
									values: [
										{
											value: false,
											text: 'Pooled',
											id: 'Pooled',
										},
										{
											value: true,
											text: 'Non Pooled',
											id: 'Non Pooled',
										},
									],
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
									hideIf: 'pricingType == "Overage"',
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
									filterListTag: 'SMS',
									defaultValue: 'Message Count',
									tooltipMessageCode: 'formPricesOverage.measurement',
									alwaysDisabled: true,
									hideErrorMessages: true,
									hideIf: 'pricingType == "Overage"',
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
									value: 'mrcIncdOverage',
									text: 'Included in MRC',
									type: 'number-input',
									vee: 'required|integer|min_value:0',
									editableIfActive: true,
									tooltipMessageCode: 'formPricesOverage.MRCIncluded',
									hideIf: 'pricingType != "Overage"',
									hideErrorMessages: true,
								},
							],
						},
						{
							hideIfEmpty: true,
							formFields: [
								{
									value: 'overageUnit',
									text: 'Included Usage Unit',
									type: 'list',
									listName: 'UnitOfMeasurement',
									vee: 'required',
									editableIfActive: true,
									filterListTag: 'SMS',
									defaultValue: 'Message Count',
									alwaysDisabled: true,
									tooltipMessageCode: 'formPricesOverage.overageUnit',
									hideIf: 'pricingType != "Overage"',
									hideErrorMessages: true,
								},
							],
						},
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
									hideIf: 'pricingType != "Overage"',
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
									filterListTag: 'SMS',
									defaultValue: 'Message Count',
									tooltipMessageCode: 'formPricesOverage.measurement',
									alwaysDisabled: true,
									hideErrorMessages: true,
									hideIf: 'pricingType != "Overage"',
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
									filterExpression: '(value!="None";value!="RoundUp")',
									defaultValue: 'N/A',
									alwaysDisabled: true,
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
									alwaysDisabled: true,
									changeRowDefaultValue: true,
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
		formViewSmsForm: {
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
									text: 'Cost Rounding',
									type: 'text',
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
		headersSmsPricePlan: {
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
					text: 'Included in MRC',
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
		headersTierPricing: {
			enableServerPagination: false,
			headers: [
				{
					value: 'name',
					text: 'Pricing Tiers',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'thresholdRange',
					text: 'Threshold Range',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'amount',
					text: 'Amount ($)',
					align: 'left',
					display: true,
					type: 'text',
				},
			],
		},
		headersIntl: {
			enableServerPagination: false,
			headers: [
				{
					value: 'countryName',
					text: 'International Country Name',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'startDtm',
					text: 'Valid From',
					align: 'left',
					display: true,
					type: 'date-input',
				},
				{
					value: 'charge',
					text: 'Rate',
					type: 'money',
					align: 'left',
					display: true,
				},
				{
					value: 'uom',
					text: 'Rate UOM',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'costingRule',
					text: 'Costing Rule',
					align: 'left',
					display: true,
					type: 'reference',
					referenceRepositoryName: 'repoCostingRule',
					valueKey: 'costingRule.name',
				},
			],
		},
	},
};
