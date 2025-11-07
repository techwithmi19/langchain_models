export default {
	entityForms: {
		formReceivableClass: {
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
									value: 'paymentPriorityId',
									text: 'Payment Priority',
									type: 'reference',
									referenceRepositoryName: 'repoPaymentPriority',
									referenceType: 'PaymentPriority',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'receivableClassType',
									text: 'Receivable Class Type',
									type: 'list',
									listName: 'ReceivableClassType',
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
									value: 'receivableGroupId',
									text: 'Receivable Group',
									type: 'reference',
									referenceRepositoryName: 'repoReceivableGroup',
									referenceType: 'ReceivableGroup',
									vee: 'required',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					title: 'Detailed Description',
					collapse: true,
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
		formRevenueRecognitionClass: {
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
									value: 'paymentPriorityId',
									text: 'Payment Priority',
									type: 'reference',
									referenceRepositoryName: 'repoPaymentPriority',
									referenceType: 'PaymentPriority',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'amortizationType',
									text: 'Amortization Type',
									type: 'list',
									listName: 'AmortizationType',
									vee: 'required',
								},
							],
						},
					],
				},
				{
					title: 'Detailed Description',
					collapse: true,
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
		formInvoicingCompany: {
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
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									pickFromName: true,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'costedEventBillingToArchiveDelay',
									text: 'Costed Event Billing To Archive Delay',
									type: 'number-input',
									defaultValue: 365,
									vee: 'between:0,99999',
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
									value: 'defaultReceivableClassId',
									text: 'Default Receivable Class',
									type: 'reference',
									referenceType: 'ReceivableClass',
									referenceRepositoryName: 'repoReceivableClass',
									vee: 'required',
									referenceCreation: {
										enabled: true,
										form: 'formReceivableClass',
										repository: 'repoReceivableClass',
										title: 'New Receivable Class',
										field: 'defaultReceivableClassId',
										referenceType: 'ReceivableClass',
									},
								},
							],
						},
						{
							formFields: [
								{
									value: 'defaultRevenueRecognitionClassId',
									text: 'Default Revenue Recognition Class',
									type: 'reference',
									referenceType: 'RevenueRecognitionClass',
									referenceRepositoryName: 'repoRevenueRecognitionClass',
									vee: 'required',
									referenceCreation: {
										enabled: true,
										form: 'formRevenueRecognitionClass',
										repository: 'repoRevenueRecognitionClass',
										title: 'New Revenue Recognition Class',
										field: 'defaultRevenueRecognitionClassId',
										referenceType: 'RevenueRecognitionClass',
									},
								},
							],
						},
						{
							formFields: [
								{
									value: 'depReceivableClassId',
									text: 'Deposit Receivable Class',
									type: 'reference',
									referenceType: 'ReceivableClass',
									referenceRepositoryName: 'repoReceivableClass',
									vee: 'required',
									referenceCreation: {
										enabled: true,
										form: 'formReceivableClass',
										repository: 'repoReceivableClass',
										title: 'New Receivable Class',
										field: 'depReceivableClassId',
										referenceType: 'ReceivableClass',
									},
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
									value: 'taxationModel',
									text: 'Taxation Model',
									type: 'list',
									listName: 'TaxationModel',
									vee: 'required',
									defaultValue: 'VAT/GST',
								},
							],
						},
						{
							formFields: [
								{
									value: 'taxPointType',
									text: 'Tax Point Type',
									type: 'list',
									listName: 'TaxPointType',
									vee: 'required',
									defaultValue: 'TAX_POINT_TYPE_ACTUAL_BILL_DATE',
								},
							],
						},
						{
							formFields: [
								{
									value: 'defaultCpsId',
									text: 'Default CPS',
									type: 'reference',
									referenceType: 'ContractedPointOfSupply',
									referenceRepositoryName: 'repoContractedPointOfSupply',
									referenceCreation: {
										enabled: true,
										form: 'formContractedPointOfSupply',
										repository: 'repoContractedPointOfSupply',
										title: 'New Contracted Point Of Supply',
										field: 'defaultCpsId',
										referenceType: 'ContractedPointOfSupply',
									},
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
									value: 'taxRevenueCodeId',
									text: 'Tax Revenue Code',
									type: 'reference',
									referenceType: 'RevenueCode',
									referenceRepositoryName: 'repoRevenueCode',
									referenceCreation: {
										enabled: true,
										form: 'formRevenueCode',
										repository: 'repoRevenueCode',
										title: 'New Revenue Code',
										field: 'taxRevenueCodeId',
										referenceType: 'RevenueCode',
									},
								},
							],
						},
						{
							formFields: [
								{
									value: 'taxReceivableClassId',
									text: 'Tax Receivable Class',
									type: 'reference',
									referenceType: 'ReceivableClass',
									referenceRepositoryName: 'repoReceivableClass',
									referenceCreation: {
										enabled: true,
										form: 'formReceivableClass',
										repository: 'repoReceivableClass',
										title: 'New Receivable Class',
										field: 'taxReceivableClassId',
										referenceType: 'ReceivableClass',
									},
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					title: 'Address Line 1',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'addressLine1',
									text: 'Address Line 1',
									type: 'text-input',
									editableIfActive: true,
								},
							],
						},
					],
				},
				{
					title: 'Address Line 2',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'addressLine2',
									text: 'Address Line 2',
									type: 'text-input',
									editableIfActive: true,
								},
							],
						},
					],
				},
				{
					title: 'Address Line 3',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'addressLine3',
									text: 'Address Line 3',
									type: 'text-input',
									editableIfActive: true,
								},
							],
						},
					],
				},
				{
					title: 'Detailed Description',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'description',
									text: 'Description',
									type: 'text-description',
									editableIfActive: true,
								},
							],
						},
					],
				},
			],
		},
		formInvoicingCompanyToCurrency: {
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
									value: 'currencyId',
									text: 'Currency',
									type: 'reference',
									referenceType: 'Currency',
									referenceRepositoryName: 'repoCurrency',
									vee: 'required',
									link: true,
									linkRouteName: 'currency',
								},
							],
						},
					],
				},
				{
					title: 'Detailed Description',
					collapse: true,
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
		headersReceivableClass: [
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
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				display: true,
			},
			{
				value: 'paymentPriorityId',
				text: 'Payment Priority',
				type: 'reference',
				referenceRepositoryName: 'repoPaymentPriority',
				referenceType: 'PaymentPriority',
				align: 'left',
				display: true,
			},
			{
				value: 'receivableClassType',
				text: 'Receivable Class Type',
				type: 'list',
				listName: 'ReceivableClassType',
				align: 'left',
				display: true,
			},
			{
				value: 'receivableGroupId',
				text: 'Receivable Group',
				type: 'reference',
				referenceRepositoryName: 'repoReceivableGroup',
				referenceType: 'ReceivableGroup',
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
		headersRevenueRecognitionClass: [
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
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				display: true,
			},
			{
				value: 'paymentPriorityId',
				text: 'Payment Priority',
				type: 'reference',
				referenceRepositoryName: 'repoPaymentPriority',
				referenceType: 'PaymentPriority',
				align: 'left',
				display: true,
			},
			{
				value: 'amortizationType',
				text: 'Amortization Type',
				type: 'list-type',
				listName: 'AmortizationType',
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
		headersInvoicingCompany: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'name',
				text: 'Name',
				type: 'text',
				align: 'left',
				display: true,
				link: true,
				linkRouteName: 'invoicing-company',
			},
			{
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				display: true,
			},
			{
				value: 'costedEventBillingToArchiveDelay',
				text: 'Costed Event Billing To Archive Delay',
				align: 'left',
				type: 'number',
				display: true,
			},
			{
				value: 'defaultReceivableClassId',
				text: 'Default Receivable Class',
				type: 'reference',
				referenceType: 'ReceivableClass',
				referenceRepositoryName: 'repoReceivableClass',
				align: 'left',
				display: true,
			},
			{
				value: 'defaultRevenueRecognitionClassId',
				text: 'Default Revenue Recognition Class',
				type: 'reference',
				referenceType: 'RevenueRecognitionClass',
				referenceRepositoryName: 'repoRevenueRecognitionClass',
				align: 'left',
				display: true,
			},
			{
				value: 'depReceivableClassId',
				text: 'Deposit Receivable Class',
				type: 'reference',
				referenceType: 'ReceivableClass',
				referenceRepositoryName: 'repoReceivableClass',
				align: 'left',
				display: true,
			},
			{
				value: 'taxationModel',
				text: 'Taxation Model',
				type: 'list',
				listName: 'TaxationModel',
				align: 'left',
				display: true,
			},
			{
				value: 'taxPointType',
				text: 'Tax Point Type',
				type: 'list',
				listName: 'TaxPointType',
				align: 'left',
				display: true,
			},
			{
				value: 'defaultCpsId',
				text: 'Default CPS',
				type: 'reference',
				referenceType: 'ContractedPointOfSupply',
				referenceRepositoryName: 'repoContractedPointOfSupply',
				align: 'left',
				display: true,
			},
			{
				value: 'taxRevenueCodeId',
				text: 'Tax Revenue Code',
				type: 'reference',
				referenceType: 'RevenueCode',
				referenceRepositoryName: 'repoRevenueCode',
				align: 'left',
				display: true,
			},
			{
				value: 'taxReceivableClassId',
				text: 'Tax Receivable Class',
				type: 'reference',
				referenceType: 'ReceivableClass',
				referenceRepositoryName: 'repoReceivableClass',
				align: 'left',
				display: true,
			},
			{
				value: 'addressLine1',
				text: 'Address Line 1',
				align: 'left',
				display: true,
			},
			{
				value: 'addressLine2',
				text: 'Address Line 2',
				align: 'left',
				display: false,
			},
			{
				value: 'addressLine3',
				text: 'Address Line 3',
				align: 'left',
				display: false,
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: false,
			},
		],
		headersInvoicingCompanyToCurrency: [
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
				value: 'displayName',
				text: 'Display Name',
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
				display: false,
			},
			{
				value: 'currencyId',
				text: 'Currency',
				type: 'reference',
				referenceType: 'Currency',
				referenceRepositoryName: 'repoCurrency',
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
		headersCurrencyToInvoicingCompany: [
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
				value: 'displayName',
				text: 'Display Name',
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
				link: true,
				linkRouteName: 'invoicing-company',
			},
			{
				value: 'currencyId',
				text: 'Currency',
				type: 'reference',
				referenceType: 'Currency',
				referenceRepositoryName: 'repoCurrency',
				align: 'left',
				display: false,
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
