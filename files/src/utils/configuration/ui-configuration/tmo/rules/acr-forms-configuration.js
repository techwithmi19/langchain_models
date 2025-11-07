export default {
	entityForms: {
		formAutoConfigurationRule: {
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
	},
	entityTableHeaders: {
		headersAutoConfigurationRule: {
			enableServerPagination: true,
			headers: [
				{
					value: 'name',
					text: 'Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'mainPackage.id',
					valueKey: 'mainPackage.name',
					text: 'Package',
					align: 'left',
					type: 'text',
					link: true,
					display: false,
				},
				{
					value: 'baseSlo',
					text: 'Base SLO',
					align: 'left',
					type: 'object',
					multiple: true,
					display: true,
					link: true,
				},
				{
					value: 'currentOperation',
					text: 'Current Operation',
					align: 'left',
					type: 'list',
					listName: 'CurrentOperationDictionary',
					display: true,
				},
				{
					value: 'targetSlos',
					text: 'Target SLOs',
					align: 'left',
					type: 'object',
					multiple: true,
					display: true,
					link: true,
				},
				{
					value: 'autoOperation',
					text: 'Auto operation',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'acrType',
					text: 'Type',
					align: 'left',
					type: 'list',
					display: true,
					listName: 'ACRTypeDictionary',
				},
				{
					value: 'errorCode',
					text: 'Error Code',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'atLeastOne',
					text: 'Atleast One',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'status',
					text: 'Status',
					align: 'left',
					type: 'color-status',
					display: true,
					filterType: 'list',
					listName: 'ACRStatusDictionary',
				},
			],
		},
	},
};
