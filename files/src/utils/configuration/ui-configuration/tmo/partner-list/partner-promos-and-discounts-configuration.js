export default {
	entityForms: {
		formViewPromotionInfoConfigurationForm: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'promotionName',
									text: 'Promotion Name',
									type: 'text',
									tooltipMessageCode: 'formPromotionInfo.promotionName',
								},
								{
									value: 'priorityNum',
									text: 'Priority Number',
									type: 'text',
									tooltipMessageCode: 'formPromotionInfo.priorityNum',
								},
								{
									value: 'promotionStatus',
									text: 'Promotion Status',
									type: 'text',
									tooltipMessageCode: 'formPromotionInfo.promotionStatus',
								},
								{
									value: 'assessmentStartDat',
									text: 'Campaign Start Date',
									type: 'date-input',
									tooltipMessageCode: 'formPromotionInfo.campaignStartDate',
								},
								{
									value: 'assessmentEndDat',
									text: 'Campaign End Date',
									type: 'date-input',
									tooltipMessageCode: 'formPromotionInfo.campaignEndDate',
								},
								{
									value: 'promotionDescription',
									text: 'Promotion Description',
									type: 'text',
									tooltipMessageCode: 'formPromotionInfo.promotionDescription',
								},
								{
									value: 'promotionInvoiceDescription',
									text: 'Promotion Invoice Description',
									type: 'text',
									tooltipMessageCode: 'formPromotionInfo.promotionInvoiceDescription',
								},
							],
						},
						{
							formFields: [
								{
									value: 'discountPeriodType.id',
									text: 'Promotion Period Type',
									type: 'text',
									tooltipMessageCode: 'formPromotionInfo.promotionPeriodType',
								},
								{
									value: 'discountAge',
									text: 'Promotion Duration',
									type: 'text',
									hideIf:
										'discountAgeUnits == "Bill Periods" || discountPeriodType.id == "Calendar Based"',
									tooltipMessageCode: 'formPromotionInfo.promotionDurationUnitDurationBased',
								},
								{
									value: 'discountAgeUnits',
									text: 'Promotion Duration Units',
									type: 'text',
									hideIf: 'discountPeriodType.id == "Calendar Based"',
								},
								{
									value: 'promotionStartDate',
									text: 'Promotion Start Date',
									type: 'date-input',
									hideIf: 'discountPeriodType.id == "Duration Based"',
								},
								{
									value: 'promotionEndDate',
									text: 'Promotion End Date',
									type: 'date-input',
									hideIf: 'discountPeriodType.id == "Duration Based"',
								},
							],
						},
					],
				},
			],
		},
		formViewDiscountStructureConfigurationForm: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'priceAlterationType',
									text: 'Price Alteration Type',
									type: 'text',
									tooltipMessageCode: 'formPromotionInfo.priceAlterationType',
								},
								{
									value: 'deductionType',
									text: 'Deduction Type',
									type: 'text',
									tooltipMessageCode: 'formPromotionInfo.deductionType',
								},
								{
									value: 'percentage',
									text: 'Discount Percentage, %',
									type: 'number',
									hideIf: 'tieredPromotionFlag == "Y"',
								},
								{
									value: 'flatRateAmt',
									text: 'Flat Rate Amount',
									prefix: '$',
									type: 'money-input',
									hideIf: 'tieredPromotionFlag == "Y"',
								},
								{
									value: 'tierAttribute.name',
									text: 'Attribute',
									hideIf: 'tieredPromotionFlag == "N"',
								},
								{
									value: 'tierAttributeUOM',
									text: 'Unit of Measurement',
									type: 'text',
									hideIf: 'tieredPromotionFlag == "N"',
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersPartnerPromosAndDiscounts: {
			enableServerPagination: false,
			headers: [
				{
					value: 'promotionName',
					text: 'Promotion Name',
					align: 'left',
					display: true,
					type: 'text',
					link: true,
					nameKey: 'promotionName',
				},
				{
					value: 'promotionDescription',
					text: 'Description',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'promotionInvoiceDescription',
					text: 'Invoice Description',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'priorityNum',
					text: 'Priority',
					align: 'left',
					display: true,
					type: 'text',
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
		headersTierDiscountSummary: [
			{
				value: 'name',
				text: 'Tiers',
				type: 'text',
				align: 'left',
				display: true,
			},
			{
				value: 'volumeRange',
				text: 'Volume Range',
				type: 'text',
				align: 'left',
				display: true,
			},
			{
				value: 'discount',
				text: 'Discount',
				type: 'text',
				align: 'left',
				display: true,
			},
		],
	},
};
