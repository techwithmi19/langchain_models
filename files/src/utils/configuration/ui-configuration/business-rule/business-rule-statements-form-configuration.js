export default {
	entityForms: {
		formBusinessPolicyStatementShort: {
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
								{
									value: 'name',
									text: 'Name',
									type: 'text-input',
									vee: 'required',
								},
								{
									value: 'variableType',
									text: 'Variable Type',
									type: 'list',
									listName: 'BusinessPolicyRuleStatementVariableType',
									notEditable: true,
									vee: 'required',
								},
								{
									value: 'variableRef',
									text: 'Variable',
									type: 'customNotValidated',
									notEditable: true,
									link: true,
								},
								{
									value: 'operator',
									text: 'Operator',
									type: 'custom',
									notEditable: true,
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formBusinessPolicyStatement: {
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
									value: 'variableType',
									text: 'Variable Type',
									type: 'custom',
									notEditable: true,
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
									value: 'variableRef',
									text: 'Variable Ref',
									type: 'custom',
									notEditable: true,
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
									value: 'operator',
									text: 'Operator',
									type: 'custom',
									notEditable: true,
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
									value: 'value',
									text: 'Value',
									type: 'custom',
									notEditable: true,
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
									value: 'isIgnoreSubCategories',
									text: 'Ignore Sub Categories',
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
		headersBusinessPolicyStatement: {
			enableServerPagination: true,
			headers: [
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
					linkRouteName: 'rule-statement',
				},
				{
					value: 'variableType',
					text: 'Variable Type',
					align: 'left',
					listName: 'BusinessPolicyRuleStatementVariableType',
					type: 'list',
					display: true,
				},
				{
					value: 'variableRef',
					text: 'Variable Ref',
					align: 'left',
					type: 'custom',
					display: true,
				},
				{
					value: 'operator',
					text: 'Operator',
					align: 'left',
					listName: 'businessPolicyStatementOperator',
					type: 'list',
					display: true,
				},
				{
					value: 'valueFormatted',
					text: 'Value',
					align: 'left',
					type: 'custom',
					display: true,
					sortable: false,
				},
				{
					value: 'value',
					text: 'Value Raw',
					type: 'json',
					display: true,
					sortable: false,
				},
				{
					value: 'isIgnoreSubCategories',
					text: 'Ignore Sub Categories',
					type: 'bool',
					align: 'left',
					display: false,
				},
				{
					value: 'value.valueId',
					text: 'Value Id Raw',
					align: 'left',
					type: 'text',
					display: false,
					sortable: false,
				},
				{
					value: 'value.values',
					text: 'Values Raw',
					type: 'text',
					align: 'left',
					display: false,
					sortable: false,
				},
				{
					value: 'value.valueIds',
					text: 'Value Ids Raw',
					type: 'text',
					align: 'left',
					display: false,
					sortable: false,
				},
				{
					value: 'value.valueFrom',
					text: 'Value From Raw',
					align: 'left',
					type: 'text',
					display: false,
					sortable: false,
				},
				{
					value: 'value.valueTo',
					text: 'Value To Raw',
					align: 'left',
					type: 'text',
					display: false,
					sortable: false,
				},
			],
		},
	},
	entityListConfiguration: {
		listBusinessPolicyStatement: {
			query: {
				entityQuery: 'businessPolicyStatement',
				entityHeaders: 'headersBusinessPolicyStatement',
				excludeFields: ['content'],
				hasParent: false,
				children: [
					{
						entityQuery: 'productOfferingValue',
						entityHeaders: 'headersProductOffering',
						entityHeadersPrefix: 'Product Offering Value',
						showFields: [],
						filterFields: [],
						multiple: true,
						entityField: true,
						link: true,
					},
				],
			},
		},
	},
};
