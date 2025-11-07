export default {
	entityForms: {
		formBranchSyncStatus: {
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
									value: 'description',
									text: 'Synchronization Status',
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
		synchronizationHistory: [
			{
				value: 'id',
				text: 'Session Id',
				align: 'left',
				display: false,
			},
			{
				value: 'startedTimestamp',
				text: 'Initiated Timestamp',
				align: 'left',
				type: 'datetime',
				display: true,
			},
			{
				value: 'failedTimestamp',
				text: 'Failed Timestamp',
				align: 'left',
				type: 'datetime',
				display: false,
			},
			{
				value: 'completedTimestamp',
				text: 'Completed Timestamp',
				align: 'left',
				type: 'datetime',
				display: false,
			},
			{
				value: 'result',
				text: 'Result',
				align: 'left',
				type: 'custom',
				display: true,
			},
			{
				value: 'stackTrace',
				text: 'Error Message',
				align: 'left',
				type: 'text',
				dialogView: true,
				display: true,
			},
			{
				value: 'billingRequest',
				text: 'Billing Request',
				align: 'left',
				type: 'custom',
				display: true,
			},
			{
				value: 'billingResponse',
				text: 'Billing Response',
				align: 'left',
				type: 'custom',
				display: true,
			},
			{
				value: 'logFile',
				text: 'Log File',
				align: 'left',
				type: 'custom',
				display: true,
			},
			{
				value: 'sessionType',
				text: 'Session Type',
				align: 'left',
				type: 'list',
				listName: 'sessionType',
				display: true,
			},
			{
				value: 'initiatedBy',
				text: 'Initiated By',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'targetEnvironment',
				text: 'Target Environment',
				align: 'left',
				type: 'text',
				dialogView: true,
				display: true,
			},
		],
	},
};
