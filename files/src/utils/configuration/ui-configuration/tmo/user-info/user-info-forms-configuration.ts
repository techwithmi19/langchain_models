export const userInfoFormsConfiguration = {
	entityForms: {
		userInfo: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'fullName',
									text: 'Name',
									type: 'text-input',
									editableIfActive: true,
								},
								{
									value: 'name',
									text: 'User ID',
									type: 'text-input',
									editableIfActive: true,
								},
								{
									value: 'roleNames',
									text: 'Role(s)',
									type: 'text-combo',
									editableIfActive: true,
								},
							],
						},
					],
				},
			],
		},
	},
};
