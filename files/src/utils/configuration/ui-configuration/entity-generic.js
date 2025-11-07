export default {
	entityForms: {
		formEntityGeneric: {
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
								},
								{
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
								},
								{
									value: 'description',
									text: 'Description',
									type: 'text-description',
								},
								{
									value: 'createdTimestamp',
									text: 'Created Timestamp',
									type: 'datetime',
								},
								{
									value: 'updatedTimestamp',
									text: 'Updated Timestamp',
									type: 'datetime',
								},
							],
						},
					],
				},
			],
		},
		formLocalization: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'id',
									type: 'id-label',
									text: 'Id',
								},
							],
						},
					],
				},
				{
					title: 'Primary Language',
					locale: 'PRIMARY',
					formRowCols: [
						{
							formFields: [
								{
									value: 'displayName',
									type: 'text-input',
									text: 'Display Name',
								},
								{
									value: 'description',
									type: 'text-description',
									text: 'Description',
								},
							],
						},
					],
				},
				{
					title: 'Second Language',
					locale: 'SECOND',
					formRowCols: [
						{
							formFields: [
								{
									value: 'displayName1',
									type: 'text-input',
									text: 'Display Name',
									editableIfActive: true,
								},
								{
									value: 'description1',
									type: 'text-description',
									text: 'Description',
									editableIfActive: true,
								},
							],
						},
					],
				},
				{
					title: 'Third Language',
					locale: 'THIRD',
					formRowCols: [
						{
							formFields: [
								{
									value: 'displayName2',
									type: 'text-input',
									text: 'Display Name',
									editableIfActive: true,
								},
								{
									value: 'description2',
									type: 'text-description',
									text: 'Description',
									editableIfActive: true,
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersReferenceSearch: [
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
				display: true,
				textNoTruncate: true,
			},
		],
	},
};
