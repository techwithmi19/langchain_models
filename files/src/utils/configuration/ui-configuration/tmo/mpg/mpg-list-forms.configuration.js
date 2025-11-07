export default {
	entityForms: {
		formViewChangeRequestMpgTreeView: {
			tree: [
				{
					root: true,
					children: [
						{
							name: 'MPG Terms',
							children: [
								{
									configuration: 'formMpgSummaryView',
									valueKey: 'mpgTerms',
								},
							],
						},
						{
							name: 'MPG Commitment / Charge Period',
							children: [
								{
									configuration: 'headerCommitmentChargePeriodSummary',
									valueKey: 'commitments',
								},
							],
						},
						{
							name: 'MPG Qualifying Revenue',
							children: [
								{
									configuration: 'headersViewMpgQr',
									valueKey: 'qrList',
								},
							],
						},
					],
				},
			],
		},
		formViewMpgDeletedTreeView: {
			tree: [
				{
					root: true,
					name: 'Pending Delete MPGS',
					children: [
						{
							valueKey: 'mpgDeleted',
						},
					],
				},
			],
		},
		formMpgSummaryView: {
			formRows: [
				{
					name: 'mpgSummary',
					formRowCols: [
						{
							title: 'MPG Overview',
							formFields: [
								{
									value: 'mpgName',
									text: 'MPG Name',
									type: 'text-input',
									noTextTruncate: true,
								},
								{
									value: 'primaryPartner.name',
									text: 'Primary Partner',
									type: 'text-input',
									noTextTruncate: true,
								},
								{
									value: 'associatedPartners',
									text: 'Associated Partners',
									type: 'object',
									noTextTruncate: true,
									multiple: true,
								},
								{
									value: 'duration',
									text: 'Duration (Months)',
									type: 'text-input',
									noTextTruncate: true,
								},
								{
									value: 'total',
									text: 'Total MPG ($)',
									type: 'money',
								},
								{
									value: 'carryoverTo.name',
									text: 'Excess Carryover To',
									type: 'text-input',
									noTextTruncate: true,
								},
								{
									value: 'showProgress',
									text: 'Show MPG Progress On Invoice',
									type: 'bool',
								},
							],
						},
						{
							title: 'Early Termination Fee',
							formFields: [
								{
									value: 'feeBasedOn.name',
									text: 'Fee Based On',
									type: 'text-input',
									noTextTruncate: true,
								},
								{
									value: 'fee',
									text: 'Fee / Charge ($)',
									type: 'money',
								},
								{
									value: 'earlyTerminationDate',
									text: 'Early Termination Date',
									type: 'text-input',
									noTextTruncate: true,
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
									noTextTruncate: true,
								},
								{
									value: 'chargedShortfallTo.name',
									text: 'Charge Shortfall To',
									type: 'text-input',
									noTextTruncate: true,
								},
								{
									value: 'shortfallChargeSchedule.name',
									text: 'Shortfall Charge Schedule',
									type: 'text-input',
									noTextTruncate: true,
								},
							],
						},
						{
							title: 'History',
							formFields: [
								{
									value: 'historicalAttainedAmount',
									text: 'Historical Attained Amount ($)',
									type: 'money',
								},
								{
									value: 'appliedDate',
									text: 'Applied Date',
									type: 'date-input',
								},
							],
						},
					],
				},
			],
		},
		formMpgOverviewView: {
			formRows: [
				{
					name: 'mpgOverview',
					formRowCols: [
						{
							formFields: [
								{
									value: 'primaryBillingAccount',
									text: 'Primary Billing Account',
									type: 'text-input',
								},
								{
									value: 'duration',
									text: 'Duration (Months)',
									type: 'text-input',
									tooltipMessageCode: 'view.mpgTerms.duration',
								},
								{
									value: 'total',
									text: 'Total MPG ($)',
									type: 'money',
								},
							],
						},
						{
							formFields: [
								{
									value: 'primaryPartner.name',
									text: 'Primary Partner',
									type: 'text-input',
								},
								{
									value: 'startDate',
									text: 'MPG Term Start Date',
									type: 'date-input',
								},
								{
									value: 'carryoverTo.name',
									text: 'Excess Carryover to',
									type: 'text-input',
									tooltipMessageCode: 'view.mpgTerms.excessCarryoverTo',
								},
							],
						},
						{
							formFields: [
								{
									value: 'associatedPartners',
									text: 'Associated Partners',
									type: 'object',
									multiple: true,
									tooltipMessageCode: 'view.mpgTerms.associatedPartners',
								},
								{
									value: 'endDate',
									text: 'MPG Term End Date',
									type: 'date-input',
								},
								{
									value: 'showProgress',
									text: 'Show MPG Progress On Invoice',
									type: 'bool',
								},
							],
						},
					],
				},
			],
		},
		formMpgEarlyTerminationFeeView: {
			formRows: [
				{
					name: 'earlyTerminationFee',
					formRowCols: [
						{
							formFields: [
								{
									value: 'fee',
									text: 'Fee / Charge',
									type: 'money',
									tooltipMessageCode: 'view.mpgTerms.fee',
								},
							],
						},
						{
							formFields: [
								{
									value: 'feeBasedOn.name',
									text: 'Fee Based On',
									type: 'text-input',
									tooltipMessageCode: 'view.mpgTerms.feeBasedOn',
								},
							],
						},
						{
							formFields: [
								{
									value: 'earlyTerminationDate',
									text: 'Early Termination Date',
									type: 'date-input',
									tooltipMessageCode: 'formMpg.earlyTerminationDate',
								},
							],
						},
					],
				},
			],
		},
		formMpgShortfallView: {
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
									tooltipMessageCode: 'view.mpgTerms.shortfallChargedToInvoice',
								},
							],
						},
						{
							formFields: [
								{
									value: 'chargedShortfallTo.name',
									text: 'Charge Shortfall To',
									type: 'text-input',
									tooltipMessageCode: 'view.mpgTerms.chargeShortfallTo',
								},
							],
						},
						{
							formFields: [
								{
									value: 'shortfallChargeSchedule.name',
									text: 'Shortfall Charge Schedule',
									type: 'text-input',
									tooltipMessageCode: 'view.mpgTerms.shortfallChargeSchedule',
								},
							],
						},
					],
				},
			],
		},
		formMpgHistoryView: {
			formRows: [
				{
					name: 'history',
					formRowCols: [
						{
							formFields: [
								{
									value: 'historicalAttainedAmount',
									text: 'Historical Attained Amount ($)',
									type: 'money',
									tooltipMessageCode: 'view.mpgTerms.historicalAttainedAmount',
								},
							],
						},
						{
							formFields: [
								{
									value: 'appliedDate',
									text: 'Applied Date',
									type: 'date-input',
									tooltipMessageCode: 'view.mpgTerms.appliedDate',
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
		formMpgDisclaimerViewSummary: {
			formRows: [
				{
					name: 'disclaimer',
					formRowCols: [
						{
							title: 'Disclaimer to be posted on invoice',
							formFields: [
								{
									value: 'disclaimer',
									hideText: true,
									type: 'custom',
								},
							],
						},
					],
				},
			],
		},
		formMpgDisclaimerView: {
			formRows: [
				{
					name: 'disclaimer',
					formRowCols: [
						{
							formFields: [
								{
									value: 'disclaimer',
									hideText: true,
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
		headersMpgAccount: {
			enableServerPagination: true,
			headers: [
				{
					value: 'id',
					text: 'MPG ID',
					align: 'left',
					display: false,
					width: 160,
				},
				{
					value: 'mpgName',
					text: 'MPG Name',
					align: 'left',
					type: 'text',
					display: true,
					link: true,
					nameKey: 'mpgName',
					linkTypeOverride: 'MpgDetails',
					width: 220,
				},
				{
					value: 'primaryPartner.name',
					text: 'Primary Partner',
					type: 'text',
					align: 'left',
					display: true,
					link: true,
					width: 120,
				},
				{
					value: 'mainBillingAcctNumber',
					text: 'Primary Billing Account',
					type: 'text',
					align: 'left',
					display: true,
					width: 100,
				},
				{
					value: 'billingCustomerRef',
					text: 'Primary Billing Customer Reference',
					type: 'text',
					align: 'left',
					display: false,
					width: 100,
				},
				{
					value: 'associatedPartners',
					text: 'Associated Partners',
					align: 'left',
					display: true,
					type: 'object',
					multiple: true,
					link: true,
					width: 140,
				},
				{
					value: 'acctType',
					text: 'Partner Category',
					filterType: 'list',
					listName: 'partnerCategory',
					align: 'left',
					display: true,
					type: 'text',
					valueKey: 'acctType.name',
					useNameAsId: true,
					useValueKeyOnQuery: true,
					width: 85,
				},
				{
					value: 'duration',
					text: 'Duration (Months)',
					align: 'left',
					display: true,
					type: 'text',
					width: 70,
				},
				{
					value: 'mpgStartDate',
					text: 'MPG Term Start Date',
					align: 'left',
					type: 'date',
					display: true,
					width: 80,
				},
				{
					value: 'mpgEndDate',
					text: 'MPG Term End Date',
					align: 'left',
					type: 'date',
					display: true,
					width: 80,
				},
				{
					value: 'totalMpg',
					text: 'Total MPG ($)',
					align: 'left',
					type: 'money',
					display: true,
					width: 100,
				},
				{
					value: 'mpgStatus',
					text: 'MPG Status',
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
		headersPartnerMpg: {
			enableServerPagination: false,
			headers: [
				{
					value: 'id',
					text: 'MPG ID',
					align: 'left',
					display: false,
				},
				{
					value: 'mpgName',
					text: 'MPG Name',
					align: 'left',
					type: 'text',
					display: true,
					link: true,
					nameKey: 'mpgName',
					linkTypeOverride: 'MpgDetails',
				},
				{
					value: 'primaryPartner.name',
					text: 'Primary Partner',
					type: 'text',
					align: 'left',
					display: true,
					link: true,
				},
				{
					value: 'associatedPartners',
					text: 'Associated Partner',
					align: 'left',
					display: false,
					type: 'object',
					multiple: true,
				},
				{
					value: 'mainBillingAcctNumber',
					text: 'Primary Billing Account',
					type: 'text',
					align: 'left',
					display: false,
				},
				{
					value: 'duration',
					text: 'Duration (Months)',
					align: 'left',
					display: true,
					type: 'number',
				},
				{
					value: 'mpgStartDate',
					text: 'MPG Term Start Date',
					align: 'left',
					type: 'date',
					display: true,
				},
				{
					value: 'mpgEndDate',
					text: 'MPG Term End Date',
					align: 'left',
					type: 'date',
					display: true,
					width: '200px',
				},
				{
					value: 'totalMpg',
					text: 'Total MPG ($)',
					align: 'left',
					type: 'money',
					display: false,
				},
				{
					value: 'mpgStatus',
					text: 'MPG Status',
					align: 'left',
					type: 'color-status',
					display: true,
					listName: 'mpgStatusList',
					filterType: 'list',
					filterMultiple: false,
				},
			],
		},
		headersViewMpgQr: {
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
					text: 'Qualifying Revenue',
					type: 'text',
					align: 'left',
					display: true,
				},
				{
					value: 'brand',
					text: 'Brand',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'plansNames',
					text: 'Price Plan Name',
					align: 'left',
					type: 'object',
					multiple: true,
					display: true,
				},
			],
		},
		headersMpgQr: {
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
					text: 'Qualifying Revenue',
					type: 'text',
					align: 'left',
					display: true,
					tooltipMessageCode: 'view.mpgQualifyingRevenue.qualifyingRevenue',
				},
				{
					value: 'startDate',
					text: 'QR Start Date',
					align: 'left',
					type: 'date',
					display: false,
				},
				{
					value: 'endDate',
					text: 'QR End Date',
					align: 'left',
					type: 'date',
					display: false,
				},
				{
					value: 'brand',
					text: 'Brand',
					align: 'left',
					type: 'text',
					display: true,
					tooltipMessageCode: 'view.mpgQualifyingRevenue.brand',
				},
				{
					value: 'plansNames',
					text: 'Price Plan Name',
					align: 'left',
					type: 'object',
					multiple: true,
					display: true,
					tooltipMessageCode: 'view.mpgQualifyingRevenue.pricePlanName',
				},
				{
					value: 'associatedPartnerId',
					text: 'Associated Partner ID',
					align: 'left',
					type: 'text',
					display: false,
				},
			],
		},
		headersMpgQrIotcc: {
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
					text: 'Qualifying Revenue',
					type: 'text',
					align: 'left',
					display: true,
					tooltipMessageCode: 'view.mpgQualifyingRevenue.qualifyingRevenue',
				},
				{
					value: 'ciscoRatePlan.name',
					text: 'Rate Plan Name',
					align: 'left',
					type: 'text',
					display: true,
					tooltipMessageCode: 'view.mpgQualifyingRevenue.ratePlanName',
				},
				{
					value: 'startDate',
					text: 'QR Start Date',
					align: 'left',
					type: 'date',
					display: false,
				},
				{
					value: 'endDate',
					text: 'QR End Date',
					align: 'left',
					type: 'date',
					display: false,
				},
				{
					value: 'associatedPartnerId',
					text: 'Associated Partner ID',
					align: 'left',
					type: 'text',
					display: false,
				},
			],
		},
		headersMpgQrIotccSummary: {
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
					text: 'Qualifying Revenue',
					type: 'text',
					align: 'left',
					display: true,
				},
				{
					value: 'ciscoRatePlan.name',
					text: 'Rate Plan Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'startDate',
					text: 'QR Start Date',
					align: 'left',
					type: 'date',
					display: false,
				},
				{
					value: 'endDate',
					text: 'QR End Date',
					align: 'left',
					type: 'date',
					display: false,
				},
			],
		},
		headerCommitmentChargePeriodSummary: [
			{
				value: 'commitmentPeriodName',
				text: 'MPG Period',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'duration',
				text: 'Duration(Months)',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'mpgValue',
				text: 'MPG Value ($)',
				align: 'left',
				type: 'money',
				display: true,
				renderNullValue: true,
			},
		],
		headerCommitmentChargePeriodSummaryModify: [
			{
				value: 'commitmentPeriodName',
				text: 'MPG Period',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'duration',
				text: 'Duration(Months)',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'startDate',
				text: 'Period Start Date',
				align: 'left',
				display: true,
				type: 'date-input',
			},
			{
				value: 'endDate',
				text: 'Period End Date',
				align: 'left',
				display: true,
				type: 'date-input',
			},
			{
				value: 'mpgValue',
				text: 'MPG Value ($)',
				align: 'left',
				type: 'money',
				display: true,
				renderNullValue: true,
			},
		],
		headerCommitmentChargePeriod: [
			{
				value: 'commitmentPeriodName',
				text: 'MPG Period',
				align: 'left',
				display: true,
				type: 'text',
				tooltipMessageCode: 'view.mpgCommitmentCharge.mpgPeriod',
			},
			{
				value: 'duration',
				text: 'Duration(Months)',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'startDate',
				text: 'Period Start Date',
				align: 'left',
				type: 'date',
				display: true,
			},
			{
				value: 'endDate',
				text: 'Period End Date',
				align: 'left',
				type: 'date',
				display: true,
			},
			{
				value: 'mpgValue',
				text: 'MPG Value ($)',
				align: 'left',
				type: 'money',
				display: true,
				renderNullValue: true,
				tooltipMessageCode: 'view.mpgQualifyingRevenue.mpgValue',
			},
		],
		headerChargePeriodSummary: [
			{
				value: 'chargePeriodName',
				text: 'MPG Period',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'duration',
				text: 'Duration(Months)',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'mpgValue',
				text: 'MPG Value ($)',
				align: 'left',
				type: 'money',
				display: true,
				renderNullValue: true,
			},
		],
		headerChargePeriodSummaryModify: [
			{
				value: 'chargePeriodName',
				text: 'MPG Period',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'duration',
				text: 'Duration(Months)',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'startDate',
				text: 'Period Start Date',
				align: 'left',
				display: true,
				type: 'date-input',
			},
			{
				value: 'endDate',
				text: 'Period End Date',
				align: 'left',
				display: true,
				type: 'date-input',
			},
			{
				value: 'mpgValue',
				text: 'MPG Value ($)',
				align: 'left',
				type: 'money',
				display: true,
				renderNullValue: true,
			},
		],
		headerChargePeriod: [
			{
				value: 'chargePeriodName',
				text: 'MPG Period',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'duration',
				text: 'Duration(Months)',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'startDate',
				text: 'Period Start Date',
				align: 'left',
				type: 'date',
				display: true,
			},
			{
				value: 'endDate',
				text: 'Period End Date',
				align: 'left',
				type: 'date',
				display: true,
			},
			{
				value: 'mpgValue',
				text: 'MPG Value ($)',
				align: 'left',
				type: 'money',
				tooltipMessageCode: 'view.mpgQualifyingRevenue.mpgValue',
				display: true,
				renderNullValue: true,
			},
		],
	},
};
