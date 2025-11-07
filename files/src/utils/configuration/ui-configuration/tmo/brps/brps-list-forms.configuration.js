export default {
	entityForms: {
		formViewChangeRequestBrpsTreeView: {
			tree: [
				{
					root: true,
					children: [
						{
							name: 'BRPS Terms',
							children: [
								{
									configuration: 'formBrpsSummaryView',
									valueKey: 'brpsTerms',
								},
							],
						},
						{
							name: 'BRPS Revenue',
							children: [
								{
									configuration: 'headersBrpsRevenueSummary',
									valueKey: 'brpsRevenue',
								},
							],
						},
					],
				},
			],
		},
		formBrpsOverviewView: {
			formRows: [
				{
					name: 'brpsOverview',
					formRowCols: [
						{
							formFields: [
								{
									value: 'billingAccount',
									text: 'Billing Account',
									type: 'text-input',
								},
								{
									value: 'brpsDuration',
									text: 'BRPS Duration (Months)',
									type: 'text-input',
									tooltipMessageCode: 'formBrps.brpsDuration',
								},
								{
									value: 'showProgress',
									text: 'Show BRPS Progress On Invoice',
									type: 'text-input',
									tooltipMessageCode: 'formBrps.showProgress',
								},
							],
						},
						{
							formFields: [
								{
									value: 'primaryPartner.name',
									text: 'Partner Name',
									type: 'text-input',
								},
								{
									value: 'brpsTermStartDate',
									text: 'BRPS Term Start Date',
									type: 'date-input',
								},
								{
									value: 'total',
									text: 'Target BRPS ($)',
									type: 'money',
									tooltipMessageCode: 'formBrps.brpsTargetSubValue',
								},
							],
						},
						{
							formFields: [
								{
									value: 'brpsTargetSetId',
									text: 'BRPS Target Set ID',
									type: 'text-input',
									tooltipMessageCode: 'formBrps.brpsTargetSetId',
								},
								{
									value: 'brpsTermEndDate',
									text: 'BRPS Term End Date',
									type: 'date-input',
								},
							],
						},
					],
				},
			],
		},
		formBrpsShortfallView: {
			formRows: [
				{
					name: 'shortfall',
					formRowCols: [
						{
							formFields: [
								{
									value: 'chargedToInvoice.name',
									text: 'Charged To Invoice',
									type: 'text-input',
									tooltipMessageCode: 'formBrps.chargedToInvoice',
								},
								{
									value: 'shortfallDuration',
									text: 'Duration (Months)',
									type: 'text-input',
									tooltipMessageCode: 'formBrps.duration',
								},
							],
						},
						{
							formFields: [
								{
									value: 'shortfallChargeSchedule.name',
									text: 'Shortfall Charge Schedule',
									type: 'text-input',
									tooltipMessageCode: 'formBrps.shortFallChargeSchedule',
								},
							],
						},
						{
							formFields: [
								{
									value: 'chargedShortfallTo.name',
									text: 'Charge Shortfall To',
									type: 'text-input',
									tooltipMessageCode: 'formBrps.chargedShortfallTo',
								},
							],
						},
					],
				},
			],
		},
		formBrpsSummaryView: {
			formRows: [
				{
					name: 'Brps',
					formRowCols: [
						{
							title: 'BRPS Overview',
							formFields: [
								{
									value: 'brpsTargetSetId',
									text: 'BRPS Target Set ID',
									type: 'text-input',
								},
								{
									value: 'primaryPartner.name',
									text: 'Partner Name',
									type: 'text-input',
								},
								{
									value: 'brpsDuration',
									text: 'BRPS Duration (Months)',
									type: 'text-input',
								},
								{
									value: 'total',
									text: 'Target BRPS ($)',
									type: 'money',
								},
								{
									value: 'showProgress',
									text: 'Show BRPS Progress On Invoice',
									type: 'bool',
								},
								{
									value: 'brpsTermStartDate',
									text: 'BRPS Term Start Date',
									type: 'date-input',
								},
								{
									value: 'brpsTermEndDate',
									text: 'BRPS Term End Date',
									type: 'date-input',
								},
							],
						},
						{
							title: 'Shortfall',
							formFields: [
								{
									value: 'chargedToInvoice.name',
									text: 'Charged To Invoice',
									type: 'text-input',
								},
								{
									value: 'chargedShortfallTo.name',
									text: 'Charge Shortfall To',
									type: 'text-input',
								},
								{
									value: 'shortfallChargeSchedule.name',
									text: 'Shortfall Charge Schedule',
									type: 'text-input',
								},
								{
									value: 'shortfallDuration',
									text: 'Duration (Months)',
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
		headersBrpsRevenue: {
			enableServerPagination: false,
			headers: [
				{
					value: 'partner.name',
					text: 'Partner Name',
					align: 'left',
					type: 'text',
					display: true,
					link: true,
				},
				{
					value: 'qr.name',
					text: 'Revenue',
					align: 'left',
					display: true,
					type: 'text',
					tooltipMessageCode: 'formBrps.revenue',
				},
				{
					value: 'startDate',
					display: true,
					text: 'Start Date',
					type: 'date',
					align: 'left',
				},
				{
					value: 'endDate',
					display: true,
					text: 'End Date',
					align: 'left',
					type: 'date',
				},
				{
					value: 'brand',
					text: 'Brand Name',
					type: 'text',
					display: true,
					tooltipMessageCode: 'formBrps.brandName',
				},
				{
					value: 'plansNames',
					text: 'Price Plan Name',
					type: 'object',
					display: true,
					multiple: true,
					tooltipMessageCode: 'formBrps.pricePlanName',
				},
			],
		},
		headersBrpsRevenueSummary: {
			enableServerPagination: false,
			headers: [
				{
					value: 'partner.name',
					text: 'Partner Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'qr.name',
					text: 'Revenue',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'brand',
					text: 'Brand',
					type: 'text',
					display: true,
				},
				{
					value: 'plansNames',
					text: 'Price Plan Name',
					type: 'object',
					display: true,
					multiple: true,
				},
			],
		},
		headersBrpsAccount: {
			enableServerPagination: true,
			headers: [
				{
					value: 'id',
					text: 'BRPS ID',
					align: 'left',
					display: false,
					width: 160,
				},
				{
					value: 'brpsName',
					text: 'BRPS Name',
					align: 'left',
					type: 'text',
					display: true,
					width: 220,
					link: true,
					nameKey: 'brpsName',
					linkTypeOverride: 'BrpsDetails',
					tooltipMessageCode: 'formBrps.brpsName',
				},
				{
					value: 'brpsTargetSetId',
					text: 'BRPS Target Set ID',
					type: 'text',
					align: 'left',
					display: true,
					width: 120,
					tooltipMessageCode: 'formBrps.brpsTargetSetId',
				},
				{
					value: 'partner.name',
					text: 'Partner Name',
					align: 'left',
					type: 'text',
					display: true,
					link: true,
					width: 120,
				},
				{
					value: 'partnerCategory',
					text: 'Partner Category',
					filterType: 'list',
					listName: 'partnerCategory',
					align: 'left',
					display: true,
					type: 'text',
					valueKey: 'partnerCategory.name',
					useNameAsId: true,
					useValueKeyOnQuery: true,
					width: 85,
					tooltipMessageCode: 'formBrps.partnerCategory',
				},
				{
					value: 'shortFallChargeSchedule.name',
					text: 'Shortfall Charge Schedule',
					type: 'text-input',
					noTextTruncate: true,
					display: true,
					width: 120,
					tooltipMessageCode: 'formBrps.shortFallChargeSchedule',
				},
				{
					value: 'duration',
					text: 'Duration (Months)',
					align: 'left',
					display: true,
					type: 'text',
					width: 70,
					tooltipMessageCode: 'formBrps.duration',
				},
				{
					value: 'brpsBillCycleCloseDate',
					text: 'Bill Cycle Day',
					align: 'left',
					display: true,
					type: 'text',
					width: 70,
				},
				{
					value: 'brpsTermStartDate',
					text: 'BRPS Term Start Date',
					align: 'left',
					type: 'date',
					display: true,
					width: 80,
				},
				{
					value: 'brpsTermEndDate',
					text: 'BRPS Term End Date',
					align: 'left',
					type: 'date',
					display: true,
					width: 80,
				},
				{
					value: 'brpsTargetSubValue',
					text: 'Target BRPS ($)',
					align: 'left',
					type: 'money',
					display: true,
					width: 100,
					tooltipMessageCode: 'formBrps.brpsTargetSubValue',
				},
				{
					value: 'brpsStatus',
					text: 'BRPS Status',
					align: 'left',
					type: 'color-status',
					display: true,
					listName: 'mpgStatusList',
					filterType: 'list',
					filterMultiple: false,
					width: 150,
				},
			],
		},
		headersPartnerBrps: {
			enableServerPagination: true,
			headers: [
				{
					value: 'id',
					text: 'BRPS ID',
					align: 'left',
					display: false,
					width: 160,
				},
				{
					value: 'brpsName',
					text: 'BRPS Name',
					align: 'left',
					type: 'text',
					display: true,
					width: 220,
					link: true,
					nameKey: 'brpsName',
					linkTypeOverride: 'BrpsDetails',
					tooltipMessageCode: 'formBrps.brpsName',
				},
				{
					value: 'brpsTargetSetId',
					text: 'BRPS Target Set ID',
					type: 'text',
					align: 'left',
					display: true,
					width: 120,
					tooltipMessageCode: 'formBrps.brpsTargetSetId',
				},
				{
					value: 'partnerCategory',
					text: 'Partner Category',
					filterType: 'list',
					listName: 'partnerCategory',
					align: 'left',
					display: true,
					type: 'text',
					valueKey: 'partnerCategory.name',
					useNameAsId: true,
					useValueKeyOnQuery: true,
					width: 85,
					tooltipMessageCode: 'formBrps.partnerCategory',
				},
				{
					value: 'shortFallChargeSchedule.name',
					text: 'Shortfall Charge Schedule',
					type: 'text-input',
					noTextTruncate: true,
					display: true,
					width: 120,
					tooltipMessageCode: 'formBrps.shortFallChargeSchedule',
				},
				{
					value: 'duration',
					text: 'Duration (Months)',
					align: 'left',
					display: true,
					type: 'text',
					width: 70,
					tooltipMessageCode: 'formBrps.duration',
				},
				{
					value: 'brpsBillCycleCloseDate',
					text: 'Bill Cycle Day',
					align: 'left',
					display: true,
					type: 'text',
					width: 70,
				},
				{
					value: 'brpsTermStartDate',
					text: 'BRPS Term Start Date',
					align: 'left',
					type: 'date',
					display: true,
					width: 80,
				},
				{
					value: 'brpsTermEndDate',
					text: 'BRPS Term End Date',
					align: 'left',
					type: 'date',
					display: true,
					width: 80,
				},
				{
					value: 'brpsTargetSubValue',
					text: 'Target BRPS ($)',
					align: 'left',
					type: 'money',
					display: true,
					width: 100,
					tooltipMessageCode: 'formBrps.brpsTargetSubValue',
				},
				{
					value: 'brpsStatus',
					text: 'BRPS Status',
					align: 'left',
					type: 'color-status',
					display: true,
					listName: 'mpgStatusList',
					filterType: 'list',
					filterMultiple: false,
					width: 150,
				},
			],
		},
	},
};
