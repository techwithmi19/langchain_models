export default {
	entityForms: {
		formProductOfferingTemplatesGroup: {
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
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'productOfferingTemplateIds',
									text: 'Templates',
									type: 'reference',
									referenceType: 'ProductOfferingTemplate',
									referenceRepositoryName: 'repoProductOfferingTemplate',
									array: true,
									multiple: true,
									editableIfActive: true,
									filterExpression: 'isPOIgnoreTemplateTransition==false',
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
									editableIfActive: true,
								},
							],
						},
					],
				},
			],
		},
		formProductOfferingTemplatesGroupTemplateTab: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'group',
									text: 'Group',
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
		headersProductOfferingTemplatesGroup: [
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
				type: 'text',
			},
			{
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				type: 'text',
				display: false,
			},
			{
				value: 'productOfferingTemplateIds',
				text: 'Templates',
				align: 'left',
				type: 'reference',
				referenceType: 'ProductOfferingTemplate',
				referenceRepositoryName: 'repoProductOfferingTemplate',
				multiple: true,
				display: true,
				link: true,
				linkRouteName: 'product-offering-template',
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				type: 'text',
				display: false,
			},
		],
		headersProductOfferingTemplatesGroupTemplateTab: [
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
				type: 'text',
			},
			{
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'templates',
				text: 'Other Templates',
				align: 'left',
				type: 'custom',
				display: true,
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				type: 'text',
				display: false,
			},
		],
	},
};
