export default {
	entityForms: {
		formTag: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'name',
									text: 'Name',
									type: 'text-input',
									vee: 'required|min:5|max:100',
								},
								{
									value: 'tagGroupReference',
									text: 'Tag Group',
									type: 'reference',
									referenceName: 'tagGroupReference',
									referenceRepositoryName: 'repoTagGroup',
									referenceType: 'TagGroup',
									idKey: 'name',
									vee: 'required',
									crNotRequired: true,
									referenceCreation: {
										enabled: true,
										form: 'formTagGroup',
										repository: 'repoTagGroup',
										title: 'New Tag Group',
										field: 'tagGroupReference',
										referenceType: 'TagGroup',
									},
								},
							],
						},
					],
				},
			],
		},
		formTagGroup: {
			formRows: [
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
			],
		},
	},
	entityTableHeaders: {
		headersTag: [
			{
				value: 'name',
				text: 'Name',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'tagGroupReference',
				text: 'Tag Group',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'createdTimestamp',
				text: 'Created Timestamp',
				align: 'left',
				display: true,
				type: 'datetime',
			},
		],
		headersTagGroup: [
			{
				value: 'name',
				text: 'Name',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'tagGroupType',
				text: 'Behavior',
				align: 'left',
				type: 'text',
				display: false,
			},
			{
				value: 'tagGroupConditionType',
				text: 'Group Condition Type',
				align: 'left',
				type: 'text',
				display: false,
			},
			{
				value: 'createdTimestamp',
				text: 'Created Timestamp',
				align: 'left',
				display: true,
				type: 'datetime',
			},
		],
	},
};
