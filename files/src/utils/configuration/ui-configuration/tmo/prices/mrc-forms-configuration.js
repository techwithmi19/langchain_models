export default {
	entityForms: {
		formPricePlanSecondTab: {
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
			],
		},
		formPricePlanMrc: {
			formRows: [
				{
					title: 'MRC Price',
					formRowCols: [
						{
							formFields: [
								{
									value: 'pricePlanCategory',
									text: 'Price Plan Category',
									type: 'reference',
									referenceRepositoryName: 'repoPricePlanCategory',
									returnObject: true,
									filterOnlyByName: true,
									editableIfActive: true,
									vee: 'required',
									valueKey: 'pricePlanCategory.name',
								},
								{
									value: 'pricingType',
									text: 'Pricing Type',
									type: 'list',
									listName: 'PricingType',
									editableIfActive: true,
									notClearable: true,
									defaultValue: 'Tier Pricing',
									vee: 'required',
									filterExpression: '(value!="Non Pooled")',
								},
							],
						},
						{
							formFields: [
								{
									value: 'taxCategory',
									text: 'Tax Category/Code',
									type: 'reference',
									referenceRepositoryName: 'repoChangeRequestCodeTaxCategory',
									returnObject: true,
									filterOnlyByName: true,
									editableIfActive: true,
									vee: 'required',
									valueKey: 'taxCategory.name',
									tooltipMessageCode: 'formPricingMRC.taxCategory',
								},
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									editableIfActive: true,
									vee: 'required|dateNotInPastValidation',
									validateBillPeriod: true,
									hiddenViewMode: true,
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					title: 'MRC Pricing Settings',
					hideIfEmpty: true,
					name: 'mrcPricingSettings',
					formRowCols: [
						{
							formFields: [
								{
									value: 'mrc',
									text: 'MRC',
									type: 'money',
									vee: 'required|min_value:0|maxIntegerDigits:4|decimal:6',
									editableIfActive: true,
									hideIf: 'pricingType == "Tier Pricing"',
									disableIf: 'mrcAggregationType == "MRC Tier Pricing"',
									tooltipMessageCode: 'formPricingMRC.MRC',
								},
								{
									value: 'frequency',
									text: 'Frequency',
									editableIfActive: true,
									type: 'text',
									filterListTag: 'MRC',
									alwaysDisabled: true,
								},
								{
									value: 'usageThreshold',
									text: 'Usage Threshold',
									type: 'number-input',
									editableIfActive: true,
									vee: 'required|integer',
									defaultValue: '12',
								},
							],
						},
						{
							formFields: [
								{
									value: 'mrcAggregationType',
									text: 'MRC Aggregation Type',
									type: 'custom',
									listName: 'MrcAggregationType',
									editableIfActive: true,
									alwaysDisabled: true,
									hideIf: 'pricingType == "Tier Pricing"',
									vee: 'required',
								},
								{
									value: 'usageThresholdUnit',
									text: 'Usage Threshold Unit',
									type: 'text',
									editableIfActive: true,
									vee: 'required',
									filterListTag: 'MRC',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					title: 'Tier Pricing Settings',
					hideIfEmpty: true,
					name: 'tierPricingSettings',
					formRowCols: [
						{
							formFields: [
								{
									value: 'thresholdValueAttribute',
									text: 'Thresholds Value Attribute',
									type: 'list',
									listName: 'ThresholdValueAttribute',
									editableIfActive: true,
									hideIf: 'pricingType != "Tier Pricing"',
									vee: 'required',
									filterListTag: 'MRC',
									tooltipMessageCode: 'formPricingMRC.thresholdValueAttribute',
								},
								{
									value: 'chargeAppliedAttribute',
									text: 'Charge Applied Attribute',
									type: 'list',
									listName: 'ChargeAppliedAttribute',
									alwaysDisabled: true,
									hideIf: 'pricingType != "Tier Pricing"',
									vee: 'required',
									filterExpression: '(value=="Charging Rate")',
									defaultValue: 'Charging Rate',
									tooltipMessageCode: 'formPricingMRC.chargeAppliedAttribute',
								},
								{
									value: 'unitOfMeasurement',
									text: 'Unit of Measurement',
									type: 'custom',
									listName: 'UnitOfMeasurement',
									editableIfActive: true,
									hideIf: 'pricingType != "Tier Pricing"',
									vee: 'required',
									filterListTag: 'MRC',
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
	},
	entityTableHeaders: {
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
					text: 'Amount ($) *',
					align: 'left',
					display: true,
					type: 'text',
				},
			],
		},
		headersTiersMrcModifyMode: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
				sortable: false,
			},
			{
				value: 'name',
				text: 'Pricing Tiers',
				type: 'custom',
				align: 'left',
				inputType: 'text',
				readonly: true,
				display: true,
				sortable: false,
			},
			{
				value: 'from',
				text: 'From',
				type: 'custom',
				align: 'left',
				inputType: 'number-input',
				disabled: true,
				display: true,
				sortable: false,
				vee: 'min_value:0',
			},
			{
				value: 'to',
				text: 'To',
				type: 'custom',
				align: 'left',
				inputType: 'number-input',
				display: true,
				sortable: false,
			},
			{
				value: 'amount',
				text: 'Amount',
				type: 'custom',
				align: 'left',
				inputType: 'money-input',
				vee: 'required|min_value:0|max_value:9999|decimal:6',
				display: true,
				sortable: false,
			},
		],
	},
};
