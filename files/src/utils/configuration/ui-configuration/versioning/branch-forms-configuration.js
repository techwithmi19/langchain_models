export default {
	entityForms: {
		formBranch: {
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
									value: 'status',
									text: 'Status',
									type: 'custom',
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
									value: 'plannedActivationDate',
									text: 'Planned Activation Date',
									type: 'date-input',
									vee: 'dateNotInPastValidation',
								},
								/*								{
                  value: 'masterRevision',
                  text: 'Master Revision',
                  type: 'custom',
                  vee: 'required',
                },*/
							],
						},
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'ticketUrl',
									text: 'Ticket Link',
									type: 'url',
									//vee: 'required',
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
		formBranchChangeRequest: {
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
								{
									value: 'plannedActivationDate',
									text: 'Planned Activation Date',
									type: 'date-input',
									vee: 'dateNotInPastValidation',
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
		formBranchStatus: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'name',
									text: 'Name',
									type: 'text-input',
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
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									pickFromName: true,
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
									value: 'isItemsEditable',
									text: 'Items Editable',
									type: 'checkbox',
									defaultValue: true,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isBillingSyncAllowed',
									text: 'Billing Sync Allowed',
									type: 'checkbox',
									defaultValue: false,
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formBranchStatusTransition: {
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
									value: 'fromStatus',
									text: 'From Status',
									type: 'reference',
									referenceName: 'repoBranchStatus',
									referenceRepositoryName: 'repoBranchStatus',
									referenceType: 'BranchStatus',
									vee: 'required',
									notEditable: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'toStatus',
									text: 'To Status',
									type: 'reference',
									referenceName: 'repoBranchStatus',
									referenceRepositoryName: 'repoBranchStatus',
									referenceType: 'BranchStatus',
									vee: 'required',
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
									value: 'isInternalTransition',
									text: 'Internal Transition (API Only)',
									type: 'checkbox',
									defaultValue: false,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isActive',
									text: 'Active',
									type: 'checkbox',
									defaultValue: true,
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formBranchStatusTransitionBranchStatusParent: {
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
									value: 'transitionType',
									text: 'Transition Type',
									notEditable: true,
									type: 'custom',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'transitionStatus',
									text: 'Target Transition Status',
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
									value: 'isInternalTransition',
									text: 'Internal Transition (API Only)',
									type: 'checkbox',
									defaultValue: false,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isActive',
									text: 'Active',
									type: 'checkbox',
									defaultValue: true,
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
		headersBranch: {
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
					display: true,
					type: 'text',
					link: true,
					linkRouteName: 'branch',
					linkTypeOverride: 'Branch',
				},
				{
					value: 'masterRevision',
					text: 'Baseline Master Revision',
					align: 'left',
					display: true,
					type: 'custom',
				},
				{
					value: 'activatedMasterRevision',
					text: 'Activated Master Revision',
					align: 'left',
					display: true,
					type: 'custom',
				},
				{
					value: 'status',
					text: 'Status',
					type: 'reference',
					referenceRepositoryName: 'repoBranchStatus',
					referenceType: 'BranchStatus',
					align: 'left',
					display: true,
					link: true,
				},
				{
					value: 'createdTimestamp',
					text: 'Created Timestamp',
					align: 'left',
					display: true,
					type: 'datetime',
				},
				{
					value: 'plannedActivationDate',
					text: 'Planned Activation Date',
					align: 'left',
					display: true,
					type: 'date',
				},
				{
					value: 'validationsStatus',
					text: 'Validations Status',
					type: 'custom',
					align: 'left',
					display: true,
					sortable: false,
				},
				{
					value: 'ticketUrl',
					text: 'Ticket Link',
					align: 'center',
					display: true,
					type: 'url',
				},
				// {
				// 	value: 'isValidated',
				// 	text: 'Validations Status Flag',
				// 	type: 'bool',
				// 	align: 'left',
				// 	display: false,
				// 	sortable: false,
				// },
				// {
				// 	value: 'isBillingSynchronized',
				// 	text: 'Billing Synchronized Flag',
				// 	type: 'bool',
				// 	align: 'left',
				// 	display: false,
				// 	sortable: false,
				// },
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'initiateUser',
					text: 'Created by',
					align: 'left',
					display: false,
					sortable: false,
					type: 'text',
				},
				{
					value: 'initiateUserId',
					text: 'Created by user id',
					align: 'left',
					display: false,
					sortable: false,
					type: 'text',
				},
				{
					value: 'updatedUser',
					text: 'Updated by',
					align: 'left',
					display: false,
					sortable: false,
					type: 'text',
				},
				{
					value: 'updatedUserId',
					text: 'Updated by user id',
					align: 'left',
					display: false,
					sortable: false,
					type: 'text',
				},
				{
					value: 'locked',
					text: 'Locked',
					type: 'custom',
					align: 'left',
					display: true,
					sortable: false,
				},
				{
					value: 'lockedByUserId',
					text: 'Locked by user id',
					align: 'left',
					display: false,
					sortable: false,
					type: 'text',
				},
				{
					value: 'lockedByUser',
					text: 'Locked by',
					align: 'left',
					display: false,
					sortable: false,
					type: 'text',
				},
			],
		},
		headersBranchStatus: [
			{
				value: 'name',
				text: 'Name',
				align: 'left',
				display: true,
				type: 'text',
				link: true,
			},
			{
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'isItemsEditable',
				text: 'Items Editable',
				type: 'bool',
				align: 'left',
				display: true,
			},
			{
				value: 'isBillingSyncAllowed',
				text: 'Billing Sync Allowed',
				type: 'bool',
				align: 'left',
				display: true,
			},
			{
				value: 'createdTimestamp',
				text: 'Created Timestamp',
				align: 'left',
				type: 'datetime',
				display: false,
			},
			{
				value: 'updatedTimestamp',
				text: 'Updated Timestamp',
				align: 'left',
				type: 'datetime',
				display: false,
			},
			{
				value: 'initiateUser',
				text: 'Created by',
				align: 'left',
				display: false,
				sortable: false,
				type: 'text',
			},
			{
				value: 'initiateUserId',
				text: 'Created by user id',
				align: 'left',
				display: false,
				sortable: false,
				type: 'text',
			},
			{
				value: 'updatedUser',
				text: 'Updated by',
				align: 'left',
				display: false,
				sortable: false,
				type: 'text',
			},
			{
				value: 'updatedUserId',
				text: 'Updated by user id',
				align: 'left',
				display: false,
				sortable: false,
				type: 'text',
			},
		],
		headersBranchStatusTransition: [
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
				value: 'fromStatus',
				text: 'From Status',
				type: 'text',
				align: 'left',
				display: true,
			},
			{
				value: 'toStatus',
				text: 'To Status',
				type: 'text',
				align: 'left',
				display: true,
			},
			{
				value: 'isInternalTransition',
				text: 'Internal Transition (API Only)',
				type: 'bool',
				align: 'left',
				display: true,
			},
			{
				value: 'isActive',
				text: 'Active',
				type: 'bool',
				align: 'left',
				display: true,
			},
			{
				value: 'createdTimestamp',
				text: 'Created Timestamp',
				align: 'left',
				type: 'datetime',
				display: false,
			},
			{
				value: 'updatedTimestamp',
				text: 'Updated Timestamp',
				align: 'left',
				type: 'datetime',
				display: false,
			},
		],
		headersBranchStatusTransitionStatusParent: [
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
				value: 'transitionType',
				text: 'Transition Type',
				type: 'custom',
				align: 'left',
				display: true,
			},
			{
				value: 'transitionStatus',
				text: 'Target Transition Status',
				type: 'custom',
				align: 'left',
				display: true,
			},
			{
				value: 'isInternalTransition',
				text: 'Internal Transition (API Only)',
				type: 'bool',
				align: 'left',
				display: true,
			},
			{
				value: 'isActive',
				text: 'Active',
				type: 'bool',
				align: 'left',
				display: true,
			},
			{
				value: 'createdTimestamp',
				text: 'Created Timestamp',
				align: 'left',
				type: 'datetime',
				display: false,
			},
			{
				value: 'updatedTimestamp',
				text: 'Updated Timestamp',
				align: 'left',
				type: 'datetime',
				display: false,
			},
		],
		headersBranchDistributionStatus: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'branchId',
				text: 'Branch',
				align: 'left',
				display: true,
				type: 'reference',
				referenceRepositoryName: 'repoBranch',
				link: true,
			},
			{
				value: 'masterId',
				text: 'Master',
				type: 'storeReference',
				align: 'left',
				display: true,
				storeReferenceName: 'masterRevisions', // what this is doing
			},
			{
				value: 'envName',
				text: 'Environment Name',
				type: 'text',
				linkTypeOverride: 'ConfigurationEnvironment',
				nameKey: 'envName',
				align: 'left',
				display: true,
				link: true,
			},
			{
				value: 'message',
				text: 'Message',
				type: 'text',
				align: 'left',
				display: true,
			},
			{
				value: 'status',
				text: 'Status',
				type: 'custom',
				align: 'left',
				display: true,
			},
			{
				value: 'createdTimestamp',
				text: 'Created Timestamp',
				align: 'left',
				type: 'datetime',
				display: true,
			},
			{
				value: 'updatedTimestamp',
				text: 'Updated Timestamp',
				align: 'left',
				type: 'datetime',
				display: true,
			},
		],
		headersCatalogValidationStatus: [
			{
				value: 'validationName',
				text: 'Validation Name',
				type: 'text',
				align: 'left',
				display: false,
			},
			{
				value: 'messageFormatted',
				text: 'Message',
				type: 'custom',
				align: 'left',
				display: true,
			},
			{
				value: 'message',
				text: 'Raw Message',
				type: 'json',
				align: 'left',
				display: false,
			},
			{
				value: 'description',
				text: 'Description',
				type: 'text-description',
				align: 'left',
				display: true,
			},
			{
				value: 'status',
				text: 'Status',
				type: 'custom',
				align: 'left',
				display: true,
			},
			{
				value: 'createdTimestamp',
				text: 'Created Timestamp',
				align: 'left',
				type: 'datetime',
				display: true,
			},
			{
				value: 'updatedTimestamp',
				text: 'Updated Timestamp',
				align: 'left',
				type: 'datetime',
				display: true,
			},
		],
	},
};
