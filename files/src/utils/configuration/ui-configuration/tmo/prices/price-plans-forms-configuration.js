export default {
	entityForms: {
		formPricePlan: {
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
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'name',
									text: 'Name',
									type: 'text-input',
									vee: 'required',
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
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									pickFromName: true,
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
									value: 'isDefault',
									text: 'Default',
									type: 'checkbox',
									defaultValue: false,
								},
							],
						},
					],
				},
				{
					collapse: true,
					title: 'Detailed Description',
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
					],
				},
			],
		},
		formSLOPricePlan: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'sloname',
									text: 'SLO Name',
									type: 'text',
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
									value: 'slotype',
									text: 'SLO Pricing Type',
									type: 'text',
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
									value: 'tariffdesc',
									text: 'Price Plan Name',
									type: 'text',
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
									value: 'ppaCategory',
									text: 'Price Plan Category',
									type: 'text',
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
									value: 'tloPricePlansAssociation',
									text: 'TLO Price Plan Association',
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
									value: 'ppaTaxCode',
									text: 'Tax Category/Code',
									type: 'text',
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
									value: 'invoicedisplayboo',
									text: 'Display on Invoice',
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
									value: 'prorateflag',
									text: 'ProRate MRC',
									type: 'bool',
								},
							],
						},
					],
				},
			],
		},
		formSLOPricePlanConfiguration: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'ppastartdat',
									text: 'Valid From',
									type: 'date-input',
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
									value: 'ppaCharge',
									text: 'MRC',
									type: 'money',
								},
							],
						},
					],
				},
			],
		},
		formNewPricePlanRateGeneral: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'pricingType',
									text: 'Pricing Type',
									type: 'custom',
									vee: 'required',
									notClearable: true,
								},
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									vee: 'required|dateNotInPastValidation',
									validateBillPeriod: true,
								},
							],
						},
					],
				},
			],
		},
		formNewOTCRateGeneral: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									vee: 'required|dateNotInPastValidation',
									validateBillPeriod: true,
								},
							],
						},
					],
				},
			],
		},
		formNewMpg: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									vee: 'required|dateNotInPastValidation',
									validateBillPeriod: true,
									validateBillCycleRunDate: true,
								},
							],
						},
					],
				},
			],
		},
		formNewBrps: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									vee: 'required|dateNotInPastValidation',
									validateBillPeriod: true,
									validateBillCycleRunDate: true,
								},
							],
						},
					],
				},
			],
		},
		formNewPricePlanRateAccessSuspend: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									vee: 'required|dateNotInPastValidation',
									validateBillPeriod: true,
								},
							],
						},
					],
				},
			],
		},
		formDuplicatePricePlan: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									vee: 'required|dateNotInPastValidation',
									validateBillPeriod: true,
									tooltipMessageCode: 'formPrices.validFrom',
								},
							],
						},
					],
				},
			],
		},
		formDuplicateMPG: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									vee: 'required|dateNotInPastValidation',
									validateBillPeriod: true,
									validateBillCycleRunDate: true,
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersPricePlan: {
			enableServerPagination: true,
			headers: [
				{
					value: 'tariffName',
					text: 'Price Plan Name',
					align: 'left',
					type: 'text',
					display: true,
					link: true,
				},
				{
					value: 'id',
					text: 'Tariff ID',
					align: 'left',
					type: 'text',
					display: true,
					link: true,
					nameKey: 'ratingAccountTariffID',
					width: '100px',
				},
				{
					value: 'partner.name',
					text: 'Partner',
					align: 'left',
					display: true,
					type: 'text',
					filterType: 'text',
					link: true,
				},
				{
					value: 'bpfName',
					text: 'Product Family',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'startDtm',
					text: 'Sales Start Date',
					align: 'left',
					display: true,
					type: 'datetime',
					filterMinDays: 90,
					width: '117px',
				},
				{
					value: 'endDtm',
					text: 'Sales End Date',
					align: 'left',
					display: true,
					type: 'datetime',
					filterMinDays: 90,
					width: '117px',
				},
				{
					value: 'tariffDesc',
					text: 'Description',
					align: 'left',
					display: true,
					type: 'text',
				},
			],
		},
		headersListPricePlan: {
			enableServerPagination: false,
			headers: [
				{
					value: 'name',
					text: 'Price Plan Name',
					align: 'left',
					type: 'text',
					nameKey: 'tariffDesc',
					display: true,
					link: true,
				},
				{
					value: 'tloOffers',
					text: 'Associated TLO',
					align: 'left',
					type: 'object',
					multiple: true,
					display: true,
					link: true,
				},
				{
					value: 'mrcCharge',
					text: 'MRC',
					align: 'left',
					display: true,
					type: 'money',
				},
				{
					value: 'suspendCharge',
					text: 'Suspend Fee',
					align: 'left',
					display: true,
					type: 'custom',
				},
			],
		},
		headersListPricePlanDataOnly: {
			enableServerPagination: false,
			headers: [
				{
					value: 'name',
					text: 'Price Plan Name',
					align: 'left',
					type: 'text',
					nameKey: 'tariffDesc',
					display: true,
					link: true,
				},
				{
					value: 'tloOffers',
					text: 'Associated TLO',
					align: 'left',
					type: 'object',
					multiple: true,
					display: true,
					link: true,
				},
				{
					value: 'mrcCharge',
					text: 'MRC',
					align: 'left',
					display: true,
					type: 'money',
				},
				{
					value: 'suspendCharge',
					text: 'Suspend Fee',
					align: 'left',
					display: true,
					type: 'custom',
				},
				{
					value: 'configureDataOnly',
					text: 'Configure as Data Only?',
					type: 'bool',
					display: true,
					tooltipMessageCode: 'formPricing.dataOnly',
				},
			],
		},
		headersPricePlanSuspendCharge: {
			enableServerPagination: false,
			headers: [
				{
					value: 'ppaName',
					text: 'Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'pricingType',
					text: 'Pricing Type',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'mrcAggregationType',
					text: 'MRC Aggregation Type',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'ppaStartDtm',
					text: 'Start Date',
					align: 'left',
					type: 'date',
					display: true,
				},
			],
		},
	},
};
