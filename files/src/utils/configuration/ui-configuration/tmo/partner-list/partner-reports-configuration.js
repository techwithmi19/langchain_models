export default {
	entityForms: {
		formPartnerReports: {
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
			],
		},
	},
	entityTableHeaders: {
		headersPartnerReportList: {
			enableServerPagination: false,
			headers: [
				{
					value: 'id',
					text: 'ID',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'name',
					text: 'Report Name',
					type: 'text',
					align: 'left',
					display: true,
				},
				{
					value: 'reportType',
					text: 'Type',
					type: 'text',
					align: 'left',
					display: true,
				},
				{
					value: 'lastScheduledDate',
					text: 'Last Schedule Date',
					type: 'datetime',
					align: 'left',
					display: true,
				},
				{
					value: 'lastReportStatus',
					text: 'Last Reports Status',
					align: 'left',
					display: true,
				},
				{
					value: 'lastExecutionTime',
					text: 'Last Excecution Time',
					align: 'left',
					display: true,
				},
				{
					value: 'lastHistoryData',
					text: 'Last History Data',
					align: 'false',
					display: true,
				},
			],
		},
	},
};
