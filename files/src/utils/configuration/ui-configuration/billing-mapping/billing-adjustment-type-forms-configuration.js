export default {
	entityForms: {
		formAdjustmentType: {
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
									value: 'receivableClassId',
									text: 'Receivable Class',
									type: 'reference',
									referenceType: 'ReceivableClass',
									referenceRepositoryName: 'repoReceivableClass',
									referenceCreation: {
										enabled: true,
										form: 'formReceivableClass',
										repository: 'repoReceivableClass',
										title: 'New Receivable Class',
										field: 'receivableClassId',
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
									value: 'revenueCodeId',
									text: 'Revenue code',
									vee: 'required',
									type: 'reference',
									referenceType: 'RevenueCode',
									referenceRepositoryName: 'repoRevenueCode',
									filterExpression: 'taxOnly==false',
									referenceCreation: {
										enabled: true,
										form: 'formRevenueCode',
										repository: 'repoRevenueCode',
										title: 'New Revenue code',
										field: 'revenueCodeId',
										referenceType: 'RevenueCode',
										defaultValues: { taxOnly: false },
									},
								},
							],
						},
						{
							formFields: [
								{
									value: 'revRecognitionClassId',
									text: 'Revenue Recognition Class',
									type: 'reference',
									referenceType: 'RevenueRecognitionClass',
									referenceRepositoryName: 'repoRevenueRecognitionClass',
									referenceCreation: {
										enabled: true,
										form: 'formRevenueRecognitionClass',
										repository: 'repoRevenueRecognitionClass',
										title: 'New Revenue Recognition Class',
										field: 'revRecognitionClassId',
										referenceType: 'RevenueRecognitionClass',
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
									value: 'isAdjustmentTaxable',
									text: 'Adjustment Taxable',
									type: 'checkbox',
									defaultValue: false,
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
		formAdjustmentTypeTaxAlteration: {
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
									value: 'adjustmentTypeId',
									text: 'Adjustment Type',
									type: 'reference',
									referenceRepositoryName: 'repoAdjustmentType',
									referenceType: 'AdjustmentType',
									link: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'name',
									text: 'Name',
									type: 'text-input',
									pickNameFromReferenceField: 'adjustmentTypeId',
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
									value: 'cpsId',
									text: 'Contracted Point Of Supply',
									type: 'reference',
									referenceRepositoryName: 'repoContractedPointOfSupply',
									referenceType: 'ContractedPointOfSupply',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'taxDefinitionKeyIds',
									text: 'Tax Definition Key',
									type: 'reference',
									referenceType: 'TaxDefinitionKey',
									referenceRepositoryName: 'repoTaxDefinitionKey',
									multiple: true,
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersAdjustmentType: [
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
				link: true,
				linkRouteName: 'adjustment-type',
				align: 'left',
				display: true,
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: false,
			},
			{
				value: 'revenueCodeId',
				text: 'Revenue Code',
				type: 'reference',
				referenceType: 'RevenueCode',
				referenceRepositoryName: 'repoRevenueCode',
				align: 'left',
				display: true,
			},
			{
				value: 'receivableClassId',
				text: 'Receivable Class',
				type: 'reference',
				referenceType: 'ReceivableClass',
				referenceRepositoryName: 'repoReceivableClass',
				align: 'left',
				display: true,
			},
			{
				value: 'revRecognitionClassId',
				text: 'Revenue Recognition Class',
				type: 'reference',
				referenceType: 'RevenueRecognitionClass',
				referenceRepositoryName: 'repoRevenueRecognitionClass',
				align: 'left',
				display: true,
			},
			{
				value: 'isAdjustmentTaxable',
				text: 'Adjustment Taxable',
				align: 'left',
				display: true,
				type: 'bool',
			},
		],
		headersAdjustmentTypeTaxAlteration: [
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
				display: false,
			},
			{
				value: 'adjustmentTypeId',
				text: 'Adjustment Type',
				type: 'reference',
				referenceRepositoryName: 'repoAdjustmentType',
				referenceType: 'AdjustmentType',
				align: 'left',
				display: false,
				hideInFilter: true,
			},
			{
				value: 'cpsId',
				text: 'Contracted Point Of Supply',
				type: 'reference',
				referenceType: 'ContractedPointOfSupply',
				referenceRepositoryName: 'repoContractedPointOfSupply',
				align: 'left',
				display: true,
			},
			{
				value: 'taxDefinitionKeyIds',
				text: 'Tax Definition Keys',
				type: 'reference',
				referenceType: 'TaxDefinitionKey',
				referenceRepositoryName: 'repoTaxDefinitionKey',
				multiple: true,
				link: true,
				align: 'left',
				display: true,
			},
		],
	},
};
