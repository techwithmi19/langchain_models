export default {
	entityForms: {
		formContractedPointOfSupply: {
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
						{
							formFields: [
								{
									value: 'cpsBillTxt',
									text: 'CPS Billing Text',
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
									value: 'invoicingCompanyId',
									text: 'Invoicing Company',
									type: 'reference',
									referenceType: 'InvoicingCompany',
									referenceRepositoryName: 'repoInvoicingCompany',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isTaxExempt',
									text: 'Tax Exempt',
									type: 'checkbox',
									defaultValue: false,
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
									value: 'isTaxExemptRefRequired',
									text: 'Tax Exempt Ref Required',
									type: 'checkbox',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isVatRegRequired',
									text: 'Vat Reg Required',
									type: 'checkbox',
									defaultValue: false,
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
									value: 'reratedEventsTaxMode',
									text: 'Rerated Events Tax Mode',
									type: 'list',
									listName: 'ReratedEventsTaxMode',
									defaultValue: 'RERATED_EVENTS_TAX_MODE_NEW_EVENT',
									vee: 'required',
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
	},
	entityTableHeaders: {
		headersContractedPointOfSupply: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'name',
				text: 'Name',
				align: 'left',
				display: true,
			},
			{
				value: 'cpsBillTxt',
				text: 'CPS Billing Text',
				align: 'left',
				display: true,
			},
			{
				value: 'invoicingCompanyId',
				text: 'Invoicing Company',
				type: 'reference',
				referenceType: 'InvoicingCompany',
				referenceRepositoryName: 'repoInvoicingCompany',
				align: 'left',
				display: true,
			},
			{
				value: 'isTaxExempt',
				text: 'Tax Exempt',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'isTaxExemptRefRequired',
				text: 'Tax Exempt Ref Required',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'isVatRegRequired',
				text: 'Vat Reg Required',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'reratedEventsTaxMode',
				text: 'Rerated Events Tax Mode',
				type: 'list',
				listName: 'ReratedEventsTaxMode',
				align: 'left',
				display: true,
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: false,
			},
		],
	},
};
