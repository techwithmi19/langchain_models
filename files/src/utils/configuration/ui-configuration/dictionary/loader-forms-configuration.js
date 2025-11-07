export default {
	entityForms: {
		loaderForm: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'loaderType',
									text: 'Loader Type',
									notEditable: true,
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
									value: 'parentId',
									text: 'Parent Entity',
									notEditable: true,
									type: 'custom',
									//	vee: 'required',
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
									value: 'extendedLoaderType',
									text: 'Extended Loader Type',
									// alwaysDisabled: false,
									type: 'custom',
									// vee: 'required',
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
									alwaysDisabled: false,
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
									value: 'default',
									text: 'Is Default?',
									type: 'switch-input',
									//	vee: 'required',
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersLoader: [
			{
				value: 'name',
				text: 'Name',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'value.type',
				text: 'Type',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'value.parentId',
				text: 'Parent Id',
				align: 'left',
				type: 'UUID',
				display: false,
			},
			{
				value: 'value.default',
				text: 'Default',
				align: 'left',
				type: 'bool',
				display: false,
			},
			{
				value: 'value',
				text: 'Configuration',
				align: 'left',
				type: 'json',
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
				display: false,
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
		headersLoaderJobs: {
			enableServerPagination: true,
			headers: [
				{
					value: 'id',
					text: 'Job#',
					align: 'left',
					display: false,
				},
				{
					value: 'insertDate',
					text: 'Insert Date',
					align: 'left',
					type: 'datetime',
					display: true,
				},
				{
					value: 'jobType',
					text: 'Job Type',
					align: 'left',
					type: 'list',
					listName: 'loaderJobType',
					display: true,
				},
				{
					value: 'loaderType',
					text: 'Loader Type',
					align: 'left',
					type: 'text',
					display: true,
					hideInFilter: true,
				},
				{
					value: 'params',
					text: 'Params',
					align: 'left',
					type: 'text',
					display: false,
					hideInFilter: true,
				},
				{
					value: 'changeRequestId',
					text: 'Change Request',
					align: 'left',
					display: false,
					sortable: false,
				},
				{
					value: 'completeDate',
					text: 'Complete Date',
					align: 'left',
					type: 'datetime',
					display: true,
				},
				{
					value: 'updatedDate',
					text: 'Updated Date',
					align: 'left',
					type: 'datetime',
					display: false,
				},
				{
					value: 'status',
					text: 'Status',
					align: 'left',
					type: 'list',
					listName: 'loaderStatus',
					display: true,
				},
				{
					value: 'resultCode',
					text: 'Result Code',
					align: 'left',
					display: false,
				},
				{
					value: 'resultMessage',
					text: 'Result Message',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'userId',
					text: 'User Id',
					align: 'left',
					display: false,
				},
				{
					value: 'deletedDate',
					text: 'Deleted Date',
					align: 'left',
					type: 'datetime',
					display: false,
				},
				{
					value: 'downloadAction',
					text: 'Action',
					align: 'left',
					type: 'custom',
					display: true,
					sortable: false,
				},
			],
		},
	},
};
