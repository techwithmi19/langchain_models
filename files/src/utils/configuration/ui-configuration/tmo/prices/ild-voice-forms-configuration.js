import moment from 'moment-timezone';

export default {
	entityForms: {
		formIldVoiceCreateForm: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'costingRuleName',
									text: 'Costing Rule',
									type: 'reference',
									returnObject: true,
									referenceRepositoryName: 'repoIldCostingRules',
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
									value: 'onnetIldTollCharge',
									text: 'On-Net ILD Toll Charge',
									type: 'number',
									tooltipMessageCode: 'formDAVoiceConfiguration.charge',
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
									value: 'offnetIldTollCharge',
									text: 'Off-Net ILD Toll Charge',
									type: 'number',
									tooltipMessageCode: 'formDAVoiceConfiguration.charge',
								},
							],
						},
					],
				},
			],
		},
		formNewPricePlanRateIldVoice: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									vee: 'required|dateNotInPastValidation',
									validateBillPeriod: true,
								},
							],
						},
					],
				},
			],
		},
		formChangeRequestIldVoiceStandardRateConfiguration: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'costingRuleName',
									text: 'Costing Rule',
									type: 'reference',
									returnObject: true,
									referenceRepositoryName: 'repoIldCostingRules',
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
									value: 'confirmationMessage',
									type: 'custom',
									editableIfActive: false,
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersIldVoicePricePlanSummary: {
			enableServerPagination: true,
			headers: [
				{
					value: 'costBand.name',
					text: 'ILD Country Name',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'startDate',
					text: 'Valid From',
					align: 'left',
					display: true,
					type: 'datetime',
				},
				{
					value: 'costingRuleName.name',
					text: 'Costing Rule',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'onnetIldTollCharge',
					text: 'On-Net ILD Toll Charge',
					align: 'left',
					display: true,
					type: 'money',
				},
				{
					value: 'offnetIldTollCharge',
					text: 'Off-Net ILD Toll Charge',
					align: 'left',
					display: true,
					type: 'money',
				},
			],
		},
		headersIldVoicePricePlan: {
			enableServerPagination: false,
			headers: [
				{
					value: 'costBand.name',
					text: 'ILD Country Name',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'startDate',
					text: 'Valid From',
					align: 'left',
					display: true,
					type: 'date',
					validateBillPeriod: true,
				},
				{
					value: 'costingRuleName.name',
					text: 'Costing Rule',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'onnetIldTollCharge',
					text: 'On-Net ILD Toll Charge',
					align: 'left',
					display: true,
					type: 'money',
				},
				{
					value: 'offnetIldTollCharge',
					text: 'Off-Net ILD Toll Charge',
					align: 'left',
					display: true,
					type: 'money',
				},
			],
		},
		headersIldViewVoicePricePlan: {
			enableServerPagination: false,
			headers: [
				{
					value: 'costBandName',
					text: 'ILD Country Name',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'startDtm',
					text: 'Valid From',
					align: 'left',
					display: true,
					type: 'datetime',
				},
				{
					value: 'costingRuleName',
					text: 'Costing Rule',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'onnetEventClassName',
					text: 'On-Net Event Class',
					align: 'left',
					display: false,
					type: 'custom',
					filterType: 'reference',
					filterRepositories: [
						{
							name: 'repoIldVoiceOnNetEventClass',
							label: 'ILD On-Net Event Class',
						},
					],
				},
				{
					value: 'onnetIldTollCharge',
					text: 'On-Net ILD Toll Charge',
					align: 'left',
					display: true,
					type: 'money',
				},
				{
					value: 'offnetEventClassName',
					text: 'Off-Net Event Class',
					align: 'left',
					display: false,
					type: 'custom',
					filterType: 'reference',
					filterRepositories: [
						{
							name: 'repoIldVoiceOffNetEventClass',
							label: 'ILD OFF-Net Event Class',
						},
					],
				},
				{
					value: 'offnetIldTollCharge',
					text: 'Off-Net ILD Toll Charge',
					align: 'left',
					display: true,
					type: 'money',
				},
			],
		},
	},
};
