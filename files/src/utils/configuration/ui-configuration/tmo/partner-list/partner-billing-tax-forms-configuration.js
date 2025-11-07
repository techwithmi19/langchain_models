export default {
	entityForms: {
		formPartnerBilling: {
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
		formViewPartnerBillingAccountInformation: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'partnerShortName',
									text: 'Partner Short Name',
									type: 'text',
								},
							],
						},
					],
				},
			],
		},
		formViewBillingInformation: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'billPeriodCloseDate',
									text: 'Requested Billing Period Close Date',
									type: 'number',
								},
								{
									value: 'actualBillDate',
									text: 'Actual Bill Date',
									type: 'text',
								},
								{
									value: 'billCycleRunDate',
									text: 'Requested Bill Cycle Run Date',
									type: 'number',
								},
								{
									value: 'delayedBilling',
									text: 'Delayed Billing',
									type: 'bool',
								},
								{
									value: 'defaultSuspendMRC',
									text: 'Delayed Billing Default Value',
									type: 'bool',
								},
								{
									value: 'brandSelectionValue',
									text: 'Invoice by Brand',
									type: 'text',
								},
							],
						},
						{
							formFields: [
								{
									value: 'paymentDueDays',
									text: 'Payment Due',
									type: 'number',
								},
							],
						},
					],
				},
			],
		},
		formViewPartnerGlExceptionInformation: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'glAccountException',
									text: 'GL Account Exception',
									type: 'text',
								},
							],
						},
					],
				},
			],
		},
		formViewDelayedBillingParameters: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'ratingAcctMrcSuspendThrDays',
									text: 'Days',
									type: 'text',
								},
								{
									value: 'ratingAcctSuspendThrMOU',
									text: 'MOU(Min)',
									type: 'text',
								},
								{
									value: 'suspendMRCValuesAllowed',
									text: 'Delayed Billing Allowed Values',
									type: 'list',
									listName: 'SuspendMrcValueAllowed',
									multiple: true,
									array: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'ratingAcctSuspendThrGPRS',
									text: 'Data(KB)',
									type: 'text',
								},
								{
									value: 'ratingAcctSuspendThrSMS',
									text: 'SMS(Count)',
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
		formViewBillingBrandShortName: {
			name: 'brandShortName',
			formRows: [
				{
					formRowCols: [
						{
							formFields: [],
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
		formViewBillingAddressInformation: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'billingZipcode',
									text: 'ZIP Code',
									type: 'text',
								},
								{
									value: 'billingCountryName',
									text: 'Country',
									type: 'text',
								},
								{
									value: 'billingAddressLine4',
									text: 'State',
									type: 'reference',
									referenceRepositoryName: 'repoStates',
								},
								{
									value: 'billingAddressLine3',
									text: 'City',
									type: 'text',
								},
								{
									value: 'billingAddressLine1',
									text: 'Address Line 1',
									type: 'text',
								},
							],
						},
						{
							formFields: [
								{
									value: 'billingContactNumber',
									text: 'Phone Number',
									type: 'text',
								},
								{
									value: 'billingAcctJcode',
									text: 'JCODE',
									type: 'text',
								},
								{
									value: 'billingAcctCCPC',
									text: 'CCPC',
									type: 'text',
								},
								{
									value: 'billingAcctCompanyCode',
									text: 'Company Code',
									type: 'text',
								},
								{
									value: 'billingAddressLine2',
									text: 'Address Line 2',
									type: 'text',
								},
							],
						},
					],
				},
			],
		},
		formViewBillingDataCenterInformation: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'ratingZipcode',
									text: 'ZIP Code',
									type: 'text',
								},
								{
									value: 'ratingCountryName',
									text: 'Country',
									type: 'text',
								},
								{
									value: 'ratingAddressLine4',
									text: 'State',
									type: 'reference',
									referenceRepositoryName: 'repoStates',
								},
								{
									value: 'ratingAddressLine3',
									text: 'City',
									type: 'text',
								},
								{
									value: 'ratingAddressLine1',
									text: 'Address Line 1',
									type: 'text',
								},
							],
						},
						{
							formFields: [
								{
									value: 'ratingContactNumber',
									text: 'Phone Number',
									type: 'text',
								},
								{
									value: 'ratingAcctJcode',
									text: 'JCODE',
									type: 'text',
								},
								{
									value: 'ratingAcctCCPC',
									text: 'CCPC',
									type: 'text',
								},
								{
									value: 'ratingAcctCompanyCode',
									text: 'Company Code',
									type: 'text',
								},
								{
									value: 'ratingAddressLine2',
									text: 'Address Line 2',
									type: 'text',
								},
							],
						},
					],
				},
			],
		},
	},
};
