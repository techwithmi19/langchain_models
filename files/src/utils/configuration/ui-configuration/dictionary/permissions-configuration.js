export default {
	entityForms: {
		formConfigurationPermissions: {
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
									value: 'role',
									text: 'Role',
									type: 'custom',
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
					formRowCols: [
						{
							formFields: [
								{
									value: 'subject',
									text: 'Subject/Subject Group',
									//type: 'text-input',
									type: 'custom',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'action',
									text: 'Action',
									vee: 'required',
									type: 'list',
									listName: 'configurationPermissionType',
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
									value: 'inverted',
									text: 'Inverted',
									type: 'checkbox',
									defaultValue: false,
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
		formConfigurationPermissionTypes: {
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
									value: 'subject',
									text: 'Subject',
									type: 'text-input',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'subjectGroup',
									text: 'Subject Group',
									type: 'text-input',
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
		headersConfigurationPermissions: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'role',
				text: 'Role',
				align: 'left',
				display: true,
			},
			{
				value: 'subject',
				text: 'Subject/Subject Group',
				align: 'left',
				display: true,
			},
			{
				value: 'action',
				text: 'Action',
				align: 'left',
				display: true,
			},
			{
				value: 'inverted',
				text: 'Inverted',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'createdTimestamp',
				text: 'Created Timestamp',
				align: 'left',
				display: false,
				type: 'dateTime',
			},
			{
				value: 'updatedTimestamp',
				text: 'Updated Timestamp',
				align: 'left',
				display: false,
				type: 'dateTime',
			},
			{
				value: 'deletedTimestamp',
				text: 'Deleted Timestamp',
				align: 'left',
				display: false,
				type: 'dateTime',
			},
		],
		headersConfigurationPermissionTypes: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'subject',
				text: 'Subject',
				align: 'left',
				display: true,
			},
			{
				value: 'subjectGroup',
				text: 'Subject Group',
				align: 'left',
				display: true,
			},
			{
				value: 'createdTimestamp',
				text: 'Created Timestamp',
				align: 'left',
				display: false,
				type: 'dateTime',
			},
			{
				value: 'updatedTimestamp',
				text: 'Updated Timestamp',
				align: 'left',
				display: false,
				type: 'dateTime',
			},
			{
				value: 'deletedTimestamp',
				text: 'Deleted Timestamp',
				align: 'left',
				display: false,
				type: 'dateTime',
			},
		],
	},
};
