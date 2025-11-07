export default {
	entityForms: {
		formCurrency: {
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
									value: 'symbol',
									text: 'Symbol',
									type: 'text-input',
									vee: 'required|max:4',
								},
							],
						},
						{
							formFields: [
								{
									value: 'delimiterSymbol',
									text: 'Delimiter Symbol',
									type: 'text-input',
									vee: 'max:1',
								},
							],
						},
						{
							formFields: [
								{
									value: 'code',
									text: 'Code',
									type: 'text-input',
									vee: 'required|max:3',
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
									value: 'roundingAlgorithm',
									text: 'Rounding Algorithm',
									type: 'list',
									listName: 'ProductOfferingPriceRoundingAlgorithm',
									defaultValue: '2',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'roundingPrecision',
									text: 'Rounding Precision',
									type: 'number-input',
									defaultValue: 1,
									vee: 'required|min_value:0',
								},
							],
						},
						{
							formFields: [
								{
									value: 'minorDecimalPlaces',
									text: 'Minor Decimal Places',
									type: 'number-input',
									defaultValue: 1,
									vee: 'required|min_value:0',
								},
							],
						},
					],
				},
				{
					title: 'Billing',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'invoiceRoundingType',
									text: 'Invoice Rounding Type',
									type: 'list',
									listName: 'ProductOfferingPriceRoundingAlgorithm',
									defaultValue: '2',
									vee: 'required',
								},
								{
									value: 'negativeAmountFormat',
									text: 'Negative Amount Format',
									type: 'list',
									listName: 'NegativeAmountFormatType',
									defaultValue: 'SIGN_SYMBOL_PREFIX',
									vee: 'required',
								},
								{
									value: 'positiveAmountFormat',
									text: 'Positive Amount Format',
									type: 'list',
									listName: 'PositiveAmountFormatType',
									defaultValue: 'SYMBOL_PREFIX_NO_SEPARATION',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'invoiceRoundingAmount',
									text: 'Invoice Rounding Amount',
									type: 'number-input',
									defaultValue: 6,
									vee: 'required',
								},
								{
									value: 'negativeAmountTemplate',
									text: 'Negative Amount Template',
									type: 'text-input',
								},
								{
									value: 'positiveAmountTemplate',
									text: 'Positive Amount Template',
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
									value: 'isSymbolPositionBefore',
									text: 'Is Symbol Position Before',
									type: 'checkbox',
									defaultValue: true,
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
		formDictionary: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'dictionaryType',
									text: 'Dictionary Type',
									type: 'text-input',
									notEditable: true,
									vee: 'required',
								},
								{
									value: 'dictionaryValue',
									text: 'Value',
									type: 'text-input',
									vee: 'required',
									notEditable: true,
								},
								{
									value: 'displayName',
									text: 'Value Display Name',
									type: 'text-input',
									vee: 'required',
								},
								{
									value: 'displayName1',
									text: 'Value Display Name (2nd Locale)',
									type: 'text-input',
								},
								{
									value: 'displayName2',
									text: 'Value Display Name (3rd Locale)',
									type: 'text-input',
								},
								{
									value: 'isEnabled',
									text: 'Active',
									type: 'checkbox',
									defaultValue: true,
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersCurrency: [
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
				type: 'text',
				display: true,
				link: true,
				linkRouteName: 'currency',
			},
			{
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'code',
				text: 'Code',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'symbol',
				text: 'Symbol',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'delimiterSymbol',
				text: 'Delimiter Symbol',
				align: 'left',
				display: true,
			},
			{
				value: 'isSymbolPositionBefore',
				text: 'Symbol Position Before',
				align: 'center',
				type: 'bool',
				display: true,
			},
			{
				value: 'roundingAlgorithm',
				text: 'Rounding Algorithm',
				align: 'left',
				display: false,
				type: 'list',
				listName: 'ProductOfferingPriceRoundingAlgorithm',
			},
			{
				value: 'roundingPrecision',
				text: 'Rounding Precision',
				align: 'left',
				display: false,
			},
			{
				value: 'minorDecimalPlaces',
				text: 'Minor Decimal Places',
				align: 'left',
				display: false,
				type: 'number',
			},
			{
				value: 'invoiceRoundingType',
				text: 'Invoice Rounding Type',
				align: 'left',
				display: true,
				type: 'list',
				listName: 'ProductOfferingPriceRoundingAlgorithm',
			},
			{
				value: 'invoiceRoundingAmount',
				text: 'Invoice Rounding Amount',
				align: 'left',
				type: 'number',
				display: true,
			},
			{
				value: 'negativeAmountFormat',
				text: 'Negative Amount Format',
				align: 'left',
				type: 'list',
				listName: 'NegativeAmountFormatType',
				display: false,
			},
			{
				value: 'negativeAmountTemplate',
				text: 'Negative Amount Template',
				align: 'left',
				type: 'text-input',
				display: false,
			},
			{
				value: 'positiveAmountFormat',
				text: 'Positive Amount Format',
				align: 'left',
				type: 'list',
				listName: 'PositiveAmountFormatType',
				display: false,
			},
			{
				value: 'positiveAmountTemplate',
				text: 'Positive Amount Template',
				align: 'left',
				type: 'text-input',
				display: false,
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: false,
			},
		],
		headersDictionary: [
			{
				value: 'dictionaryType',
				text: 'Dictionary Type',
				align: 'left',
				display: true,
			},
			{
				value: 'dictionaryValue',
				text: 'Value',
				align: 'left',
				display: true,
			},
			{
				value: 'displayName',
				text: 'Value Display Name',
				align: 'left',
				display: true,
			},
			{
				value: 'displayName1',
				text: 'Value Display Name (2nd Locale)',
				align: 'left',
				display: true,
			},
			{
				value: 'displayName2',
				text: 'Value Display Name (3rd Locale)',
				align: 'left',
				display: true,
			},
			{
				value: 'isEnabled',
				text: 'Active',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'createdTimestamp',
				text: 'Created Timestamp',
				align: 'left',
				display: true,
				type: 'dateTime',
			},
			{
				value: 'createdUser',
				text: 'Created by',
				align: 'left',
				display: false,
				sortable: false,
			},
			{
				value: 'createdUserId',
				text: 'Created by user id',
				align: 'left',
				display: false,
				sortable: false,
			},
			{
				value: 'updatedUser',
				text: 'Updated by',
				align: 'left',
				display: false,
				sortable: false,
			},
			{
				value: 'updatedUserId',
				text: 'Updated by user id',
				align: 'left',
				display: false,
				sortable: false,
			},
		],
	},
};
