export default {
	entityForms: {
		formViewPricePlanConfiguration: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'name',
									text: 'Price Plan Name',
									type: 'text',
								},
								{
									value: 'configureDataOnly',
									text: 'Configure as Data Only?',
									type: 'bool',
								},
								{
									value: 'itaType',
									text: 'ITA Type',
									type: 'text',
								},
								{
									value: 'filePrefix',
									text: 'File Name Prefix',
									type: 'text',
								},
								{
									value: 'fileFormat',
									text: 'File Format',
									type: 'text',
								},
								{
									value: 'pricePlanType',
									text: 'Price Plan Type',
									type: 'list',
									listName: 'PricePlanType',
								},
								{
									value: 'tloNames',
									text: 'Associated TLO/TLOs',
									type: 'object',
									multiple: true,
								},
								{
									value: 'pricePlanDefaultedToTLOs',
									text: 'Priceplan Defaulted to TLOs',
									type: 'object',
									multiple: true,
								},
								{
									value: 'invoiceLineItems',
									text: 'Invoice Line Item',
									type: 'text',
									multiple: true,
								},
								{
									value: 'billingProductFamily.name',
									text: 'Billing Product Family',
									type: 'text',
								},
								{
									value: 'overrideBillingProductFamily',
									text: 'Billing Product Family',
									formField: 'billingProductFamily',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'useBPFGLAccount',
									text: 'Enable BPF GL Account',
									type: 'text',
								},
								{
									value: 'defaultPlan',
									text: 'Default Price Plan',
									type: 'bool',
								},
								{
									value: 'mrcGLAllocation.mrc',
									text: 'MRC',
									type: 'custom',
								},
								{
									value: 'overrideMrcGLAllocationMrc',
									text: 'MRC',
									type: 'custom',
									tab: 'mrcGLAllocation',
									formField: 'mrc',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'mrcGLAllocation.voice',
									text: 'Voice',
									type: 'percentage',
								},
								{
									value: 'overrideMrcGLAllocationVoice',
									text: 'Voice',
									type: 'custom',
									tab: 'mrcGLAllocation',
									formField: 'voice',
									vee: 'oneDecimalPosition',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'mrcGLAllocation.sms',
									text: 'SMS',
									type: 'percentage',
								},
								{
									value: 'overrideMrcGLAllocationSms',
									text: 'SMS',
									type: 'custom',
									tab: 'mrcGLAllocation',
									formField: 'sms',
									vee: 'oneDecimalPosition',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'mrcGLAllocation.data',
									text: 'Data',
									type: 'percentage',
								},
								{
									value: 'overrideMrcGLAllocationData',
									text: 'Data',
									type: 'custom',
									tab: 'mrcGLAllocation',
									formField: 'data',
									vee: 'oneDecimalPosition',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'mrcGLAllocation.glAccountException',
									text: 'GL Account Exception',
									type: 'custom',
									hideIf: 'glAccountException',
								},
								{
									value: 'overrideGlAccountException',
									text: 'GL Account Exception',
									type: 'custom',
									formField: 'glAccountException',
									tab: 'mrcGLAllocation',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'mrcGLAllocation.mrcGlAccount',
									text: 'MRC GL Account',
									type: 'text',
									hideIf: '!mrcGLAllocation.glAccountException',
								},
								{
									value: 'overrideMrcGLAccount',
									text: 'MRC GL Account',
									type: 'custom',
									isOverride: true,
									hideIf: true,
									tab: 'mrcGLAllocation',
									formField: 'mrcGlAccount',
								},
								{
									value: 'mrcGLAllocation.mrcGlAccountDescription',
									text: 'MRC GL Account Description',
									type: 'text',
									hideIf: '!mrcGLAllocation.glAccountException',
								},
								{
									value: 'overrideMrcGlAccountDescription',
									text: 'MRC GL Account Description',
									type: 'custom',
									tab: 'mrcGLAllocation',
									isOverride: true,
									hideIf: true,
									formField: 'mrcGlAccountDescription',
								},
								{
									value: 'mrcGLAllocation.mrcOverageGlAccount',
									text: 'MRC Overage GL Account',
									type: 'text',
									hideIf: '!mrcGLAllocation.glAccountException',
								},
								{
									value: 'overrideMrcOverageGlAccount',
									text: 'MRC Overage GL Account',
									type: 'custom',
									tab: 'mrcGLAllocation',
									isOverride: true,
									hideIf: true,
									formField: 'mrcOverageGlAccount',
								},
								{
									value: 'mrcGLAllocation.mrcOverageGlAccountDescription',
									text: 'MRC Overage GL Account Description',
									type: 'text',
									hideIf: '!mrcGLAllocation.glAccountException',
								},
								{
									value: 'overrideMrcOverageGlAccountDescription',
									text: 'MRC Overage GL Account Description',
									type: 'custom',
									formField: 'mrcOverageGlAccountDescription',
									tab: 'mrcGLAllocation',
									isOverride: true,
									hideIf: true,
								},
							],
						},
					],
				},
			],
		},
		formViewModifyMRCPricePlanConfiguration: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'pricePlanCategory.name',
									text: 'Price Plan Category',
									type: 'text',
								},
								{
									value: 'overrideCategory',
									text: 'Price Plan Category',
									formField: 'pricePlanCategory',
									tab: 'mrc',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'taxCategory.name',
									text: 'Tax Category/Code',
									type: 'text',
								},
								{
									value: 'overrideCodeTaxCategory',
									text: 'Tax Category/Code',
									type: 'custom',
									formField: 'taxCategory',
									tab: 'mrc',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'pricingType',
									text: 'Pricing Type',
									type: 'text',
								},
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
								},
							],
						},
					],
				},
				{
					title: 'Tier Pricing Settings',
					name: 'tierPricingSettings',
					hideIfEmpty: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'thresholdValueAttribute',
									text: 'Thresholds Value Attribute',
									type: 'list',
									listName: 'ThresholdValueAttribute',
								},
								{
									value: 'chargeAppliedAttribute',
									text: 'Charge Applied Attribute',
									type: 'list',
									listName: 'ChargeAppliedAttribute',
								},
								{
									value: 'unitOfMeasurement',
									text: 'Unit of Measurement',
									type: 'list',
									listName: 'UnitOfMeasurement',
								},
							],
						},
					],
				},
				{
					title: 'MRC Pricing Settings',
					name: 'mrcPricingSettings',
					hideIfEmpty: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'mrc',
									text: 'MRC',
									type: 'money-input',
								},
								{
									value: 'mrcAggregationType',
									text: 'MRC Aggregation Type',
									type: 'text',
								},
								{
									value: 'usageThreshold',
									text: 'Usage Threshold',
									type: 'number-input',
								},
								{
									value: 'usageThresholdUnit',
									text: 'Usage Threshold Unit',
									type: 'text',
								},
							],
						},
					],
				},
			],
		},
		formViewMRCPricePlanConfiguration: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'pricePlanCategory.name',
									text: 'Price Plan Category',
									type: 'text',
								},
								{
									value: 'overrideCategory',
									text: 'Price Plan Category',
									type: 'custom',
									formField: 'pricePlanCategory',
									tab: 'mrc',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'taxCategory.name',
									text: 'Tax Category/Code',
									type: 'text',
								},
								{
									value: 'overrideCodeTaxCategory',
									text: 'Tax Category/Code',
									type: 'custom',
									formField: 'taxCategory',
									tab: 'mrc',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'pricingType',
									text: 'Pricing Type',
									type: 'text',
								},
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
								},
							],
						},
					],
				},
			],
		},
		formViewTierPricingPricePlanConfiguration: {
			formRows: [
				{
					title: 'Tier Pricing Settings',
					name: 'tierPricingSettings',
					hideIfEmpty: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'thresholdValueAttribute',
									text: 'Thresholds Value Attribute',
									type: 'list',
									listName: 'ThresholdValueAttribute',
								},
								{
									value: 'chargeAppliedAttribute',
									text: 'Charge Applied Attribute',
									type: 'list',
									listName: 'ChargeAppliedAttribute',
								},
								{
									value: 'unitOfMeasurement',
									text: 'Unit of Measurement',
									type: 'list',
									listName: 'UnitOfMeasurement',
								},
							],
						},
					],
				},
			],
		},
		formViewNonTierPricingPricePlanConfiguration: {
			formRows: [
				{
					title: 'MRC Pricing Settings',
					name: 'mrcPricingSettings',
					hideIfEmpty: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'mrc',
									text: 'MRC',
									type: 'money-input',
								},
								{
									value: 'mrcAggregationType',
									text: 'MRC Aggregation Type',
									type: 'text',
								},
								{
									value: 'frequency',
									text: 'Frequency',
									type: 'text',
								},
								{
									value: 'usageThresholdUnit',
									text: 'Usage Threshold Unit',
									type: 'text',
								},
								{
									value: 'usageThreshold',
									text: 'Usage Threshold',
									type: 'number-input',
								},
								{
									value: 'unitOfMeasurement',
									text: 'Unit of Measurement',
									type: 'text',
								},
							],
						},
					],
				},
			],
		},
		formViewPricePlanSuspendConfiguration: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'suspendFees',
									text: 'Suspend Charge',
									type: 'money-input',
								},
								{
									value: 'category.name',
									text: 'Price Plan Category',
									type: 'text',
								},
							],
						},
						{
							formFields: [
								{
									value: 'codeTaxCategory.name',
									text: 'Tax Category/Code',
									type: 'text',
								},
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
			],
		},
		formViewPricePlanAccess: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'accessFee',
									text: 'Access Fee',
									type: 'money-input',
								},
								{
									value: 'category.name',
									text: 'Price Plan Category',
									type: 'text-input',
								},
								{
									value: 'overrideCategory',
									text: 'Price Plan Category',
									type: 'custom',
									formField: 'category',
									tab: 'access',
									isOverride: true,
									hideIf: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'codeTaxCategory.name',
									text: 'Tax Category/Code',
									type: 'text',
								},
								{
									value: 'overrideCodeTaxCategory',
									text: 'Tax Category/Code',
									type: 'custom',
									formField: 'codeTaxCategory',
									tab: 'access',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
			],
		},
		formViewMRCGLAllocation: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'mrc',
									text: 'MRC',
									type: 'percentage',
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
									value: 'voice',
									text: 'Voice',
									type: 'percentage',
								},
							],
						},
						{
							formFields: [
								{
									value: 'sms',
									text: 'SMS',
									type: 'percentage',
								},
							],
						},
						{
							formFields: [
								{
									value: 'data',
									text: 'Data',
									type: 'percentage',
								},
							],
						},
					],
				},
			],
		},
		fromViewPriceGeneral: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'pricingCategory',
									text: 'Pricing Category',
									type: 'list',
									listName: 'PricingCategory',
								},
							],
						},
						{
							formFields: [
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
								},
							],
						},
						{
							formFields: [
								{
									value: 'configureIrgDefault',
									text: 'Configure as IRG Default',
									align: 'left',
									type: 'bool',
									display: true,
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
								},
								{
									value: 'chargeAppliedAttribute',
									text: 'Charge Applied Attribute',
									type: 'list',
									listName: 'ChargeAppliedAttribute',
								},
								{
									value: 'unitOfMeasurement',
									text: 'Unit of Measurement',
									type: 'list',
									listName: 'UnitOfMeasurement',
								},
								{
									value: 'scalarRounding',
									text: 'ScalarRounding',
									type: 'list',
									listName: 'ScalarRounding',
								},
								{
									value: 'scalarRoundingValue',
									text: 'ScalarRoundingValue',
									type: 'number-input',
								},
								{
									value: 'scalarRoundingUnit',
									text: 'ScalarRoundingUnit',
									type: 'text-input',
								},
								{
									value: 'costRounding',
									text: 'Cost Rounding',
									type: 'list',
									listName: 'CostRounding',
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
		formViewChangeRequestSuspendFeeAndRoamingRates: {
			formRows: [
				{
					title: 'Suspend Fee',
					name: 'suspendFee',
					formRowCols: [
						{
							formFields: [
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									editableIfActive: true,
								},
								{
									value: 'category.name',
									text: 'Price Plan Category',
									type: 'text',
								},
								{
									value: 'overrideCategory',
									text: 'Price Plan Category',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'mrc',
									text: 'MRC',
									type: 'money-input',
									editableIfActive: true,
								},
								{
									value: 'codeTaxCategory.name',
									text: 'Code Tax Category',
									type: 'text',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
			],
		},
		formViewChangeRequestSuspendDormancyFee: {
			formRows: [
				{
					title: 'Suspend/Dormancy Fee',
					name: 'suspendDormancyFee',
					formRowCols: [
						{
							formFields: [
								{
									value: 'feeType',
									text: 'Fee Type',
									type: 'text',
								},
								{
									value: 'mrc',
									text: 'MRC',
									type: 'money-input',
									editableIfActive: true,
								},
								{
									value: 'codeTaxCategory',
									text: 'Tax Category/Code',
									type: 'text',
									valueKey: 'codeTaxCategory.name',
								},
								{
									value: 'overrideCodeTaxCategory',
									text: 'Tax Category/Code',
									formField: 'codeTaxCategory',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'pricing',
									text: 'Price Type',
									type: 'text',
									valueKey: 'pricing.name',
								},
							],
						},
						{
							formFields: [
								{
									value: 'feeTypeLevel',
									text: 'Fee Type Level',
									type: 'text',
								},
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									editableIfActive: true,
								},
								{
									value: 'category.name',
									text: 'Price Plan Category',
									type: 'text',
								},
								{
									value: 'overrideCategory',
									text: 'Price Plan Category',
									type: 'custom',
									formField: 'category',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'suspendThresholdDays',
									text: 'Suspend Threshold Days',
									type: 'text',
									hideIf: 'pricing.name == "Dormancy Fee By Subscriber Counts"',
								},
							],
						},
					],
				},
			],
		},
		formViewChangeRequestDormancyFee: {
			formRows: [
				{
					title: 'Dormancy Fee',
					name: 'dormancyFee',
					formRowCols: [
						{
							formFields: [
								{
									value: 'pricing',
									text: 'Price Type',
									type: 'text',
									valueKey: 'pricing.name',
								},
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									editableIfActive: true,
								},
								{
									value: 'mrc',
									text: 'MRC',
									type: 'money-input',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'category.name',
									text: 'Price Plan Category',
									type: 'text',
								},
								{
									value: 'overrideCategory',
									text: 'Price Plan Category',
									formField: 'category',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'codeTaxCategory.name',
									text: 'Tax Category/Code',
									type: 'text',
								},
								{
									value: 'overrideCodeTaxCategory',
									text: 'Tax Category/Code',
									formField: 'codeTaxCategory',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'suspendThresholdDays',
									text: 'Suspend Threshold Days',
									type: 'text',
									hideIf: 'pricing.name == "Dormancy Fee By Subscriber Counts"',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
			],
		},
		formViewChangeRequestPromotionTreeView: {
			tree: [
				{
					root: true,
					children: [
						{
							name: 'Promotion Info',
							children: [
								{
									configuration: 'formViewPromotionInfo',
									valueKey: 'promotionInfo',
								},
							],
						},
						{
							name: 'Discount Structure',
							children: [
								{
									configuration: 'formViewDiscountStructure',
									headerConfiguration: 'headersTierDiscountSummary',
									valueKey: 'discountStructure',
								},
							],
						},
						{
							name: 'Eligibility Rule',
							children: [
								{
									eligibility: true,
								},
							],
						},
						{
							name: 'Charge Type Rule',
							children: [
								{
									chargeType: true,
								},
							],
						},
					],
				},
			],
		},
		formViewPromotionInfo: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'promotionName',
									text: 'Promotion Name',
									type: 'text',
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
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'promotionDescription',
									text: 'Promotion Description',
									type: 'text',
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
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'promotionStatus.name',
									text: 'Promotion Status',
									type: 'reference',
									referenceRepositoryName: 'repoPromoStatus',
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
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'priorityNum.name',
									text: 'Priority Number',
									type: 'text',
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
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'campaignPeriod',
									text: 'Campaign Period',
									type: 'bool',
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
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'campaignStartDate',
									text: 'Campaign Start Date',
									type: 'date-input',
								},
							],
						},
						{
							formFields: [
								{
									value: 'campaignEndDate',
									text: 'Campaign End Date',
									type: 'date-input',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'promotionPeriodType.name',
									text: 'Promotion Period Type',
									type: 'reference',
									referenceRepositoryName: 'repoPeriodType',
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
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'promotionDurationUnit.name',
									text: 'Promotion Duration',
									type: 'reference',
									referenceRepositoryName: 'repoPromoDuraion',
									hideIf: "promotionPeriodType.id!='Duration Based'",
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
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'promotionDurationAge',
									type: 'number-input',
									text: 'Days',
									hideIf: "promotionDurationUnit.id !='Days'",
								},
								{
									value: 'promotionDurationAge',
									type: 'number-input',
									text: 'Months',
									hideIf: "promotionDurationUnit.id !='Months'",
								},
								{
									value: 'promotionDurationAge',
									type: 'number-input',
									text: 'Years',
									hideIf: "promotionDurationUnit.id !='Years'",
								},
								{
									value: 'promotionDurationAge',
									type: 'number-input',
									text: 'Billing Periods',
									hideIf: "promotionDurationUnit.id !='Bill Periods'",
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
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'promotionStartDate',
									text: 'Promotion Start Date',
									type: 'date-input',
								},
							],
						},
						{
							formFields: [
								{
									value: 'promotionEndDate',
									text: 'Promotion End Date',
									type: 'date-input',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
			],
		},
		formViewDiscountStructure: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									text: 'Price Alteration Type',
									type: 'text',
									value: 'priceAlterationType',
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
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'discountPercentage',
									text: 'Discount Percentage',
									type: 'percentage',
									hideIf: 'deductionType == "amount"',
								},
								{
									value: 'flatRateAmount',
									text: 'Flat Rate Amount',
									type: 'money-input',
									prefix: '$',
									hideIf: 'deductionType == "percent"',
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
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'attribute.name',
									text: 'Attribute',
									type: 'reference',
									returnObject: true,
									referenceRepositoryName: 'repoAttribute',
								},
								{
									value: 'promotionUom',
									text: 'Unit Of Measurement',
									type: 'text',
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
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'deductionType',
									text: 'Deduction Type',
									type: 'text',
									hideIf: 'tieredPromotionFlag == "N"',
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
		formViewChangeRequestTloConfiguration: {
			formRows: [
				{
					title: 'TLO Configuration',
					name: 'tloDetails',
					formRowCols: [
						{
							formFields: [
								{
									value: 'templateId',
									text: 'TLO Template',
									type: 'reference',
									referenceRepositoryName: 'repoTloTemplate',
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
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'name',
									text: 'TLO Name',
									type: 'text-input',
								},
							],
						},
						{
							formFields: [
								{
									value: 'status',
									text: 'Status',
									type: 'list',
									listName: 'OfferingStatusDictionary',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'availableFrom',
									text: 'Available From',
									type: 'date-input',
								},
							],
						},
						{
							formFields: [
								{
									value: 'availableTo',
									text: 'Available To',
									type: 'date-input',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'brand',
									text: 'Brand',
									type: 'text-input',
									listName: 'tloBrand',
								},
							],
						},
						{
							formFields: [
								{
									value: 'partners',
									text: 'Link to Demo Partner',
									type: 'object',
									multiple: true,
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'compatibleBanOfferId',
									text: 'Compatible BAN Offer ID',
									type: 'reference',
									referenceRepositoryName: 'repoCompatibleBanOfferId',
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
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'restrictedUpgradedTo',
									text: 'Can be upgrade to',
									type: 'object',
									multiple: true,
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
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'simBankOfferId',
									text: 'SIM Bank Offer ID',
									type: 'reference',
									referenceRepositoryName: 'repoSimBankOfferId',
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
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'simBankTransactionFlag',
									text: 'Automatic SIM Bank Transition ',
									type: 'bool',
								},
								{
									value: 'moveToSimBankAfterDays',
									text: 'Move to SIM Bank After, Days',
									type: 'number-input',
								},
								{
									value: 'defaultOffering',
									text: 'Default Offering',
									type: 'bool',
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
				{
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
		formViewChangeRequestSloConfiguration: {
			formRows: [
				{
					title: 'SLO Configuration',
					name: 'sloDetails',
					formRowCols: [
						{
							formFields: [
								{
									value: 'templateId',
									text: 'SLO Template',
									type: 'reference',
									referenceRepositoryName: 'repoTloTemplate',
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
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'name',
									text: 'SLO Name',
									type: 'text-input',
								},
							],
						},
						{
							formFields: [
								{
									value: 'offerId',
									text: 'Offer ID',
									type: 'text-input',
								},
							],
						},
						{
							formFields: [
								{
									value: 'status',
									text: 'Status',
									type: 'list',
									listName: 'OfferingStatusDictionary',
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
									value: 'availableFrom',
									text: 'Available From',
									type: 'date-input',
								},
							],
						},
						{
							formFields: [
								{
									value: 'availableTo',
									text: 'Available To',
									type: 'date-input',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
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
									value: 'reapply',
									text: 'Reapply',
									type: 'text',
								},
							],
						},
					],
				},
			],
		},
		formViewChangeRequestSLOPPConfiguration: {
			formRows: [
				{
					title: 'SLO Pricing Configuration',
					name: 'SLOPricingConfiguration',
					formRowCols: [
						{
							formFields: [
								{
									value: 'mrc',
									text: 'MRC ($)',
									type: 'money-input',
								},
							],
						},
						{
							formFields: [],
						},
						{
							formFields: [],
						},
						{
							formFields: [
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
								},
							],
						},
						{
							formFields: [],
						},
						{
							formFields: [],
						},
						{
							formFields: [
								{
									value: 'validTo',
									text: 'Valid To',
									type: 'date-input',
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
		formViewChangeRequestSLOPP: {
			formRows: [
				{
					title: 'SLO Price Plan Parameters',
					name: 'SLOPricePlanParameters',
					formRowCols: [
						{
							formFields: [
								{
									value: 'sloName.name',
									text: 'SLO Name',
									type: 'text-input',
									hideIf: 'sloname',
								},
							],
						},
						{
							formFields: [
								{
									value: 'sloname',
									text: 'SLO Name',
									type: 'text-input',
									hideIf: 'sloName.name',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'pricePlanName',
									text: 'Price Plan Name',
									type: 'text-input',
									hideIf: 'tariffDesc',
								},
							],
						},
						{
							formFields: [
								{
									value: 'tariffDesc',
									text: 'Price Plan Name',
									type: 'text-input',
									hideIf: 'pricePlanName',
								},
							],
						},
						{
							formFields: [
								{
									value: 'tloPricePlansAssociation',
									text: 'TLO Price Plan Association',
									type: 'object',
									multiple: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'sloPricingType.name',
									text: 'SLO Pricing Type',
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
									value: 'pricePlanCategory.name',
									text: 'Price Plan Category',
									//referenceRepositoryName: 'repoPricePlanCategory',
									type: 'text-input',
								},
								{
									value: 'overrideCategory',
									text: 'Price Plan Category',
									formField: 'pricePlanCategory',
									//referenceRepositoryName: 'repoPricePlanCategory',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'taxCategory.name',
									text: 'Tax Category/Code',
									type: 'text-input',
									//referenceRepositoryName: 'repoChangeRequestCodeTaxCategory',
								},
								{
									value: 'overrideCodeTaxCategory',
									text: 'Tax Category/Code',
									formField: 'taxCategory',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'glAccount',
									text: 'MRC GL Account',
									type: 'text-input',
								},
								{
									value: 'overrideGlAccount',
									text: 'MRC GL Account',
									type: 'custom',
									formField: 'glAccount',
									isOverride: true,
									hideIf: '!glAccount',
								},
								{
									value: 'glAccountDesc',
									text: 'GL Account Description',
									type: 'text-input',
								},
								{
									value: 'overrideGlDesc',
									text: 'GL Account Description',
									type: 'custom',
									formField: 'glAccountDesc',
									isOverride: true,
									hideIf: '!glAccountDesc',
								},
							],
						},
						{
							formFields: [
								{
									value: 'mrcCharge',
									text: 'MRC Charge',
									type: 'bool',
								},
								{
									value: 'displayOnInvoice',
									text: 'Display on Invoice',
									type: 'bool',
								},
								{
									value: 'prorateMRC',
									text: 'Pro-Rate MRC',
									type: 'bool',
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
									value: 'invoiceLineItem',
									text: 'Invoice Line Item',
									type: 'text',
									hideIf: 'invoiceLineItem.length === 0',
									multiple: true,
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

		formViewChangeRequestPricePlanTreeView: {
			tree: [
				{
					root: true,
					children: [
						{
							name: 'Pricing Configuration',
							children: [
								{
									configuration: 'formViewPricePlanConfiguration',
								},
							],
						},
						{
							name: 'Prices',
							children: [
								{
									name: 'MRC',
									children: [
										{
											configuration: 'formViewMRCPricePlanConfiguration',
											valueKey: 'mrc',
										},
										{
											configuration: 'formViewTierPricingPricePlanConfiguration',
											valueKey: 'mrc',
											showIf: 'Tier Pricing',
										},
										{
											headerConfiguration: 'headersTierPriceSummary',
											valueKey: 'mrc.tierPricing',
											showIf: 'Tier Pricing',
										},
										{
											configuration: 'formViewNonTierPricingPricePlanConfiguration',
											valueKey: 'mrc',
											showIf: 'Non-Tiered',
										},
									],
								},
								{
									name: 'Suspend',
									children: [
										{
											configuration: 'formViewPricePlanSuspendConfiguration',
											valueKey: 'suspend',
										},
									],
								},
								{
									name: 'Access',
									children: [
										{
											configuration: 'formViewPricePlanAccess',
											valueKey: 'access',
										},
									],
								},
								{
									name: 'DATA',
									children: [
										{
											configuration: 'fromViewPriceGeneral',
											valueKey: 'data',
											showIf: 'Tier Pricing',
										},
										{
											headerConfiguration: 'headersTierPriceSummary',
											valueKey: 'data.tierPricing',
										},
										{
											headerConfiguration: 'headersStandardPricingSummary',
											valueKey: 'data.pricing',
											heading: 'Standard Pricing',
											showIf: 'Standard Pricing',
										},
									],
								},
								{
									name: 'VOICE',
									children: [
										{
											configuration: 'fromViewPriceGeneral',
											valueKey: 'voice',
											showIf: 'Tier Pricing',
										},
										{
											headerConfiguration: 'headersTierPriceSummary',
											valueKey: 'voice.tierPricing',
										},
										{
											headerConfiguration: 'headersStandardPricingSummary',
											valueKey: 'voice.pricing',
											heading: 'Standard Pricing',
											showIf: 'Standard Pricing',
										},
									],
								},
								{
									name: 'SMS',
									children: [
										{
											configuration: 'fromViewPriceGeneral',
											valueKey: 'sms',
											showIf: 'Tier Pricing',
										},
										{
											headerConfiguration: 'headersTierPriceSummary',
											valueKey: 'sms.tierPricing',
										},
										{
											headerConfiguration: 'headersStandardPricingSummary',
											valueKey: 'sms.pricing',
											heading: 'Standard Pricing',
											showIf: 'Standard Pricing',
										},
									],
								},
								{
									name: 'MMS',
									children: [
										{
											configuration: 'fromViewPriceGeneral',
											valueKey: 'mms',
											showIf: 'Tier Pricing',
										},
										{
											headerConfiguration: 'headersTierPriceSummary',
											valueKey: 'mms.tierPricing',
										},
										{
											headerConfiguration: 'headersStandardPricingSummary',
											valueKey: 'mms.pricing',
											heading: 'Standard Pricing',
											showIf: 'Standard Pricing',
										},
									],
								},
								{
									name: 'ILD VOICE',
									children: [
										{
											headerConfiguration: 'headersIldVoicePricePlanSummary',
											valueKey: 'ildVoice.countries',
										},
									],
								},
								{
									name: 'INTL VOICE',
									children: [
										{
											headerConfiguration: 'headersChangeRequestInternationalPricePlan',
											valueKey: 'irpVoice',
										},
									],
								},
								{
									name: 'INTL SMS',
									children: [
										{
											headerConfiguration: 'headersChangeRequestInternationalPricePlan',
											valueKey: 'irpSms',
										},
									],
								},
								{
									name: 'INTL DATA',
									children: [
										{
											headerConfiguration: 'headersChangeRequestInternationalPricePlan',
											valueKey: 'irpData',
										},
									],
								},
								{
									name: 'D/A VOICE',
									children: [
										{
											headerConfiguration: 'headersDAVoicePricePlan',
											valueKey: 'daVoice.pricing',
										},
									],
								},
								{
									name: 'Combined Units',
									children: [
										{
											configuration: 'formCombinedUnitsPricePlanView',
											valueKey: 'combinedUnits',
										},
									],
								},
							],
						},
					],
				},
			],
		},
		formViewModifyChangeRequestPricePlanTreeView: {
			tree: [
				{
					root: true,
					children: [
						{
							name: 'Pricing Configuration',
							children: [
								{
									configuration: 'formViewPricePlanConfiguration',
								},
							],
						},
						{
							name: 'Prices',
							children: [
								{
									name: 'MRC',
									children: [
										{
											configuration: 'formViewModifyMRCPricePlanConfiguration',
											valueKey: 'mrc',
											tables: [
												{
													headerConfiguration: 'headersTierPriceSummary',
													valueKey: 'tierPricing',
												},
											],
										},
									],
								},
								{
									name: 'Suspend',
									children: [
										{
											configuration: 'formViewPricePlanSuspendConfiguration',
											valueKey: 'suspend',
										},
									],
								},
								{
									name: 'Access',
									children: [
										{
											configuration: 'formViewPricePlanAccess',
											valueKey: 'access',
										},
									],
								},
								{
									name: 'DATA',
									children: [
										{
											configuration: 'fromViewPriceGeneral',
											valueKey: 'data',
											tables: [
												{
													headerConfiguration: 'headersTierPriceSummary',
													valueKey: 'tierPricing',
												},
												{
													headerConfiguration: 'headersStandardPricingSummary',
													valueKey: 'pricing',
													heading: 'Standard Pricing',
												},
											],
										},
									],
								},
								{
									name: 'VOICE',
									children: [
										{
											configuration: 'fromViewPriceGeneral',
											valueKey: 'voice',
											tables: [
												{
													headerConfiguration: 'headersTierPriceSummary',
													valueKey: 'tierPricing',
												},
												{
													headerConfiguration: 'headersStandardPricingSummary',
													valueKey: 'pricing',
													heading: 'Standard Pricing',
												},
											],
										},
									],
								},
								{
									name: 'SMS',
									children: [
										{
											configuration: 'fromViewPriceGeneral',
											valueKey: 'sms',
											tables: [
												{
													headerConfiguration: 'headersTierPriceSummary',
													valueKey: 'tierPricing',
												},
												{
													headerConfiguration: 'headersStandardPricingSummary',
													valueKey: 'pricing',
													heading: 'Standard Pricing',
												},
											],
										},
									],
								},
								{
									name: 'MMS',
									children: [
										{
											configuration: 'fromViewPriceGeneral',
											valueKey: 'mms',
											tables: [
												{
													headerConfiguration: 'headersTierPriceSummary',
													valueKey: 'tierPricing',
												},
												{
													headerConfiguration: 'headersStandardPricingSummary',
													valueKey: 'pricing',
													heading: 'Standard Pricing',
												},
											],
										},
									],
								},
								{
									name: 'INTL VOICE',
									children: [
										{
											configuration: 'fromViewPriceGeneral',
											valueKey: 'irpVoice',
											tables: [
												{
													headerConfiguration: 'headersChangeRequestInternationalPricePlan',
													valueKey: 'countries',
												},
											],
										},
									],
								},
								{
									name: 'INTL SMS',
									children: [
										{
											configuration: 'fromViewPriceGeneral',
											valueKey: 'irpSms',
											tables: [
												{
													headerConfiguration: 'headersChangeRequestInternationalPricePlan',
													valueKey: 'countries',
												},
											],
										},
									],
								},
								{
									name: 'INTL DATA',
									children: [
										{
											configuration: 'fromViewPriceGeneral',
											valueKey: 'irpData',
											tables: [
												{
													headerConfiguration: 'headersChangeRequestInternationalPricePlan',
													valueKey: 'countries',
												},
											],
										},
									],
								},
								{
									name: 'D/A VOICE',
									children: [
										{
											configuration: 'formViewDAVoiceForm',
											valueKey: 'daVoice',
											tables: [
												{
													headerConfiguration: 'headersDAVoicePricePlan',
													valueKey: 'pricing',
												},
											],
										},
									],
								},
								{
									name: 'Combined Units',
									children: [
										{
											configuration: 'formCombinedUnitsPricePlanView',
											valueKey: 'combinedUnits',
										},
									],
								},
								{
									name: 'ILD VOICE',
									children: [
										{
											configuration: 'fromViewPriceGeneral',
											valueKey: 'ildVoice',
											tables: [
												{
													headerConfiguration: 'headersIldVoicePricePlanSummary',
													valueKey: 'countries',
												},
											],
										},
									],
								},
							],
						},
					],
				},
			],
		},
		formViewChangeRequestOfferingsTreeView: {
			tree: [
				{
					root: true,
					children: [
						{
							name: 'TLO Configuration',
							children: [
								{
									configuration: 'formViewChangeRequestTloConfiguration',
								},
							],
						},
						{
							name: 'TLO Characteristics',
							children: [
								{
									headerConfiguration: 'headersTloCharacteristicSummary',
								},
							],
						},
						{
							name: 'SLO Configuration',
							children: [
								{
									headerConfiguration: 'headersChangeRequestSLOConfigurationSummary',
								},
							],
						},
						{
							name: 'Business Rules',
							children: [
								{
									name: 'Default Rules',
									children: [
										{
											headerConfiguration: 'headersChangeRequestBusinessRules',
										},
									],
								},
							],
						},
					],
				},
			],
		},
		formViewBulkTreeView: {
			tree: [
				{
					root: true,
					children: [
						{
							valueKey: 'bulkTable',
						},
					],
				},
			],
		},
		formViewChangeRequestSecondLevelOfferingsTreeView: {
			tree: [
				{
					root: true,
					children: [
						{
							name: 'SLO Configuration',
							children: [
								{
									configuration: 'formViewChangeRequestSloConfiguration',
								},
							],
						},
						{
							name: 'SLO Characteristics',
							children: [
								{
									headerConfiguration: 'headersSLOCharacteristicsSummary',
								},
							],
						},
					],
				},
			],
		},
		formViewChangeRequestSecondLevelPricingTreeView: {
			tree: [
				{
					root: true,
					children: [
						{
							name: 'SLO Price Plan Parameters',
							children: [
								{
									configuration: 'formViewChangeRequestSLOPP',
								},
							],
						},
						{
							name: 'SLO Pricing Configuration',
							children: [
								{
									configuration: 'formViewChangeRequestSLOPPConfiguration',
								},
							],
						},
					],
				},
			],
		},
		formViewChangeRequestOtcFeeTreeView: {
			tree: [
				{
					root: true,
					children: [
						{
							name: 'One Time Charge Fee',
							children: [
								{
									configuration: 'formViewOTCFeeConfiguration',
								},
							],
						},
						{
							name: 'Tiers',
							children: [
								{
									configuration: 'headersTierPriceSummary',
									valueKey: 'otcFeeTiers',
								},
							],
						},
						{
							name: 'Exceptions',
							children: [
								{
									configuration: 'headersViewOTCExceptions',
									valueKey: 'otcFeeExceptions',
								},
							],
						},
					],
				},
			],
		},
		formViewSuspendFeeTreeView: {
			tree: [
				{
					root: true,
					children: [
						{
							name: 'SuspendFee',
							children: [
								{
									configuration: 'headersChangeRequestServiceFeeChargeSummary',
								},
							],
						},
					],
				},
			],
		},
		formViewIrgTreeView: {
			tree: [
				{
					root: true,
					children: [
						{
							name: 'Irg',
							children: [
								{
									configuration: 'headersChangeRequestInternationalPricePlanIrg',
								},
							],
						},
					],
				},
			],
		},
		formViewChangeRequestSecondLevelModifyPricingTreeView: {
			tree: [
				{
					root: true,
					children: [
						{
							name: 'SLO Price Plan Parameters',
							children: [
								{
									configuration: 'formViewChangeRequestSLOPP',
								},
							],
						},
						{
							name: 'SLO Pricing Configuration',
							children: [
								{
									configuration: 'formViewChangeRequestSLOPPConfiguration',
									valueKey: 'sloPricingConfiguration',
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersTierPriceSummary: [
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
				type: 'text',
				align: 'left',
				display: true,
			},
			{
				value: 'from',
				text: 'From',
				type: 'text',
				align: 'left',
				display: true,
			},
			{
				value: 'to',
				text: 'To',
				type: 'text',
				align: 'left',
				display: true,
			},
			{
				value: 'amount',
				text: 'Amount',
				type: 'text',
				align: 'left',
				display: true,
			},
		],
		headersViewOTCExceptions: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'brand',
				text: 'Brand',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'pricePlanExceptions',
				text: 'Price Plan Exceptions',
				align: 'left',
				display: true,
				type: 'object',
				multiple: true,
			},
			{
				value: 'tloExceptions',
				text: 'TLO Exceptions',
				align: 'left',
				display: true,
				multiple: true,
				type: 'object',
			},
			{
				value: 'spidExceptions',
				text: 'SPID Exceptions',
				align: 'left',
				display: true,
				type: 'text',
				multiple: true,
			},
		],
		headersStandardPricingSummary: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
				sortable: false,
			},
			{
				value: 'pricingType',
				text: 'Pricing Type',
				type: 'text',
				align: 'left',
				display: true,
				sortable: false,
			},
			{
				value: 'customizedPricing',
				text: 'Customized Pricing',
				align: 'left',
				type: 'bool',
				display: false,
				sortable: false,
			},
			{
				value: 'pricingName',
				text: 'Pricing Name',
				align: 'left',
				type: 'text',
				display: true,
				sortable: false,
			},
			{
				value: 'eventClassCostBand',
				text: 'Event Class | Cost Band',
				align: 'left',
				type: 'tags',
				hideHash: true,
				display: true,
				sortable: false,
			},
			{
				value: 'validFrom',
				text: 'Valid From',
				align: 'left',
				type: 'datetime',
				display: false,
				sortable: false,
			},
			{
				value: 'mrcIncdOverage',
				text: 'Included in MRC',
				align: 'left',
				type: 'custom',
				display: true,
				sortable: false,
			},
			{
				value: 'overageCharge',
				text: '($) Overage Charge',
				align: 'left',
				type: 'custom',
				display: true,
				sortable: false,
			},
			{
				value: 'charge',
				text: '($) Charge',
				align: 'left',
				type: 'custom',
				display: true,
				sortable: false,
			},
			{
				value: 'measurement',
				text: 'Measurement',
				align: 'left',
				type: 'list',
				listName: 'UnitOfMeasurement',
				display: false,
				sortable: false,
			},
			{
				value: 'costRounding',
				text: 'Cost Rounding',
				type: 'list',
				listName: 'CostRounding',
				align: 'left',
				display: false,
				sortable: false,
			},
			{
				value: 'scalarRounding',
				text: 'ScalarRounding',
				align: 'left',
				type: 'list',
				listName: 'ScalarRounding',
				display: false,
				sortable: false,
			},
			{
				value: 'scalarRoundingValue',
				text: 'ScalarRoundingValue',
				type: 'text',
				align: 'left',
				display: false,
				sortable: false,
			},
			{
				value: 'scalarRoundingUnit',
				text: 'ScalarRoundingUnit',
				type: 'text',
				display: false,
				sortable: false,
			},
		],
		headersTloCharacteristicSummary: [
			{
				value: 'name',
				text: 'Name',
				align: 'left',
				display: true,
			},
			{
				value: 'value',
				text: 'Value',
				align: 'left',
				display: true,
			},
			{
				value: 'defaultOverrides',
				text: 'Override',
				align: 'left',
				type: 'bool',
				display: true,
			},
		],
		headersChangeRequestSLOConfigurationSummary: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'slo',
				text: 'SLO',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'defaultBehavior',
				text: 'Selected',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'mandatory',
				text: 'Mandatory',
				align: 'left',
				display: true,
				type: 'bool',
			},
		],
		headersSLOCharacteristicsSummary: [
			{
				value: 'name',
				text: 'Characteristics Name',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'typeOfValue',
				text: 'Data Type',
				align: 'left',
				display: true,
				type: 'list',
				listName: 'CharacteristicTypeDictionary',
			},
			{
				value: 'min',
				text: 'Min',
				align: 'left',
				display: true,
				type: 'number',
			},
			{
				value: 'max',
				text: 'Max',
				align: 'left',
				display: true,
				type: 'number',
			},
			{
				value: 'characteristicValues',
				text: 'Available values',
				align: 'left',
				display: true,
				type: 'custom',
			},
			{
				value: 'defaultVal',
				text: 'Default value',
				align: 'left',
				display: true,
				type: 'custom',
			},
			{
				value: 'defaultOverrides',
				text: 'Override',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'externalName',
				text: 'External Name',
				align: 'left',
				display: true,
				type: 'text',
			},
		],
	},
};
