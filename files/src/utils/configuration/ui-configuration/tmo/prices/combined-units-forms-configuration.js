export default {
	entityForms: {
		formCombinedUnitsPricePlan: {
			formRows: [
				{
					title: 'Combined Units',
					name: 'combinedUnits',
					formRowCols: [],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'mrcIncludedUnits',
									text: 'MRC Included Units',
									editableIfActive: true,
									type: 'number-input',
									vee: 'required|min_value:0',
									tooltipMessageCode: 'formPricesCombinedUnits.MRCIncludedUnits',
									notAllowedDecimal: true,
								},
								{
									value: 'aggregationLevel',
									text: 'Aggregation Level',
									type: 'reference',
									referenceRepositoryName: 'repoAggregationLevel',
									editableIfActive: true,
									notClearable: true,
									vee: 'required',
									tooltipMessageCode: 'formPricesCombinedUnits.aggregationLevel',
								},
							],
						},
						{
							formFields: [
								{
									value: 'overageCharge',
									text: 'Overage Charge',
									type: 'money-input',
									vee: 'required|min_value:0|maxIntegerDigits:4|decimal:6',
									tooltipMessageCode: 'formPricesCombinedUnits.overageCharge',
								},
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									editableIfActive: true,
									vee: 'required|dateNotInPastValidation',
									validateBillPeriod: true,
								},
							],
						},
					],
				},
				{
					title: 'Event Types',
					name: 'eventTypes',
					formRowCols: [],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'data',
									text: 'Data',
									type: 'switch-input',
									editableIfActive: true,
								},
								{
									value: 'dataUnit',
									text: '1 Unit',
									type: 'number-input',
									vee: 'required|min_value:1',
									notAllowedDecimal: true,
									hideIf: '!data',
									tooltipMessageCode: 'formPricesCombinedUnits.units',
									suffix: 'MB',
								},
							],
						},
						{
							formFields: [],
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
									value: 'dataPricingSchema',
									text: 'Pricing Name',
									type: 'custom',
									vee: 'required',
									editableIfActive: true,
									hideIf: '!data',
								},
							],
						},
						{
							formFields: [
								{
									value: 'dataCustomizedPricing',
									text: 'Customized Pricing',
									type: 'switch-input',
									editableIfActive: true,
									hideIf: '!data',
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
									value: 'dataIncludeEvents',
									text: 'Include Event Class Name(s)',
									type: 'custom',
									filterOnlyByName: true,
									returnObject: true,
									editableIfActive: true,
									vee: 'required',
									hideIf: '!dataCustomizedPricing || !data',
									disableIf: 'dataCustomizedPricing === false',
									tooltipMessageCode: 'formPricesCombinedUnits.includeEventClass',
								},
							],
						},
						{
							formFields: [
								{
									value: 'dataExcludeEvents',
									text: 'Exclude Event Class Name(s)',
									type: 'custom',
									filterOnlyByName: true,
									returnObject: true,
									editableIfActive: true,
									hideIf: '!dataCustomizedPricing || !data',
									disableIf: 'dataCustomizedPricing === false',
									tooltipMessageCode: 'formPricesCombinedUnits.excludeEventClass',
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
									value: 'voice',
									text: 'Voice',
									type: 'switch-input',
									editableIfActive: true,
								},
								{
									value: 'voiceUnit',
									text: '1 Unit',
									type: 'number-input',
									vee: 'required|min_value:1',
									notAllowedDecimal: true,
									hideIf: '!voice',
									tooltipMessageCode: 'formPricesCombinedUnits.units',
									suffix: 'MOU',
								},
							],
						},
						{
							formFields: [],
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
									value: 'voicePricingSchema',
									text: 'Pricing Name',
									type: 'custom',
									vee: 'required',
									editableIfActive: true,
									hideIf: '!voice',
								},
							],
						},
						{
							formFields: [
								{
									value: 'voiceCustomizedPricing',
									text: 'Customized Pricing',
									type: 'switch-input',
									editableIfActive: true,
									hideIf: '!voice',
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
									value: 'voiceIncludeEvents',
									text: 'Include Event Class Name(s)',
									type: 'custom',
									filterOnlyByName: true,
									returnObject: true,
									editableIfActive: true,
									vee: 'required',
									hideIf: '!voiceCustomizedPricing || !voice',
									disableIf: 'voiceCustomizedPricing === false',
									tooltipMessageCode: 'formPricesCombinedUnits.includeEventClass',
								},
							],
						},
						{
							formFields: [
								{
									value: 'voiceExcludeEvents',
									text: 'Exclude Event Class Name(s)',
									type: 'custom',
									filterOnlyByName: true,
									returnObject: true,
									editableIfActive: true,
									hideIf: '!voiceCustomizedPricing || !voice',
									disableIf: 'voiceCustomizedPricing === false',
									tooltipMessageCode: 'formPricesCombinedUnits.excludeEventClass',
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
									value: 'sms',
									text: 'SMS',
									type: 'switch-input',
									editableIfActive: true,
								},
								{
									value: 'smsUnit',
									text: '1 Unit',
									type: 'number-input',
									vee: 'required|min_value:1',
									notAllowedDecimal: true,
									hideIf: '!sms',
									tooltipMessageCode: 'formPricesCombinedUnits.units',
									suffix: 'SMS',
								},
							],
						},
						{
							formFields: [],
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
									value: 'smsPricingSchema',
									text: 'Pricing Name',
									type: 'custom',
									vee: 'required',
									editableIfActive: true,
									hideIf: '!sms',
								},
							],
						},
						{
							formFields: [
								{
									value: 'smsCustomizedPricing',
									text: 'Customized Pricing',
									type: 'switch-input',
									editableIfActive: true,
									hideIf: '!sms',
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
									value: 'smsIncludeEvents',
									text: 'Include Event Class Name(s)',
									type: 'custom',
									filterOnlyByName: true,
									returnObject: true,
									editableIfActive: true,
									vee: 'required',
									hideIf: '!smsCustomizedPricing || !sms',
									disableIf: 'smsCustomizedPricing === false',
									tooltipMessageCode: 'formPricesCombinedUnits.includeEventClass',
								},
							],
						},
						{
							formFields: [
								{
									value: 'smsExcludeEvents',
									text: 'Exclude Event Class Name(s)',
									type: 'custom',
									filterOnlyByName: true,
									returnObject: true,
									editableIfActive: true,
									hideIf: '!smsCustomizedPricing || !sms',
									disableIf: 'smsCustomizedPricing === false',
									tooltipMessageCode: 'formPricesCombinedUnits.excludeEventClass',
								},
							],
						},
					],
				},
			],
		},
		formCombinedUnitsPricePlanView: {
			formRows: [
				{
					title: 'Combined Units',
					name: 'combinedUnits',
					formRowCols: [],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'mrcIncludedUnits',
									text: 'MRC Included Units',
									type: 'number-input',
								},
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
								},
							],
						},
						{
							formFields: [
								{
									value: 'overageCharge',
									text: 'Overage Charge',
									type: 'money-input',
								},
								{
									value: 'aggregationLevel',
									text: 'Aggregation Level',
									type: 'reference',
									referenceRepositoryName: 'repoAggregationLevel',
								},
							],
						},
					],
				},
				{
					title: 'Event Types',
					name: 'eventTypes',
					formRowCols: [],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'data',
									text: 'Data',
									type: 'switch-input',
								},
								{
									value: 'dataUnit',
									text: '1 Unit',
									type: 'number-input',
									hideIf: '!data',
								},
								{
									value: 'dataPricingName',
									text: 'Pricing Name',
									type: 'text',
									hideIf: '!data',
									noTextTruncate: true,
								},
							],
						},
						{
							formFields: [],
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
									value: 'dataIncludeEvents',
									text: 'Include Event Class Name(s)',
									type: 'object',
									multiple: true,
									hideIf: '!data',
								},
							],
						},
						{
							formFields: [
								{
									value: 'dataExcludeEvents',
									text: 'Exclude Event Class Name(s)',
									type: 'object',
									multiple: true,
									hideIf: '!data',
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
									value: 'voice',
									text: 'Voice',
									type: 'switch-input',
								},
								{
									value: 'voiceUnit',
									text: '1 Unit',
									type: 'number-input',
									hideIf: '!voice',
								},
								{
									value: 'voicePricingName',
									text: 'Pricing Name',
									type: 'text',
									hideIf: '!voice',
									noTextTruncate: true,
								},
							],
						},
						{
							formFields: [],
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
									value: 'voiceIncludeEvents',
									text: 'Include Event Class Name(s)',
									type: 'object',
									multiple: true,
									hideIf: '!voice',
								},
							],
						},
						{
							formFields: [
								{
									value: 'voiceExcludeEvents',
									text: 'Exclude Event Class Name(s)',
									type: 'object',
									multiple: true,
									hideIf: '!voice',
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
									value: 'sms',
									text: 'SMS',
									type: 'switch-input',
								},
								{
									value: 'smsUnit',
									text: '1 Unit',
									type: 'number-input',
									hideIf: '!sms',
								},
								{
									value: 'smsPricingName',
									text: 'Pricing Name',
									type: 'text',
									hideIf: '!sms',
									noTextTruncate: true,
								},
							],
						},
						{
							formFields: [],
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
									value: 'smsIncludeEvents',
									text: 'Include Event Class Name(s)',
									type: 'object',
									multiple: true,
									hideIf: '!sms',
								},
							],
						},
						{
							formFields: [
								{
									value: 'smsExcludeEvents',
									text: 'Exclude Event Class Name(s)',
									type: 'object',
									multiple: true,
									hideIf: '!sms',
								},
							],
						},
					],
				},
			],
		},
	},
};
