export default {
	entityForms: {
		FormItaSettingView: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'itaType',
									text: 'ITA Type',
									type: 'text',
								},
								{
									value: 'filePrefix',
									text: 'File Name Prefix',
									type: 'text',
									hideIf: 'itaType != "IMSI from File"',
								},
								{
									value: 'fileFormat',
									text: 'File Format',
									type: 'text',
									hideIf: 'itaType != "IMSI from File"',
								},
							],
						},
					],
				},
			],
		},
		FormItaImsiSettingView: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'itaType',
									text: 'ITA Type',
									type: 'text',
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headerImsiRange: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
				sortable: false,
			},
			{
				value: 'imsiStartRange',
				text: 'IMSI Range From',
				type: 'text',
				align: 'left',
				display: true,
			},
			{
				value: 'imsiEndRange',
				text: 'IMSI Range To',
				type: 'text',
				align: 'left',
				display: true,
			},
			{
				value: 'planName',
				text: 'Price Plan',
				type: 'text',
				align: 'left',
				display: true,
			},
			{
				value: 'description',
				text: 'Description',
				type: 'text',
				align: 'left',
				display: true,
			},
		],
	},
};
