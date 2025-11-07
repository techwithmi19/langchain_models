import moment from 'moment-timezone';

export default {
	entityForms: {
		formPartnerViewDump: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'pricePlans',
									text: 'Price Plans',
									type: 'custom',
									display: true,
									multiple: true,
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
									text: 'SLOs',
									value: 'irgs',
									type: 'custom',
									display: true,
									vee: 'required',
								},
								{
									text: 'Dump Type',
									value: 'operation',
									type: 'custom',
									display: true,
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formChangeRequestList: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'id',
									text: 'CR ID',
									type: 'id-label',
									tooltipMessageCode: 'formChangeRequest.id',
									hideIf: '!id',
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
									value: 'changeRequestId',
									text: 'T-Mobile Reference',
									type: 'text-input',
									vee: 'notAllSpaces|max:80',
									editableIfActive: true,
									tooltipMessageCode: 'formChangeRequest.changeRequestId',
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
									value: 'name',
									text: 'CR Name',
									type: 'text-input',
									vee: 'required|max:80',
									editableIfActive: true,
									tooltipMessageCode: 'formChangeRequest.name',
								},
							],
						},
						{
							formFields: [
								{
									value: 'plannedLaunchDate',
									text: 'Due Date',
									type: 'date-input',
									minDays: -1,
									vee: 'required|dateTimeNotInPastValidation',
									editableIfActive: true,
									tooltipMessageCode: 'formChangeRequest.plannedLaunchDate',
									endDate: true,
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
									text: 'Description',
									type: 'text-description',
									editableIfActive: true,
									vee: 'max:3000',
									tooltipMessageCode: 'formChangeRequest.description',
								},
								{
									value: 'partnerName',
									text: 'Partner Name',
									type: 'text-input',
									tooltipMessageCode: 'formPartnerInfo.name',
									editableIfActive: true,
									customNameValidation: 'name',
									vee: 'required|max:80|alphaNumUnderScoreDotSpec',
									serverValidationAction: 'UPSERT_PARTNER',
								},
								{
									value: 'crCategory',
									text: 'CR Category',
									type: 'custom',
									editableIfActive: true,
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
									value: 'notes',
									text: 'Notes',
									type: 'text-combo',
									editableIfActive: true,
									tooltipMessageCode: 'formChangeRequest.notes',
								},
							],
						},
					],
				},
			],
		},
		formApproverDetailsView: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'approvedDate',
									text: 'Approved Date',
									type: 'text-input',
									fixedLeftSize: true,
									hideIf: '!approvedDate',
								},
							],
						},
						{
							formFields: [
								{
									value: 'approvedBy',
									text: 'Approved By',
									type: 'text-input',
									fixedLeftSize: true,
									hideIf: '!approvedBy',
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
									value: 'rejectedDate',
									text: 'Reject Date',
									type: 'text-input',
									fixedLeftSize: true,
									hideIf: '!rejectedDate',
								},
							],
						},
						{
							formFields: [
								{
									value: 'rejectedBy',
									text: 'Rejected By',
									type: 'text-input',
									fixedLeftSize: true,
									hideIf: '!rejectedBy',
								},
							],
						},
						{
							formFields: [
								{
									value: 'rejectReason',
									text: 'Reject Reason',
									type: 'text-input',
									fixedLeftSize: true,
									hideIf: '!rejectReason',
								},
							],
						},
					],
				},
			],
		},
		formChangeRequestDetailsView: {
			formRows: [
				{
					title: 'Details',
					name: 'details',
					formRowCols: [
						{
							formFields: [
								{
									value: 'id',
									text: 'CR ID',
									type: 'text-input',
									fixedLeftSize: true,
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
									value: 'changeRequestId',
									text: 'T-Mobile Reference',
									type: 'text-input',
									fixedLeftSize: true,
								},
								{
									value: 'name',
									text: 'CR Name',
									type: 'text-input',
									editableIfActive: true,
									fixedLeftSize: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'plannedLaunchDate',
									text: 'Due Date',
									type: 'date-input',
									renderFullTimestamp: false,
									fixedLeftSize: true,
								},
								{
									value: 'status',
									text: 'Status',
									type: 'list',
									listName: 'ChangeRequestStatusDictionary',
									fixedLeftSize: true,
								},
								{
									value: 'crCategory',
									text: 'CR Category',
									type: 'list',
									listName: 'ChangeRequestCrCategory',
									fixedLeftSize: true,
								},
								{
									value: 'newPartnerName',
									text: 'Partner Name',
									type: 'text-input',
									fixedLeftSize: true,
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
									text: 'Description',
									type: 'text-description',
									editableIfActive: true,
									descriptionTextSize: true,
									fixedLeftSize: true,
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
									value: 'notes',
									text: 'Notes',
									type: 'text-combo',
									editableIfActive: true,
									descriptionTextSize: true,
									fixedLeftSize: true,
								},
							],
						},
					],
				},
				{
					title: 'Additional Details',
					name: 'additionalDetails',
					formRowCols: [
						{
							formFields: [
								{
									value: 'shortCreatedBy',
									text: 'Created By',
									type: 'text-input',
									fixedLeftSize: true,
								},
								{
									value: 'createdDate',
									text: 'Created Date',
									type: 'date-input',
									renderFullTimestamp: false,
									fixedLeftSize: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'shortModifiedBy',
									text: 'Modified By',
									type: 'text-input',
									fixedLeftSize: true,
								},
								{
									value: 'lastModifiedDate',
									text: 'Modified Date',
									type: 'date-input',
									renderFullTimestamp: false,
									fixedLeftSize: true,
								},
							],
						},
					],
				},
			],
		},
		formChangeRequestIMSIRange: {
			formRows: [
				{
					title: 'Range',
					name: 'range',
					alwaysExpanded: true,
					collapse: false,
					formRowCols: [
						{
							formFields: [
								{
									value: 'imsiRangeFrom',
									text: 'From',
									type: 'number-input',
									vee: 'required|integer|max:15|between:0,@imsiRangeTo',
									notAllowedDecimal: true,
									noMultipleZero: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'imsiRangeTo',
									text: 'To',
									type: 'number-input',
									vee: 'required|integer|max:15|greaterThanValidation:@imsiRangeFrom',
									tooltipMessageCode: 'formIMSIRange.imsiRangeTo',
									notAllowedDecimal: true,
									noMultipleZero: true,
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
									value: 'reuseSim',
									text: 'Reuse SIM',
									type: 'switch-input',
									tooltipMessageCode: 'formIMSIRange.reUseSim',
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
									value: 'imsiIdentifier',
									text: 'IMSI Identifier',
									type: 'text-input',
									vee: 'alphaNumSpec|notAllSpaces|max:40',
									tooltipMessageCode: 'formIMSIRange.IMSIIdentifier',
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
									text: 'Description',
									type: 'text-description',
								},
							],
						},
					],
				},
			],
		},
		formChangeRequestTloConfiguration: {
			formRows: [
				{
					title: 'TLO Configuration',
					name: 'tloDetails',
					alwaysExpanded: true,
					collapse: false,
					formRowCols: [
						{
							formFields: [
								{
									value: 'templateId',
									text: 'TLO Template',
									type: 'reference',
									referenceRepositoryName: 'repoTloTemplate',
									vee: 'required',
									tooltipMessageCode: 'formTLOConfiguration.templateId',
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
									value: 'name',
									text: 'TLO Name',
									type: 'text-input',
									vee: 'required|max:40|alphaNumSpec',
									serverValidationAction: 'UPSERT_TLO',
									tooltipMessageCode: 'formTLOConfiguration.name',
								},
							],
						},
						{
							formFields: [
								{
									value: 'status',
									text: 'Status',
									type: 'list',
									listName: 'OfferingStatusDictionary',
									vee: 'required',
									filterExpression: '(value=="7021759771013444981",value=="9140545748713273966")',
									tooltipMessageCode: 'formTLOConfiguration.status',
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
									value: 'availableFrom',
									text: 'Available From',
									type: 'date-input',
									vee: 'required|dateNotInPastByStatus:availableFrom,@status',
									defaultValue: moment().format('YYYY-MM-DD'),
									tooltipMessageCode: 'formTLOConfiguration.availableFrom',
								},
							],
						},
						{
							formFields: [
								{
									value: 'availableTo',
									text: 'Available To',
									type: 'date-input',
									vee: 'required|dateToValidation:@availableFrom,fromCurrent|dateNotInFutureValidation:availableTo,@status|dateNotInPastByStatus:availableTo,@status',
									editableIfActive: true,
									defaultValue: moment().add(20, 'years').format('YYYY-MM-DD'),
									tooltipMessageCode: 'formTLOConfiguration.availableTo',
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
									value: 'compatibleBanOfferId',
									text: 'Compatible BAN Offer ID',
									type: 'reference',
									referenceRepositoryName: 'repoCompatibleBanOfferId',
									tooltipMessageCode: 'formTLOConfiguration.compatibleBanOfferId',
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
									value: 'restrictedUpgradedTo',
									text: 'Can be upgrade to',
									type: 'custom',
									referenceRepositoryName: 'repoTopLevelOfferingCategory',
									returnObject: true,
									multiple: true,
									tooltipMessageCode: 'formTLOConfiguration.restrictedUpgradedTo',
									defaultValue: [{ id: 'currentTlo', name: 'Current TLO', notRemovable: true }],
								},
							],
						},
						{
							formFields: [
								{
									value: 'partners',
									text: 'Link to Demo Partner',
									type: 'reference',
									referenceRepositoryName: 'repoLinkToDemoPartner',
									returnObject: true,
									multiple: true,
									tooltipMessageCode: 'formTLOConfiguration.partners',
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
									value: 'simBankOfferId',
									text: 'SIM Bank Offer ID',
									type: 'custom',
									referenceRepositoryName: 'repoSimBankOfferId',
									tooltipMessageCode: 'formTLOConfiguration.simBankOfferId',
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
									value: 'simBankTransactionFlag',
									text: 'Automatic SIM Bank Transition',
									type: 'switch-input',
									editableIfActive: true,
									tooltipMessageCode: 'formTLOConfiguration.simBankTransactionFlag',
								},
								{
									value: 'moveToSimBankAfterDays',
									text: 'Move to SIM Bank After, Days',
									type: 'number-input',
									editableIfActive: true,
									vee: 'between:1,999',
									defaultValue: '90',
									tooltipMessageCode: 'formTLOConfiguration.moveToSimBankAfterDays',
								},
								{
									value: 'defaultOffering',
									text: 'Default Offering',
									type: 'switch-input',
									defaultValue: false,
									editableIfActive: true,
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
									value: 'description',
									text: 'TLO Description',
									type: 'text-description',
									vee: 'required|max:255',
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
			],
		},
		formChangeRequestSloConfiguration: {
			formRows: [
				{
					title: 'SLO Configuration',
					name: 'sloDetails',
					alwaysExpanded: true,
					collapse: false,
					formRowCols: [
						{
							formFields: [
								{
									value: 'templateId',
									text: 'SLO Template',
									type: 'reference',
									referenceRepositoryName: 'repoSecondLevelOfferingTemplate',
									editableIfActive: true,
									vee: 'required',
									returnObject: true,
									tooltipMessageCode: 'formSLOConfiguration.templateId',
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
									value: 'offerId',
									text: 'Offer ID',
									type: 'text-input',
									vee: 'required|max:40|alphaNumUnderScoreDotDollarSpec',
									editableIfActive: true,
									serverValidationAction: 'UPSERT_EXCLUSIVE_SLO',
									tooltipMessageCode: 'formSLOConfiguration.offerId',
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
									value: 'name',
									text: 'SLO Name',
									type: 'text-input',
									vee: 'required|max:40|alphaNumUnderScoreDotDollarSpec',
									editableIfActive: true,
									serverValidationAction: 'UPSERT_EXCLUSIVE_SLO',
									tooltipMessageCode: 'formSLOConfiguration.name',
								},
							],
						},
						{
							formFields: [
								{
									value: 'status',
									text: 'Status',
									type: 'custom',
									vee: 'required',
									editableIfActive: true,
									tooltipMessageCode: 'formSLOConfiguration.status',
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
									value: 'availableFrom',
									text: 'Available From',
									type: 'date-input',
									vee: 'required|dateNotInFutureValidation:availableFrom,@status|dateNotInPastByStatus:availableFrom,@status',
									editableIfActive: true,
									defaultValue: moment().format('YYYY-MM-DD'),
									tooltipMessageCode: 'formSLOConfiguration.availableFrom',
								},
							],
						},
						{
							formFields: [
								{
									value: 'availableTo',
									text: 'Available To',
									type: 'date-input',
									vee: 'required|dateToValidation:@availableFrom,fromCurrent|dateNotInFutureValidation:availableTo,@status|dateNotInPastByStatus:availableTo,@status',
									editableIfActive: true,
									defaultValue: moment().add(20, 'years').format('YYYY-MM-DD'),
									tooltipMessageCode: 'formSLOConfiguration.availableTo',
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
									value: 'description',
									text: 'Description',
									type: 'text-description',
									editableIfActive: true,
									vee: 'required|max:255',
									tooltipMessageCode: 'formSLOConfiguration.description',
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
		formChangeRequestSloTextCharacteristics: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'defaultValue',
									text: 'Default Value',
									type: 'text-input',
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
									value: 'defaultOverrides',
									text: 'Override',
									type: 'switch-input',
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
									value: 'offeringCharacteristic.externalName',
									text: 'External Name',
									type: 'text',
									alwaysDisabled: true,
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
			],
		},
		formChangeRequestSloNumberCharacteristics: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'offeringCharacteristic.min',
									text: 'Min',
									type: 'custom',
									vee: 'between:0,@offeringCharacteristic.max',
									noMultipleZero: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'offeringCharacteristic.max',
									text: 'Max',
									type: 'custom',
									vee: 'min_value:@offeringCharacteristic.min',
									noMultipleZero: true,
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
									value: 'defaultValue',
									text: 'Default Value',
									type: 'custom',
									vee: 'valueDefaultValidation:@offeringCharacteristic.min,@offeringCharacteristic.max',
									noMultipleZero: true,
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
									value: 'defaultOverrides',
									text: 'Override',
									type: 'switch-input',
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
									value: 'offeringCharacteristic.externalName',
									text: 'External Name',
									type: 'text',
									alwaysDisabled: true,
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
			],
		},
		formChangeRequestSloAPNCharacteristics: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'defaultListValuesAPN',
									text: 'Default value',
									type: 'text-combo',
									tooltipMessageCode: 'formPartnerInfo.apn',
									editableIfActive: true,
									vee: 'apnFormatValidator',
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
									value: 'defaultOverrides',
									text: 'Override',
									type: 'switch-input',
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
									value: 'offeringCharacteristic.externalName',
									text: 'External Name',
									type: 'text',
									alwaysDisabled: true,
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
			],
		},
		formChangeRequestSloListCharacteristics: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'offeringCharacteristic.characteristicValues',
									text: 'Available Value',
									type: 'custom',
									editableIfActive: true,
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
									value: 'defaultListValue',
									text: 'Default Value',
									type: 'custom',
									editableIfActive: true,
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
									value: 'defaultOverrides',
									text: 'Override',
									type: 'switch-input',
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
									value: 'offeringCharacteristic.externalName',
									text: 'External Name',
									type: 'text',
									alwaysDisabled: true,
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
			],
		},
		formChangeRequestSuspendFeeAndRoamingRates: {
			formRows: [
				{
					title: 'Suspend Fee',
					name: 'suspendFee',
					alwaysExpanded: true,
					collapse: false,
					formRowCols: [
						{
							formFields: [
								{
									value: 'mrc',
									text: 'MRC',
									type: 'money-input',
									vee: 'min_value:0|max_value:9999|decimal:6',
									editableIfActive: true,
								},
								{
									value: 'codeTaxCategory',
									text: 'Tax Category/Code',
									type: 'reference',
									referenceRepositoryName: 'repoChangeRequestCodeTaxCategory',
									returnObject: true,
									filterOnlyByName: true,
									defaultValue: {
										id: '10039',
										name: '8|9  -  NO TAX|NO TAX',
									},
									valueKey: 'codeTaxCategory.name',
									alwaysDisabled: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'category',
									text: 'Price Plan Category',
									type: 'reference',
									referenceRepositoryName: 'repoChangeRequestCategory',
									returnObject: true,
									filterOnlyByName: true,
									defaultValue: {
										id: 'Dormancy Charge',
										name: 'Dormancy Charge',
									},
									valueKey: 'category.name',
									alwaysDisabled: true,
								},
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									vee: 'required|dateNotInPastValidation',
									editableIfActive: true,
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
		formChangeRequestDormancyFee: {
			formRows: [
				{
					name: 'dormancyFee',
					alwaysExpanded: true,
					collapse: false,
					formRowCols: [
						{
							formFields: [
								{
									value: 'pricing',
									text: 'Pricing Type',
									type: 'reference',
									vee: 'required',
									referenceRepositoryName: 'repoDormancyPricingType',
									returnObject: true,
									filterOnlyByName: true,
									editableIfActive: true,
									valueKey: 'pricing.name',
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
									value: 'mrc',
									text: 'MRC ($)',
									type: 'money-input',
									vee: 'required|min_value:0|decimal:6',
									editableIfActive: true,
									tooltipMessageCode: 'formChangeRequestSLOPP.mrc',
								},
							],
						},
						{
							formFields: [
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									vee: 'required|dateNotInPastValidation',
									editableIfActive: true,
									validateBillPeriod: true,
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
									value: 'category',
									text: 'Price Plan Category',
									type: 'reference',
									vee: 'required',
									referenceRepositoryName: 'repoChangeRequestCategory',
									returnObject: true,
									filterOnlyByName: true,
									tooltipMessageCode: 'formPricesSuspend.category',
									valueKey: 'category.name',
									defaultValue: { id: 'Dormancy Charge', name: 'Dormancy Charge' },
									alwaysDisabled: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'codeTaxCategory',
									text: 'Tax Category/Code',
									type: 'reference',
									referenceRepositoryName: 'repoChangeRequestCodeTaxCategory',
									returnObject: true,
									filterOnlyByName: true,
									alwaysDisabled: true,
									defaultValue: {
										id: '10039',
										name: '8|9  -  NO TAX|NO TAX',
									},
									tooltipMessageCode: 'formPricesDormancyFee.codeTaxCategory',
									valueKey: 'codeTaxCategory.name',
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
									value: 'suspendThresholdDays',
									text: 'Suspend Threshold Days',
									type: 'number-input',
									vee: 'required|integer|min_value:0',
									hideIf: 'pricing.name == "Dormancy Fee By Subscriber Counts"',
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
			],
		},
		formPrintPartner: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'INFO',
									text: 'Info',
									type: 'bool',
									defaultValue: true,
									hideHint: true,
									editableIfActive: true,
								},
								{
									value: 'IMSI',
									text: 'IMSI Ranges',
									type: 'bool',
									defaultValue: true,
									hideHint: true,
									editableIfActive: true,
								},
								{
									value: 'OFFERINGS',
									text: 'Offerings',
									type: 'bool',
									defaultValue: true,
									hideHint: true,
									editableIfActive: true,
								},
								{
									value: 'PRICING',
									text: 'Pricing',
									type: 'bool',
									defaultValue: true,
									hideHint: true,
									editableIfActive: true,
								},
								// {
								// 	value: 'PROMOS',
								// 	text: 'Promotions',
								// 	type: 'bool',
								// 	editableIfActive: true,
								// },
								{
									value: 'REPORTS',
									text: 'Reports',
									type: 'bool',
									defaultValue: true,
									editableIfActive: true,
									hideHint: true,
								},
								{
									value: 'BILLING',
									text: 'Billing, Accounting and Tax',
									type: 'bool',
									defaultValue: true,
									editableIfActive: true,
									hideHint: true,
								},
							],
						},
					],
				},
			],
		},
		formPricePlanConfiguration: {
			formRows: [
				{
					title: 'Pricing Parameters',
					name: 'pricingParameters',
					formRowCols: [],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'name',
									text: 'Price Plan Name',
									type: 'text-input',
									vee: 'required|max:40|alphaNumericDashSpace',
									editableIfActive: true,
									tooltipMessageCode: 'formPricing.pricePlanName',
								},
							],
						},
						{
							formFields: [
								{
									value: 'configureDataOnly',
									text: 'Configure as Data Only?',
									type: 'switch-input',
									editableIfActive: true,
									tooltipMessageCode: 'formPricing.dataOnly',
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
									value: 'pricePlanType',
									text: 'Price Plan Type',
									type: 'list',
									defaultValue: '9164228803013776181',
									listName: 'PricePlanType',
									editableIfActive: true,
								},
								{
									value: 'tloNames',
									text: 'Associated TLO/TLOs',
									type: 'custom',
									vee: 'required',
									editableIfActive: true,
									tooltipMessageCode: 'formPricing.tloNames',
								},
								{
									value: 'pricePlanDefaultedToTLOs',
									text: 'Priceplan Defaulted to TLOs',
									type: 'custom',
									editableIfActive: true,
									tooltipMessageCode: 'formPricing.pricePlanDefaultedToTLOs',
								},
								{
									value: 'invoiceLineItems',
									text: 'Invoice Line Item',
									type: 'custom',
									editableIfActive: true,
									tooltipMessageCode: 'formPricing.invoiceLineItems',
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
									value: 'billingProductFamily',
									text: 'Billing Product Family',
									type: 'custom',
									editableIfActive: true,
									tooltipMessageCode: 'formPricing.billingProductFamily',
								},
								{
									value: 'useBPFGLAccount',
									text: 'Enable BPF GL Account',
									type: 'custom',
								},
								{
									value: 'defaultPlan',
									text: 'Default Price Plan',
									type: 'switch-input',
									editableIfActive: true,
								},
								{
									value: 'penaltyFee',
									text: 'Penalty Fee Price Plan',
									type: 'switch-input',
									editableIfActive: true,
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
			],
		},
		formMRCGLAllocation: {
			formRows: [
				{
					title: 'MRC GL Allocation',
					name: 'mrcGlAllocation',
					alwaysExpanded: true,
					formRowCols: [],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'mrc',
									text: 'MRC',
									type: 'list',
									listName: 'mrcGlAllocation',
									defaultValue: '0.0',
									vee: 'required',
									cols: 2,
								},
							],
						},
						{
							formFields: [
								{
									value: 'voice',
									text: 'Voice',
									type: 'text-input',
									vee: 'required|mandatoryIfTrue:@requireAllocation|oneDecimalPosition|mrcGlSum:@data,@sms',
									editableIfActive: true,
									tooltipMessageCode: 'formPricingMRCGL.voiceSMSData',
									cols: 2,
								},
							],
						},
						{
							formFields: [
								{
									value: 'sms',
									text: 'SMS',
									type: 'text-input',
									vee: 'required|mandatoryIfTrue:@requireAllocation|oneDecimalPosition|mrcGlSum:@voice,@data',
									editableIfActive: true,
									tooltipMessageCode: 'formPricingMRCGL.voiceSMSData',
									cols: 2,
								},
							],
						},
						{
							formFields: [
								{
									value: 'data',
									text: 'Data',
									type: 'text-input',
									vee: 'required|mandatoryIfTrue:@requireAllocation|oneDecimalPosition|mrcGlSum:@voice,@sms',
									editableIfActive: true,
									tooltipMessageCode: 'formPricingMRCGL.voiceSMSData',
									cols: 2,
								},
							],
						},
						{
							formFields: [
								{
									value: 'total',
									text: 'Total',
									type: 'text-input',
									alwaysDisabled: true,
									defaultValue: '0.0',
									cols: 2,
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
									value: 'glAccountException',
									text: 'GL Account Exception',
									type: 'switch-input',
									defaultValue: false,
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
									value: 'mrcGlAccount',
									text: 'MRC GL Account',
									type: 'number-input',
									vee: 'required|digits:8|integer',
									hideIf: '!glAccountException',
								},
							],
						},
						{
							formFields: [
								{
									value: 'mrcGlAccountDescription',
									text: 'MRC GL Account Description',
									type: 'text-input',
									vee: 'required|alphaNumUnderScoreSpaceSpec|max:30',
									hideIf: '!glAccountException',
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
									value: 'mrcOverageGlAccount',
									text: 'MRC Overage GL Account',
									type: 'number-input',
									vee: 'required|digits:8|integer',
									hideIf: '!glAccountException',
								},
							],
						},
						{
							formFields: [
								{
									value: 'mrcOverageGlAccountDescription',
									text: 'MRC Overage GL Account Description',
									type: 'text-input',
									vee: 'required|alphaNumUnderScoreSpaceSpec|max:30',
									hideIf: '!glAccountException',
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
		formPricePlanSuspend: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'suspendFees',
									text: 'Suspend Charge ($)',
									type: 'money-input',
									vee: 'min_value:0|maxIntegerDigits:4|decimal:6',
									editableIfActive: true,
									tooltipMessageCode: 'formPricesSuspend.suspendFees',
								},
								{
									value: 'codeTaxCategory',
									text: 'Tax Category/Code',
									type: 'reference',
									referenceRepositoryName: 'repoChangeRequestCodeTaxCategory',
									returnObject: true,
									filterOnlyByName: true,
									alwaysDisabled: true,
									defaultValue: { id: '10039', name: '8|9  -  NO TAX|NO TAX' },
									tooltipMessageCode: 'formPricesSuspend.codeTaxCategory',
									valueKey: 'codeTaxCategory.name',
								},
							],
						},
						{
							formFields: [
								{
									value: 'category',
									text: 'Price Plan Category',
									type: 'reference',
									referenceRepositoryName: 'repoChangeRequestCategory',
									returnObject: true,
									filterOnlyByName: true,
									alwaysDisabled: true,
									defaultValue: { id: 'Dormancy Charge', name: 'Dormancy Charge' },
									tooltipMessageCode: 'formPricesSuspend.category',
									valueKey: 'category.name',
								},
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									vee: 'required|dateNotInPastValidation',
									editableIfActive: true,
									validateBillPeriod: true,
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
		formPricePlanAccess: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'accessFee',
									text: 'Access Fee',
									type: 'money-input',
									vee: 'min_value:0|maxIntegerDigits:4|decimal:6',
									editableIfActive: true,
								},
								{
									value: 'codeTaxCategory',
									text: 'Tax Category/Code',
									type: 'reference',
									referenceRepositoryName: 'repoChangeRequestCodeTaxCategory',
									returnObject: true,
									filterOnlyByName: true,
									editableIfActive: true,
									hideIf: '!accessFee',
									nullifyIf: '!accessFee',
									defaultValue: {
										id: '23',
										name: '10|4  -  Wireless Network|Service Activation/Deactivation',
									},
									valueKey: 'codeTaxCategory.name',
								},
							],
						},
						{
							formFields: [
								{
									value: 'category',
									text: 'Price Plan Category',
									type: 'reference',
									referenceRepositoryName: 'repoChangeRequestCategory',
									returnObject: true,
									filterOnlyByName: true,
									editableIfActive: true,
									hideIf: '!accessFee',
									nullifyIf: '!accessFee',
									defaultValue: { id: 'Access Fee', name: 'Access Fee' },
									valueKey: 'category.name',
								},
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									vee: 'required|dateNotInPastValidation',
									editableIfActive: true,
									validateBillPeriod: true,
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
		formFeeTypeConfiguration: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'feeType',
									text: '',
									type: 'radio',
									values: [
										{
											value: 'suspend',
											text: 'Suspend Fee',
											id: 'suspend',
										},
										{
											value: 'dormancy',
											text: 'Dormancy Fee',
											id: 'dormancy',
										},
									],
								},
								{
									value: 'feeTypeLevel',
									text: '',
									type: 'radio',
									values: [
										{
											value: 'partner',
											text: 'Partner Level',
											id: 'partner',
										},
										{
											value: 'plan',
											text: 'Plan Level',
											id: 'plan',
										},
									],
								},
							],
						},
					],
				},
			],
		},
		formChangeRequestSuspendDormancyFeeConfiguration: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'mrc',
									text: 'MRC',
									type: 'money-input',
									vee: 'required|min_value:0|max_value:9999|decimal:6',
									editableIfActive: true,
								},
								{
									value: 'category',
									text: 'Price Plan Category',
									type: 'reference',
									referenceRepositoryName: 'repoChangeRequestCategory',
									returnObject: true,
									filterOnlyByName: true,
									defaultValue: {
										id: 'Dormancy Charge',
										name: 'Dormancy Charge',
									},
									valueKey: 'category.name',
									alwaysDisabled: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'pricing',
									text: 'Pricing Type',
									type: 'reference',
									vee: 'required',
									referenceRepositoryName: 'repoDormancyPricingType',
									returnObject: true,
									filterOnlyByName: true,
									editableIfActive: true,
									valueKey: 'pricing.name',
								},
								{
									value: 'codeTaxCategory',
									text: 'Tax Category/Code',
									type: 'reference',
									referenceRepositoryName: 'repoChangeRequestCodeTaxCategory',
									returnObject: true,
									filterOnlyByName: true,
									defaultValue: {
										id: '10039',
										name: '8|9  -  NO TAX|NO TAX',
									},
									valueKey: 'codeTaxCategory.name',
									alwaysDisabled: true,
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
									value: 'suspendThresholdDays',
									text: 'Suspend Threshold Days',
									type: 'number-input',
									vee: 'required|integer|min_value:0',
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
			],
		},
		formChangeRequestSLOPPConfiguration: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'mrc',
									text: 'MRC ($)',
									type: 'money-input',
									vee: 'required|min_value:0|maxIntegerDigits:4|decimal:6',
									editableIfActive: true,
									tooltipMessageCode: 'formChangeRequestSLOPP.mrc',
								},
							],
						},
						{
							formFields: [
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									editableIfActive: true,
									validateBillPeriod: true,
									vee: 'required|dateNotInPastValidation',
								},
							],
						},
					],
				},
			],
		},
		formChangeRequestSLOPP: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'sloName',
									text: 'SLO Name',
									type: 'custom',
									editableIfActive: true,
									vee: 'required',
								},
								{
									value: 'pricePlanName',
									text: 'Price Plan Name',
									type: 'text-input',
									alwaysDisabled: true,
									vee: 'required|max:40',
									serverValidationAction: 'UPSERT_SLO_PRICE_PLAN',
									tooltipMessageCode: 'formChangeRequestSLOPP.pricePlanName',
								},
								{
									value: 'tloPricePlansAssociation',
									text: 'TLO Price Plan Association',
									type: 'custom',
									editableIfActive: true,
									vee: 'required',
								},
								{
									value: 'glAccount',
									text: 'MRC GL Account',
									type: 'text-input',
									alwaysDisabled: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'sloPricingType',
									text: 'SLO Pricing Type',
									type: 'custom',
									editableIfActive: true,
									vee: 'required',
								},
								{
									value: 'pricePlanCategory',
									text: 'Price Plan Category',
									referenceRepositoryName: 'repoPricePlanCategory',
									returnObject: true,
									filterOnlyByName: true,
									editableIfActive: true,
									type: 'reference',
									tooltipMessageCode: 'formChangeRequestSLOPP.pricePlanCategory',
									vee: 'required',
								},
								{
									value: 'taxCategory',
									text: 'Tax Category/Code',
									type: 'reference',
									referenceRepositoryName: 'repoChangeRequestCodeTaxCategory',
									returnObject: true,
									filterOnlyByName: true,
									editableIfActive: true,
									vee: 'required',
									tooltipMessageCode: 'formChangeRequestSLOPP.taxCategory',
								},
								{
									value: 'glAccountDesc',
									text: 'GL Account Description',
									type: 'text-input',
									alwaysDisabled: true,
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
									value: 'invoiceLineItem',
									text: 'Invoice Line Item',
									type: 'custom',
									editableIfActive: true,
								},
								{
									value: 'mrcCharge',
									text: 'MRC Charge',
									type: 'switch-input',
									defaultValue: false,
									editableIfActive: true,
								},
								{
									value: 'displayOnInvoice',
									text: 'Display on Invoice',
									type: 'switch-input',
									defaultValue: false,
									editableIfActive: true,
									alwaysDisabled: true,
								},
								{
									value: 'prorateMRC',
									text: 'Pro-Rate MRC',
									type: 'custom',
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
			],
		},
		formChangeRequestSLOPPModify: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'sloName',
									text: 'SLO Name',
									type: 'text-input',
									alwaysDisabled: true,
								},
								{
									value: 'tariffdesc',
									text: 'Price Plan Name',
									type: 'text-input',
									alwaysDisabled: true,
									tooltipMessageCode: 'formChangeRequestSLOPP.pricePlanName',
								},
								{
									value: 'tloPricePlansAssociation',
									text: 'TLO Price Plan Association',
									type: 'custom',
									editableIfActive: true,
									vee: 'required',
								},
								{
									value: 'glAccount',
									text: 'MRC GL Account',
									type: 'text-input',
									alwaysDisabled: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'sloPricingType.name',
									text: 'SLO Pricing Type',
									type: 'text-input',
									alwaysDisabled: true,
								},
								{
									value: 'pricePlanCategory.name',
									text: 'Price Plan Category',
									type: 'text-input',
									alwaysDisabled: true,
									tooltipMessageCode: 'formChangeRequestSLOPP.pricePlanCategory',
								},
								{
									value: 'taxCategory.name',
									text: 'Tax Category/Code',
									type: 'text-input',
									alwaysDisabled: true,
									tooltipMessageCode: 'formChangeRequestSLOPP.taxCategory',
								},
								{
									value: 'glAccountDesc',
									text: 'GL Account Description',
									type: 'text-input',
									alwaysDisabled: true,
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
									value: 'invoiceLineItem',
									text: 'Invoice Line Item',
									type: 'custom',
									alwaysDisabled: true,
								},
								{
									value: 'mrcCharge',
									text: 'MRC Charge',
									type: 'switch-input',
									defaultValue: false,
									alwaysDisabled: true,
								},
								{
									value: 'displayOnInvoice',
									text: 'Display on Invoice',
									type: 'switch-input',
									defaultValue: false,
									alwaysDisabled: true,
								},
								{
									value: 'prorateMRC',
									text: 'Pro-Rate MRC',
									type: 'custom',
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
			],
		},
		formChangeRequestITAIMSIRange: {
			formRows: [
				{
					title: 'Range',
					name: 'range',
					alwaysExpanded: true,
					collapse: false,
					formRowCols: [
						{
							formFields: [
								{
									value: 'imsiRangeFrom',
									text: 'From',
									type: 'number-input',
									vee: 'required|integer|max:15|between:0,@imsiRangeTo',
									notAllowedDecimal: true,
									noMultipleZero: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'imsiRangeTo',
									text: 'To',
									type: 'number-input',
									vee: 'required|integer|max:15|greaterThanValidation:@imsiRangeFrom',
									notAllowedDecimal: true,
									noMultipleZero: true,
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
									value: 'pricePlan',
									text: 'Price Plan',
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
									value: 'description',
									text: 'Description',
									type: 'text-description',
									vee: 'max:255',
								},
							],
						},
					],
				},
			],
		},
		formChangeRequestCommitmentChargePeriod: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'mpgPeriod',
									text: 'MPG Period',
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
									value: 'chargePeriodFor',
									text: 'Charge Period for',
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
									value: 'duration',
									text: 'Duration (Months)',
									type: 'number',
									vee: 'required|integer|between:1,999',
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
									value: 'mpgValue',
									text: 'MPG Value ($)',
									type: 'text-input',
									vee: 'required|mpgValueValidation',
									tooltipMessageCode: 'view.mpgQualifyingRevenue.mpgValue',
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
									value: 'startDate',
									text: 'Period Start Date',
									type: 'date-input',
									alwaysDisabled: true,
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
									value: 'endDate',
									text: 'Period End Date',
									type: 'date-input',
									alwaysDisabled: true,
								},
							],
						},
					],
				},
			],
		},
		formChangeRequestQualifyingRevenue: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'partner.name',
									text: 'Partner Name',
									align: 'left',
									display: true,
									type: 'text',
									alwaysDisabled: true,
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
									value: 'qr.name',
									text: 'Qualifying Revenue',
									align: 'left',
									type: 'text',
									display: true,
									alwaysDisabled: true,
									tooltipMessageCode: 'view.mpgQualifyingRevenue.qualifyingRevenue',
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
									value: 'brand',
									text: 'Brand',
									align: 'left',
									display: true,
									type: 'text',
									alwaysDisabled: true,
									tooltipMessageCode: 'view.mpgQualifyingRevenue.brand',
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
									value: 'plansNames',
									text: 'Price Plan Name',
									align: 'left',
									type: 'custom',
									multiple: true,
									display: true,
									vee: 'required',
									tooltipMessageCode: 'view.mpgQualifyingRevenue.pricePlanName',
								},
							],
						},
					],
				},
			],
		},
		formChangeRequestQualifyingRevenueIotcc: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'partner.name',
									text: 'Partner Name',
									align: 'left',
									display: true,
									type: 'text',
									alwaysDisabled: true,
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
									value: 'qr.name',
									text: 'Qualifying Revenue',
									align: 'left',
									type: 'text',
									display: true,
									alwaysDisabled: true,
									tooltipMessageCode: 'view.mpgQualifyingRevenue.qualifyingRevenue',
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
									value: 'ciscoRatePlan',
									text: 'Rate Plan Name',
									align: 'left',
									type: 'custom',
									display: true,
									vee: 'required',
									tooltipMessageCode: 'view.mpgQualifyingRevenue.ratePlanName',
								},
							],
						},
					],
				},
			],
		},
		formChangeRequestQualifyingRevenueCreate: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'partner.name',
									text: 'Partner Name',
									align: 'left',
									display: true,
									multiple: true,
									vee: 'required',
									type: 'custom',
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
									value: 'qr.name',
									text: 'Qualifying Revenue',
									align: 'left',
									type: 'custom',
									display: true,
									multiple: true,
									vee: 'required',
									tooltipMessageCode: 'view.mpgQualifyingRevenue.qualifyingRevenue',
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
									value: 'brand',
									text: 'Brand',
									align: 'left',
									display: true,
									multiple: true,
									type: 'custom',
									vee: 'required',
									tooltipMessageCode: 'view.mpgQualifyingRevenue.brand',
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
									value: 'plansNames',
									text: 'Price Plan Name',
									align: 'left',
									type: 'custom',
									multiple: true,
									display: true,
									vee: 'required',
									tooltipMessageCode: 'view.mpgQualifyingRevenue.pricePlanName',
								},
							],
						},
					],
				},
			],
		},
		formChangeRequestQualifyingRevenueIotccCreate: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'partner.name',
									text: 'Partner Name',
									align: 'left',
									display: true,
									multiple: true,
									vee: 'required',
									type: 'custom',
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
									value: 'qr.name',
									text: 'Qualifying Revenue',
									align: 'left',
									type: 'custom',
									display: true,
									multiple: true,
									vee: 'required',
									tooltipMessageCode: 'view.mpgQualifyingRevenue.qualifyingRevenue',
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
									value: 'ciscoRatePlan',
									text: 'Rate Plan Name',
									align: 'left',
									type: 'custom',
									display: true,
									vee: 'required',
									tooltipMessageCode: 'view.mpgQualifyingRevenue.ratePlanName',
								},
							],
						},
					],
				},
			],
		},
		formChangeRequestBulkIrgLoad: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'tlo',
									text: 'TLO List',
									type: 'custom',
									editableIfActive: true,
									vee: 'required',
									valueKey: 'tlo.id',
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
			],
		},
		formChangeRequestSummaryInfo: {
			formRows: [
				{
					title: 'Partner Parameters',
					name: 'partnerParameters',
					formRowCols: [
						{
							formFields: [
								{
									value: 'decommissionPartner',
									text: 'Decommission Partner?',
									type: 'bool',
								},
								{
									value: 'officialCompanyName',
									text: 'Official Company Name',
									type: 'text-input',
								},
								{
									value: 'partnerAlias',
									text: 'Partner Alias',
									type: 'text-input',
								},
								{
									value: 'iotDashBoardReportAllowed',
									text: 'IoT Dashboard/Report Allowed',
									type: 'list',
									listName: 'ReportsAllowedDictionary',
									array: true,
									multiple: true,
									smallChips: true,
								},
								{
									value: 'demoPartner',
									text: 'Demo Partner',
									type: 'bool',
								},
								{
									value: 'waasPartner',
									text: 'WaaS Partner',
									type: 'bool',
								},
								{
									value: 'itaPartner',
									text: 'ITA Partner',
									type: 'bool',
								},
							],
						},
						{
							formFields: [
								{
									value: 'decommissionDate',
									text: 'Decommission Date',
									type: 'date-input',
								},
								{
									value: 'name',
									text: 'Partner Name',
									type: 'text-input',
								},
								{
									value: 'partnerId',
									text: 'Partner ID',
									type: 'text-input',
								},
								{
									value: 'partnerCategory.name',
									text: 'Partner Category',
									type: 'text-input',
								},
							],
						},
						{
							formFields: [
								{
									value: 'preferredLanguage.name',
									text: 'Preferred Language',
									type: 'text-input',
								},
							],
						},
					],
				},
				{
					title: 'Provisioning Parameters',
					name: 'provisioningParameters',
					formRowCols: [
						{
							formFields: [
								{
									value: 'defaultOcsi',
									text: 'Default O-CSI',
									type: 'text-input',
								},
								{
									value: 'defaultTcsi',
									text: 'Default T-CSI',
									type: 'text-input',
								},
								{
									value: 'portOutValidation',
									text: 'Port-out validation',
									type: 'bool',
								},
								{
									value: 'portOutZIPValidation',
									text: 'Port-out ZIP validation',
									type: 'bool',
								},
								{
									value: 'zipRequired',
									text: 'ZIP Required',
									type: 'bool',
								},
								{
									value: 'ngpRequired',
									text: 'NGP Required',
									type: 'bool',
								},
								{
									value: 'connectedCar',
									text: 'Connected Car',
									type: 'bool',
								},
								{
									value: 'allowBlacklistedIMEIs',
									text: 'Allow Blocked IMEIs',
									type: 'bool',
								},
								{
									value: 'imeiBlackListValidation',
									text: 'Blocked IMEIs validation',
									type: 'bool',
								},
								{
									value: 'refillFunctionality',
									text: 'Refill Functionality',
									type: 'bool',
								},
							],
						},
						{
							formFields: [
								{
									value: 'multilineSubscribers',
									text: 'Maximum Number of Subscribers on a Multiline',
									type: 'number-input',
								},
								{
									value: 'operatorId',
									text: 'Operator ID',
									type: 'text-input',
								},
								{
									value: 'eSimBrands',
									text: 'eSIM Brands',
									type: 'text-combo',
								},
							],
						},
						{
							formFields: [
								{
									value: 'apn',
									text: 'APNs',
									type: 'text-combo',
								},
								{
									value: 'serviceGrades',
									text: 'Service Grades',
									type: 'text-combo',
								},
							],
						},
					],
				},
				{
					title: 'Notification URLs',
					name: 'notificationURLs',
					formRowCols: [
						{
							formFields: [
								{
									value: 'notificationFormat',
									text: 'Notification Format',
									type: 'list',
									listName: 'NotificationFormatDictionary',
								},
								{
									value: 'sendUsageNotificationToPartner',
									text: 'Send Usage Notification to Partner',
									type: 'list',
									listName: 'SendUsageNotificationList',
								},
								{
									value: 'partnerNotificationUrls',
									text: 'Partner Notification URLs',
									type: 'text-combo',
								},
								{
									value: 'renewalNotificationUrl',
									text: 'Renewal Notification URL',
									type: 'text-combo',
								},
								{
									value: 'sendDeviceChangeNotificationUrl',
									text: 'Send Device Change Notification URL',
									type: 'text-combo',
								},
								{
									value: 'usageNotificationUrl',
									text: 'Usage Notification URL',
									type: 'text-combo',
								},
								{
									value: 'updateDPFInfoNotificationUrl',
									text: 'Update DPF Info Notification URL',
									type: 'text-combo',
								},
							],
						},
						{
							formFields: [
								{
									value: 'smscAddress',
									text: 'SMSC Address',
									type: 'text-input',
								},
								{
									value: 'provisioningCallbackUrl',
									text: 'Provisioning Callback URL',
									type: 'text-combo',
								},
								{
									value: 'mmscUrl',
									text: 'MMSC URL',
									type: 'text-input',
								},
								{
									value: 'cimNotificationUrl',
									text: 'CIM Notification URL',
									type: 'text-combo',
								},
								{
									value: 'subscriberStatusChangeNotificationUrl',
									text: 'Subscriber Status Change Notification URL',
									type: 'text-combo',
								},
								{
									value: 'receiveSMSNotificationURL',
									text: 'Receive SMS Notification URL',
									type: 'text-combo',
								},
							],
						},
						{
							formFields: [
								{
									value: 'staticIPNotificationUrl',
									text: 'Static IP Notification URL',
									type: 'text-combo',
								},
								{
									value: 'portOutValidationUrl',
									text: 'Port-out validation URL',
									type: 'text-combo',
								},
								{
									value: 'portOutDeactCallbackUrl',
									text: 'Port-out Deactivation Callback URL',
									type: 'text-combo',
								},
								{
									value: 'allowedProvisioningCallbackUrl',
									text: 'Allowed Provisioning Callback URL',
									type: 'text-combo',
								},
							],
						},
					],
				},
				{
					title: 'Brand',
					name: 'brand',
					formRowCols: [
						{
							formFields: [
								{
									value: 'brand',
									text: 'Brand',
									type: 'text-combo',
								},
								{
									value: 'overrideBrand',
									text: 'Brand',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'networkBrand',
									text: 'Network Brand',
									type: 'bool',
								},
								{
									value: 'reportsByBrand',
									text: 'Reports by Brand',
									type: 'bool',
								},
							],
						},
						{
							formFields: [
								{
									value: 'suppressBrandProvisioningBySystem',
									text: 'Suppress Brand Provisioning by System',
									type: 'text-combo',
								},
							],
						},
						{
							formFields: [
								{
									value: 'networkBrandMapping',
									text: 'Network Brand Mapping',
									type: 'text-combo',
								},
							],
						},
					],
				},
				{
					title: 'Billing Parameters',
					name: 'billingParameters',
					formRowCols: [
						{
							formFields: [
								{
									value: 'eventDispatchProfileId',
									text: 'Partner DUF Frequency',
									type: 'list',
									listName: 'PartnerDufFrequency',
								},
								{
									value: 'dufDir',
									text: 'Partner DUF Folder Name',
									type: 'text',
								},
								{
									value: 'mufDir',
									text: 'Partner MUF Folder Name',
									type: 'text',
								},
								{
									value: 'mediationInfo',
									text: 'Filename Prefix for T-Mobile Mediation',
									type: 'text',
								},
							],
						},
						{
							formFields: [
								{
									value: 'billingIndicatorDefault',
									text: 'Default Billing Indicator',
									type: 'list',
									listName: 'BillingIndicatorDictionary',
								},
								{
									value: 'rbmBillingAccountNbr',
									text: 'Billing Account Number',
									type: 'text-input',
								},
							],
						},
					],
				},
				{
					title: 'Allow Partner Operations',
					name: 'allowPartnerOperations',
					formRowCols: [
						{
							formFields: [
								{
									value: 'subscriberOperationAllowed',
									text: 'Subscriber Operations',
									type: 'bool',
									hideIf: 'itaPartner',
								},
								{
									value: 'financialOperationAllowed',
									text: 'Finance Operations',
									type: 'bool',
								},
							],
						},
					],
				},
			],
		},
		formChangeRequestOTCExceptions: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'brand',
									text: 'Brand',
									type: 'custom',
									editableIfActive: true,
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
									value: 'pricePlanExceptions',
									text: 'Price Plan Exceptions',
									type: 'custom',
									editableIfActive: true,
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
									value: 'tloExceptions',
									text: 'TLO Exceptions',
									type: 'custom',
									editableIfActive: true,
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
									value: 'spidExceptions',
									text: 'SPID Exceptions',
									type: 'number-combo',
									multiple: true,
									array: true,
									smallChips: true,
									vee: 'integer|customMaxValidator:4|integer|customMinValidator:4',
								},
							],
						},
					],
				},
			],
		},
		formChangeRequestServiceFeeChargeDate: {
			formRows: [
				{
					title: 'Service Fee Charge Configuration',
					name: 'serviceFeeCharge',
					alwaysExpanded: true,
					collapse: false,
					formRowCols: [
						{
							formFields: [
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									alwaysDisabled: true,
									tooltipMessageCode: 'serviceFeeCharge.validFrom',
								},
							],
						},
						{
							formFields: [
								{
									value: 'endDate',
									text: 'End Date',
									type: 'date-input',
									validateBillPeriod: true,
									validateBillPeriodEndDate: true,
									tooltipMessageCode: 'serviceFeeCharge.endDate',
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
		formChangeRequestPlatformFeeChargeDate: {
			formRows: [
				{
					title: 'Platform Fee Charge Configuration',
					name: 'PlatformFeeCharge',
					alwaysExpanded: true,
					collapse: false,
					formRowCols: [
						{
							formFields: [
								{
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									alwaysDisabled: true,
									tooltipMessageCode: 'headersPlatformFee.validFrom',
								},
							],
						},
						{
							formFields: [
								{
									value: 'endDate',
									text: 'End Date',
									type: 'date-input',
									validateBillPeriod: true,
									validateBillPeriodEndDate: true,
									tooltipMessageCode: 'headersPlatformFee.endDate',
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
		formChangeRequestPlatformFeeCharge: {
			formRows: [
				{
					title: 'Platform Fee Charge Parameters',
					name: 'platformFeeCharge',
					alwaysExpanded: true,
					collapse: false,
					formRowCols: [
						{
							formFields: [
								{
									value: 'feeType',
									text: 'Fee Type',
									type: 'list',
									listName: 'feeTypePlatformList',
									filterType: 'list',
									filterMultiple: false,
									vee: 'required',
									alwaysDisabled: true,
									tooltipMessageCode: 'headersPlatformFee.feeType',
								},
								{
									value: 'invoiceDescription',
									text: 'Invoice Description',
									type: 'text-input',
									alwaysDisabled: true,
									tooltipMessageCode: 'headersPlatformFee.invoiceDescription',
								},
								{
									value: 'taxCategoryCode',
									text: 'Tax Category/Code',
									type: 'reference',
									referenceRepositoryName: 'repoChangeRequestCodeTaxCategory',
									returnObject: true,
									filterOnlyByName: true,
									valueKey: 'taxCategoryCode.name',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'planName',
									text: 'Plan Name',
									type: 'text-input',
									alwaysDisabled: true,
									tooltipMessageCode: 'headersPlatformFee.planName',
								},
								{
									value: 'pricePlanCategory',
									text: 'Price Plan Category',
									type: 'list',
									listName: 'pricePlanCategoryPlatformList',
									filterType: 'list',
									filterMultiple: false,
									vee: 'required',
									defaultValue: 'Platform Charge',
									alwaysDisabled: true,
									tooltipMessageCode: 'headersPlatformFee.pricePlanCategory',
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
									value: 'glAccount',
									text: 'GL Account',
									type: 'text-input',
									alwaysDisabled: true,
									tooltipMessageCode: 'headersPlatformFee.glAccount',
								},
								{
									value: 'prorate',
									text: 'Prorate?',
									type: 'list',
									listName: 'prorateList',
									filterType: 'list',
									filterMultiple: false,
									vee: 'required',
									tooltipMessageCode: 'headersPlatformFee.prorate',
									alwaysDisabled: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'glLineText',
									text: 'GL Line Text',
									type: 'text-input',
									alwaysDisabled: true,
									tooltipMessageCode: 'headersServiceFee.glLineText',
								},
								{
									value: 'price',
									text: 'Price($)',
									type: 'money-input',
									vee: 'between:0,10000000|required|decimal:2',
									tooltipMessageCode: 'headersPlatformFee.price',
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
		formChangeRequestServiceFeeCharge: {
			formRows: [
				{
					title: 'Service Fee Charge Parameters',
					name: 'serviceFeeCharge',
					alwaysExpanded: true,
					collapse: false,
					formRowCols: [
						{
							formFields: [
								{
									value: 'taxCategoryCode',
									text: 'Tax Category/Code',
									type: 'reference',
									referenceRepositoryName: 'repoChangeRequestCodeTaxCategory',
									returnObject: true,
									filterOnlyByName: true,
									valueKey: 'taxCategoryCode.name',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'accountType',
									text: 'Account Type',
									type: 'reference',
									referenceRepositoryName: 'repoPartnerCategory',
									returnObject: true,
									filterOnlyByName: true,
									editableIfActive: true,
									vee: 'required',
									filterExpression: '(value=="7021759771013444981",value=="9140545748713273966")',
									restrictedItemList: ['9173368644813844773'],
									tooltipMessageCode: 'serviceFeeCharge.accountType',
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
									value: 'pricePlanCategory',
									text: 'Price Plan Category',
									type: 'list',
									listName: 'pricePlanCategoryList',
									filterType: 'list',
									filterMultiple: false,
									vee: 'required',
									defaultValue: 'Misc Charge',
									tooltipMessageCode: 'serviceFeeCharge.pricePlanCategory',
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
									value: 'feeType',
									text: 'Fee Type',
									type: 'list',
									listName: 'feeTypeList',
									filterType: 'list',
									filterMultiple: false,
									vee: 'required',
									tooltipMessageCode: 'serviceFeeCharge.feeType',
								},
							],
						},
						{
							formFields: [
								{
									value: 'prorate',
									text: 'Prorate?',
									type: 'list',
									listName: 'prorateList',
									filterType: 'list',
									filterMultiple: false,
									vee: 'required',
									tooltipMessageCode: 'serviceFeeCharge.prorate',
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
									value: 'invoiceDescription',
									text: 'Invoice Description',
									type: 'text-input',
									alwaysDisabled: true,
									tooltipMessageCode: 'serviceFeeCharge.invoiceDescription',
								},
							],
						},
						{
							formFields: [
								{
									value: 'label',
									text: 'Label',
									type: 'text-input',
									vee: 'required|alphaNumericSpace|max:30',
									tooltipMessageCode: 'serviceFeeCharge.label',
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
									value: 'glAccount',
									text: 'GL Account',
									type: 'text-input',
									alwaysDisabled: true,
									tooltipMessageCode: 'headersServiceFee.glAccount',
								},
							],
						},
						{
							formFields: [
								{
									value: 'glLineText',
									text: 'GL Line Text',
									type: 'text-input',
									alwaysDisabled: true,
									tooltipMessageCode: 'headersServiceFee.glLineText',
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
									value: 'currentPrice',
									text: 'Current Price($)',
									type: 'money-input',
									alwaysDisabled: true,
									tooltipMessageCode: 'serviceFeeCharge.currentPrice',
								},
							],
						},
						{
							formFields: [
								{
									value: 'overridePrice',
									text: 'Override Price($)',
									type: 'money-input',
									vee: 'between:1,10000000|decimal:2',
									tooltipMessageCode: 'serviceFeeCharge.overridePrice',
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
		formChangeRequestIntlRoamingPPConfiguration: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'charge',
									text: 'Rates',
									type: 'money-input',
									vee: 'required|min_value:0|maxIntegerDigits:4|decimal:6',
									tooltipMessageCode: 'formChangeRequestIntlRoamingPPConfiguration.charge',
									editableIfActive: true,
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
									value: 'costingRule',
									text: 'Costing Rule',
									type: 'reference',
									referenceRepositoryName: 'repoCostingRule',
									returnObject: true,
									editableIfActive: true,
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formChangeRequestIntlRoamingPPStandardRateConfiguration: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'costingRule',
									text: 'Costing Rule',
									type: 'reference',
									referenceRepositoryName: 'repoCostingRule',
									returnObject: true,
									editableIfActive: true,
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
		formItaImsiSettings: {
			formRows: [
				{
					name: 'itaImsiSettings',
					title: 'ITA Settings Parameters',
					alwaysExpanded: true,
					collapse: false,
					formRowCols: [
						{
							formFields: [
								{
									value: 'itaType',
									text: 'ITA Type',
									type: 'list',
									listName: 'itaType',
									vee: 'required',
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
									value: 'filePrefix',
									text: 'File Name Prefix',
									type: 'text-input',
									vee: 'required|alphaNumUnderScoreSpec|max:40',
									editableIfActive: true,
									hideIf: 'itaType != "IMSI from File"',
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
									value: 'fileFormat',
									text: 'File Format',
									type: 'text-input',
									hideIf: 'itaType != "IMSI from File"',
									defaultValue: 'IMSI, Price Plan, Attribute1, Attribute2',
									alwaysDisabled: true,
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
			],
		},
		formPromotionInfo: {
			formRows: [
				{
					title: 'Promotion Information',
					name: 'Promotion Information',
					formRowCols: [],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'promotionName',
									text: 'Promotion Name',
									type: 'text-input',
									vee: 'required|alphaNumDollarUnderScoreSpec|max:40',
									editableIfActive: true,
									tooltipMessageCode: 'formPromotionInfo.promotionName',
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
									value: 'promotionDescription',
									text: 'Promotion Description',
									type: 'text',
									editableIfActive: true,
									vee: 'required|alphaNumDollarUnderScoreDotSpec|max:255',
									tooltipMessageCode: 'formPromotionInfo.promotionDescription',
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
									value: 'promotionStatus',
									text: 'Promotion Status',
									type: 'custom',
									filterOnlyByName: true,
									returnObject: true,
									editableIfActive: true,
									vee: 'required',
									defaultValue: {
										id: 'Inactive',
										name: 'Inactive',
									},
									tooltipMessageCode: 'formPromotionInfo.promotionStatus',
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
									value: 'priorityNum',
									text: 'Priority Number',
									type: 'reference',
									returnObject: true,
									referenceRepositoryName: 'repoPriorityNum',
									vee: 'required',
									tooltipMessageCode: 'formPromotionInfo.priorityNum',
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
									value: 'campaignPeriod',
									text: 'Campaign Period',
									type: 'switch-input',
									tooltipMessageCode: 'formPromotionInfo.campaignPeriod',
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
									value: 'campaignStartDate',
									text: 'Campaign Start Date',
									type: 'date-input',
									vee: 'required|dateTimeNotInPastValidation',
									editableIfActive: true,
									endDate: true,
									hideIf: '!campaignPeriod',
									tooltipMessageCode: 'formPromotionInfo.campaignStartDate',
								},
							],
						},
						{
							formFields: [
								{
									value: 'campaignEndDate',
									text: 'Campaign End Date',
									type: 'date-input',
									vee: 'required|endDateEqualsOrBiggerValidation:@campaignStartDate',
									editableIfActive: true,
									endDate: true,
									hideIf: '!campaignPeriod',
									tooltipMessageCode: 'formPromotionInfo.campaignEndDate',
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
									value: 'promotionPeriodType',
									text: 'Promotion Period Type',
									type: 'reference',
									returnObject: true,
									referenceRepositoryName: 'repoPeriodType',
									vee: 'required',
									tooltipMessageCode: 'formPromotionInfo.promotionPeriodType',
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
									value: 'promotionDurationUnit',
									text: 'Promotion Duration',
									type: 'reference',
									returnObject: true,
									referenceRepositoryName: 'repoPromoDuraion',
									vee: 'required',
									hideIf: "promotionPeriodType.id!='Duration Based'",
									tooltipMessageCode: 'formPromotionInfo.promotionDurationUnitDurationBased',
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
									value: 'promotionDurationAge',
									type: 'number-input',
									text: 'Days',
									vee: 'required|integer|max:3|between:1,365',
									hideIf: "promotionDurationUnit.id !='Days'",
								},
								{
									value: 'promotionDurationAge',
									type: 'number-input',
									text: 'Months',
									vee: 'required|integer|max:2|between:1,12',
									hideIf: "promotionDurationUnit.id !='Months'",
								},
								{
									value: 'promotionDurationAge',
									type: 'number-input',
									text: 'Years',
									vee: 'required|integer|max:4|between:1,5',
									hideIf: "promotionDurationUnit.id !='Years'",
								},
								{
									value: 'promotionDurationAge',
									type: 'number-input',
									text: 'Billing Periods',
									vee: 'required|integer|max:4|between:1,9999',
									hideIf: "promotionDurationUnit.id !='Bill Periods'",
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
									value: 'promotionStartDate',
									text: 'Promotion Start Date',
									type: 'date-input',
									vee: 'required|dateTimeNotInPastValidation',
									editableIfActive: true,
									hideIf: 'promotionPeriodType.id!="Calendar Based"',
								},
							],
						},
						{
							formFields: [
								{
									value: 'promotionEndDate',
									text: 'Promotion End Date',
									type: 'date-input',
									vee: 'required|endDateEqualsOrBiggerValidation:@promotionStartDate',
									editableIfActive: true,
									hideIf: 'promotionPeriodType.id!="Calendar Based"',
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
		formDiscountStructure: {
			formRows: [
				{
					title: 'Price Alteration Type',
					formRowCols: [
						{
							name: 'Col 1',
							formFields: [
								{
									value: 'tieredPromotionFlag',
									text: '',
									type: 'radio',
									editableIfActive: true,
									referenceGroupSelector: true,
									referenceGroup: 'tieredPromotionFlag',
									values: [
										{
											value: 'N',
											text: 'Standard Discounting',
										},
										{
											value: 'Y',
											text: 'Tiered Discounting',
										},
									],
									defaultValue: 'N',
									tooltipMessageCode: 'formPromotionInfo.tieredPromotionFlag',
								},
								{
									value: 'deductionType',
									text: 'Deduction Type',
									type: 'radio',
									referenceGroupSelector: true,
									referenceGroup: 'deductionType',
									values: [
										{
											value: 'amount',
											text: '$',
										},
										{
											value: 'percentage',
											text: '%',
										},
									],
									hideIf: 'tieredPromotionFlag == "Y"',
									defaultValue: 'percentage',
									tooltipMessageCode: 'formPromotionInfo.deductionType',
								},
								{
									value: 'discountPercentage',
									text: 'Discount Percentage',
									type: 'percent-input',
									vee: 'required|min_value:0|max_value:100|decimal:2',
									editableIfActive: true,
									hideIf: 'deductionType == "amount" || tieredPromotionFlag == "Y"',
								},
								{
									value: 'flatRateAmount',
									text: 'Flat Rate Amount',
									type: 'money-input',
									vee: 'required|maxIntegerDigits:14|decimal:4|min_value:0',
									editableIfActive: true,
									hideIf: 'deductionType == "percentage" || tieredPromotionFlag == "Y"',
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
					title: 'Tier Settings',
					hideIfEmpty: true,
					formRowCols: [
						{
							name: 'Col 1',
							formFields: [
								{
									value: 'attribute',
									text: 'Attribute',
									type: 'reference',
									returnObject: true,
									referenceRepositoryName: 'repoAttribute',
									hideIf: 'tieredPromotionFlag == "N"',
									vee: 'required',
								},
								{
									value: 'promotionUom',
									text: 'Unit Of Measurement',
									type: 'custom',
									hideIf: 'tieredPromotionFlag == "N"',
									vee: 'required',
								},
								{
									value: 'deductionType',
									text: 'Deduction Type',
									type: 'radio',
									referenceGroupSelector: true,
									referenceGroup: 'deductionType',
									values: [
										{
											value: 'amount',
											text: '$',
										},
										{
											value: 'percentage',
											text: '%',
										},
									],
									hideIf: 'tieredPromotionFlag == "N"',
									defaultValue: 'percentage',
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
			],
		},
		formOTCFeeConfiguration: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'otcFee',
									text: 'OTC Fee',
									type: 'custom',
									referenceRepositoryName: 'repoOTCFeeNames',
									returnObject: true,
									filterOnlyByName: true,
									vee: 'required',
									tooltipMessageCode: 'formOTCFeeConfiguration.OTCFee',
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
									value: 'validFrom',
									text: 'Valid From',
									type: 'date-input',
									vee: 'required|dateNotInPastValidation:true',
									editableIfActive: true,
								},
								{
									value: 'otcTierLevel',
									text: 'OTC Tier (Level)',
									type: 'list',
									listName: 'otcTierLevel',
									vee: 'required',
									tooltipMessageCode: 'formOTCFeeConfiguration.OTCTier',
								},
								{
									value: 'chargeOtcFee',
									text: 'Charge OTC Fee as',
									type: 'custom',
									tooltipMessageCode: 'formOTCFeeConfiguration.chargeOTCFeeAs',
								},
								{
									value: 'priority',
									text: 'Priority',
									type: 'reference',
									returnObject: true,
									referenceRepositoryName: 'repoPriorityNumOtc',
									vee: 'required',
									tooltipMessageCode: 'formOTCFeeConfiguration.priority',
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
									value: 'glMapping',
									text: 'GL Mapping',
									type: 'custom',
									vee: 'required',
									alwaysDisabled: true,
								},
								{
									value: 'voiceOrData',
									text: 'Voice Or Data Enabled',
									type: 'list',
									listName: 'voiceOrDataEnabled',
									tooltipMessageCode: 'formOTCFeeConfiguration.voiceOrDataEnabled',
									alwaysDisabled: true,
									defaultValue: 'Voice Enabled',
								},
								{
									value: 'defaultTaxCategory',
									text: 'Default Tax Category/Code',
									type: 'custom',
									vee: 'required',
									alwaysDisabled: true,
								},
								{
									value: 'reapply',
									text: 'Reapply',
									type: 'switch-input',
									defaultValue: false,
									editableIfActive: true,
									tooltipMessageCode: 'formOTCFeeConfiguration.reapply',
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
			],
		},
		formChangeRequestMpgTerms: {
			formRows: [
				{
					title: 'MPG Overview',
					name: 'overview',
					collapse: false,
					formRowCols: [
						{
							formFields: [
								{
									value: 'mpgName',
									text: 'MPG Name',
									type: 'text',
									vee: 'required|max:80|alphaNumericDashSpace',
								},
								{
									value: 'duration',
									text: 'Duration (Months)',
									type: 'number',
									vee: 'required|integer|between:1,999',
									tooltipMessageCode: 'view.mpgTerms.duration',
								},
								{
									value: 'showProgress',
									text: 'Show MPG Progress On Invoice',
									type: 'switch-input',
									defaultValue: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'primaryPartner',
									text: 'Primary Partner',
									type: 'text',
									alwaysDisabled: true,
								},
								{
									value: 'startDate',
									text: 'MPG Term Start Date',
									type: 'date-input',
									alwaysDisabled: true,
								},
								{
									value: 'total',
									text: 'Total MPG ($)',
									type: 'custom',
								},
							],
						},
						{
							formFields: [
								{
									value: 'associatedPartners',
									text: 'Associated Partners',
									type: 'custom',
									multiple: true,
									tooltipMessageCode: 'view.mpgTerms.associatedPartners',
								},
								{
									value: 'endDate',
									text: 'MPG Term End Date',
									type: 'date-input',
									alwaysDisabled: true,
								},
								{
									value: 'carryoverTo',
									text: 'Excess Carryover To',
									type: 'custom',
									vee: 'required',
									tooltipMessageCode: 'formMpg.carryoverTo',
								},
							],
						},
					],
				},
				{
					title: 'Early Termination Fee',
					name: 'earlyTerminationFee',
					formRowCols: [
						{
							formFields: [
								{
									value: 'feeBasedOn',
									text: 'Fee Based On',
									type: 'custom',
									vee: 'required',
									tooltipMessageCode: 'view.mpgTerms.feeBasedOn',
								},
							],
						},
						{
							formFields: [
								{
									value: 'fee',
									text: 'Fee / Charge ($)',
									type: 'money-input',
									vee: 'required|min_value:1|maxIntegerDigits:13|decimal:2',
									nullifyIf: 'feeBasedOn.name != "Flat Fee"',
									hideIf: 'feeBasedOn.name != "Flat Fee"',
									tooltipMessageCode: 'view.mpgTerms.fee',
								},
							],
						},
						{
							formFields: [
								{
									value: 'earlyTerminationDate',
									text: 'Early Termination Date',
									type: 'date-input',
									earlyTerminationValidation: true,
									tooltipMessageCode: 'formMpg.earlyTerminationDate',
								},
							],
						},
					],
				},
				{
					title: 'Shortfall',
					name: 'shortfall',
					formRowCols: [
						{
							formFields: [
								{
									value: 'chargedToInvoice',
									text: 'Charged To Invoice',
									type: 'custom',
									vee: 'required',
									tooltipMessageCode: 'view.mpgTerms.shortfallChargedToInvoice',
								},
							],
						},
						{
							formFields: [
								{
									value: 'chargedShortfallTo',
									text: 'Charge Shortfall To',
									type: 'custom',
									vee: 'required',
									tooltipMessageCode: 'view.mpgTerms.chargeShortfallTo',
								},
							],
						},
						{
							formFields: [
								{
									value: 'shortfallChargeSchedule',
									text: 'Shortfall Charge Schedule',
									type: 'custom',
									vee: 'required',
									tooltipMessageCode: 'formMpg.shortfallChargeSchedule',
								},
							],
						},
					],
				},
				{
					title: 'History',
					name: 'history',
					formRowCols: [
						{
							formFields: [
								{
									value: 'historicalAttainedAmount',
									text: 'Historical Attained Amount ($)',
									type: 'money-input',
									vee: 'min_value:1|maxIntegerDigits:15|decimal:2',
									tooltipMessageCode: 'view.mpgTerms.historicalAttainedAmount',
								},
							],
						},
						{
							formFields: [
								{
									value: 'appliedDate',
									text: 'Applied Date',
									type: 'date-input',
									alwaysDisabled: true,
									tooltipMessageCode: 'view.mpgTerms.appliedDate',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					title: 'Disclaimer to be posted on invoice',
					name: 'disclaimer',
					tooltipMessageCode: 'view.DISCLAIMER',
					formRowCols: [
						{
							formFields: [
								{
									value: 'disclaimer',
									type: 'custom',
									hideText: true,
								},
							],
						},
					],
				},
			],
		},
		formChangeRequestBrpsTerms: {
			formRows: [
				{
					title: 'BRPS Overview',
					name: 'overview',
					collapse: false,
					formRowCols: [
						{
							formFields: [
								{
									value: 'brpsName',
									text: 'BRPS	Name',
									type: 'text',
									vee: 'required|max:80|alphaNumericDashSpace',
								},
								{
									value: 'brpsDuration',
									text: 'BRPS Duration (Months)',
									vee: 'required|integer|between:1,999',
									type: 'number',
									tooltipMessageCode: 'formBrps.brpsDurationForm',
								},
								{
									value: 'total',
									text: 'Target BRPS ($)',
									type: 'number',
									vee: 'required|min_value:0|maxIntegerDigits:13|decimal:2',
									tooltipMessageCode: 'formBrps.brpsTargetSubValue',
								},
							],
						},
						{
							formFields: [
								{
									value: 'primaryPartner.name',
									text: 'Partner Name',
									type: 'text',
									vee: 'required',
									alwaysDisabled: true,
								},
								{
									value: 'brpsTermStartDate',
									text: 'BRPS Term Start Date',
									type: 'date-input',
									alwaysDisabled: true,
								},
								{
									value: 'showProgress',
									text: 'Show BRPS Progress On Invoice',
									type: 'switch-input',
									defaultValue: true,
									tooltipMessageCode: 'formBrps.brpsShowProgres',
								},
							],
						},
						{
							formFields: [
								{
									value: 'brpsTargetSetId',
									text: 'BRPS Target Set ID',
									type: 'text',
									alwaysDisabled: true,
									tooltipMessageCode: 'formBrps.brpsTargetSetIdHeader',
								},
								{
									value: 'brpsTermEndDate',
									text: 'BRPS Term End Date',
									type: 'date-input',
									alwaysDisabled: true,
								},
							],
						},
					],
				},
				{
					title: 'Shortfall',
					name: 'shortfall',
					formRowCols: [
						{
							formFields: [
								{
									value: 'chargedToInvoice',
									text: 'Charged To Invoice',
									type: 'custom',
									vee: 'required',
									tooltipMessageCode: 'formBrps.chargedToInvoice',
								},
								{
									value: 'shortfallDuration',
									text: 'Duration (Months)',
									type: 'number',
									vee: 'required',
									alwaysDisabled: true,
									defaultValue: '1',
									tooltipMessageCode: 'formBrps.shortfallDuration',
								},
							],
						},
						{
							formFields: [
								{
									value: 'chargedShortfallTo',
									text: 'Charge Shortfall To',
									type: 'custom',
									vee: 'required',
									tooltipMessageCode: 'formBrps.chargedShortfallTo',
								},
							],
						},
						{
							formFields: [
								{
									value: 'shortfallChargeSchedule',
									text: 'Shortfall Charge Schedule',
									type: 'custom',
									vee: 'required',
									alwaysDisabled: true,
									tooltipMessageCode: 'formBrps.shortfallChargeSchedule',
								},
							],
						},
					],
				},
			],
		},
		formChangeRequestBrpsRevenue: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'partner.name',
									text: 'Partner Name',
									align: 'left',
									display: true,
									type: 'text',
									alwaysDisabled: true,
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
									value: 'qr.name',
									text: 'Revenue',
									align: 'left',
									type: 'text',
									display: true,
									alwaysDisabled: true,
									tooltipMessageCode: 'view.mpgQualifyingRevenue.qualifyingRevenue',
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
									value: 'brand',
									text: 'Brand',
									align: 'left',
									display: true,
									type: 'text',
									alwaysDisabled: true,
									tooltipMessageCode: 'view.mpgQualifyingRevenue.brand',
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
									value: 'plansNames',
									text: 'Price Plan Name',
									align: 'left',
									type: 'custom',
									multiple: true,
									display: true,
									vee: 'required',
									tooltipMessageCode: 'view.mpgQualifyingRevenue.pricePlanName',
								},
							],
						},
					],
				},
			],
		},
		formChangeRequestBrpsRevenueCreate: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'partner.name',
									text: 'Partner Name',
									align: 'left',
									display: true,
									type: 'text',
									alwaysDisabled: true,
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
									value: 'qr.name',
									text: 'Qualifying Revenue',
									align: 'left',
									type: 'custom',
									display: true,
									multiple: true,
									vee: 'required',
									tooltipMessageCode: 'view.mpgQualifyingRevenue.qualifyingRevenue',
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
									value: 'brand',
									text: 'Brand',
									align: 'left',
									display: true,
									multiple: true,
									type: 'custom',
									tooltipMessageCode: 'view.mpgQualifyingRevenue.brand',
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
									value: 'plansNames',
									text: 'Price Plan Name',
									align: 'left',
									type: 'custom',
									multiple: true,
									display: true,
									vee: 'required',
									tooltipMessageCode: 'view.mpgQualifyingRevenue.pricePlanName',
								},
							],
						},
					],
				},
			],
		},
		formRejectApproval: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'rejectReason',
									text: 'Reject Reason',
									type: 'text-description',
									vee: 'required|max:255',
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersChangeRequestList: {
			enableServerPagination: true,
			hideColumn: true,
			headers: [
				{
					value: 'exportSelect',
					text: '',
					align: 'left',
					type: 'custom',
					customType: 'bool',
					display: true,
					width: '34px',
				},
				{
					value: 'id',
					text: 'CR ID',
					align: 'left',
					type: 'custom',
					display: true,
					width: '194px',
				},
				{
					value: 'name',
					text: 'CR Name',
					align: 'left',
					type: 'custom',
					customType: 'text',
					display: true,
					width: '10%',
				},
				{
					value: 'changeRequestId',
					text: 'T-Mobile Reference',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'newPartnerName',
					text: 'Partner',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'createdBy',
					text: 'Created By',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'createdDate',
					text: 'Created',
					align: 'left',
					display: true,
					type: 'date',
					width: '83px',
				},
				{
					value: 'lastModifiedDate',
					text: 'Modified',
					align: 'left',
					display: true,
					type: 'date',
					width: '83px',
				},
				{
					value: 'plannedLaunchDate',
					text: 'Due Date',
					align: 'left',
					display: true,
					type: 'date',
					width: '83px',
				},
				{
					value: 'status',
					text: 'Status',
					type: 'color-status',
					align: 'left',
					display: true,
					filterType: 'list',
					listName: 'ChangeRequestStatusDictionary',
					width: '200px',
				},
				{
					value: 'wizardType',
					text: 'CR Type',
					type: 'color-status',
					align: 'left',
					display: true,
					filterType: 'list',
					listName: 'ChangeRequestTypeDictionary',
					width: '90px',
				},
				{
					value: 'submittedBy',
					text: 'Submitted By',
					align: 'left',
					display: false,
					type: 'text',
				},
				{
					value: 'submittedDate',
					text: 'Submitted',
					align: 'left',
					display: false,
					type: 'date',
				},
				{
					value: 'approvedBy',
					text: 'Approved By',
					align: 'left',
					display: false,
					type: 'text',
				},
				{
					value: 'approvedDate',
					text: 'Approved',
					align: 'left',
					display: false,
					type: 'date',
				},
				{
					value: 'rejectedBy',
					text: 'Rejected By',
					align: 'left',
					display: false,
					type: 'text',
				},
				{
					value: 'rejectedDate',
					text: 'Rejected',
					align: 'left',
					display: false,
					type: 'date',
				},
				{
					value: 'notes',
					text: 'Notes',
					align: 'left',
					display: false,
					type: 'tags',
					customType: 'text-combo',
					hideHash: true,
				},
				{
					value: 'uatExtracted',
					text: 'UAT Extracted',
					align: 'left',
					display: false,
					type: 'text',
					hideIf: true,
				},
				{
					value: 'validationTestResult',
					text: 'Validation Test Result',
					align: 'left',
					display: false,
					type: 'text',
					hideIf: true,
				},
				{
					value: 'jobId',
					text: 'TOMS Job ID',
					align: 'left',
					display: false,
					type: 'text',
					hideIf: true,
				},
				{
					value: 'userName',
					text: 'TOMS User Name',
					align: 'left',
					display: false,
					type: 'text',
					hideIf: true,
				},
				{
					value: 'jobDtm',
					text: 'TOMS Job DTM',
					align: 'left',
					display: false,
					type: 'datetime',
					hideIf: true,
				},
				{
					value: 'overrideBy',
					text: 'Override By',
					align: 'left',
					display: false,
					type: 'text',
					hideIf: true,
				},
				{
					value: 'overrideWhen',
					text: 'Overridden',
					align: 'left',
					display: false,
					type: 'date',
					hideIf: true,
				},
				{
					value: 'crCategory',
					text: 'CR Category',
					align: 'left',
					display: false,
					type: 'list',
					listName: 'ChangeRequestCrCategory',
				},
			],
		},
		headersChangeRequestIMSIRange: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'name',
				text: 'IMSI Range',
				align: 'left',
				display: true,
				type: 'text',
				width: '30%',
			},
			{
				value: 'reuseSim',
				text: 'Reuse SIM',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'imsiIdentifier',
				text: 'IMSI Identifier',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: true,
				type: 'text',
				width: '20%',
			},
		],
		headersChangeRequestOfferingList: [
			{
				value: 'id',
				text: 'NC ID',
				align: 'left',
				display: false,
				width: '17%',
			},
			{
				value: 'name',
				text: 'TLO Name',
				align: 'left',
				display: true,
				type: 'custom',
				appendTextKey: 'defaultOffering',
				appendedText: 'Default',
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'defaultOffering',
				text: 'Default Offering',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'availableFrom',
				text: 'Available From',
				align: 'left',
				display: true,
				type: 'datetime',
			},
			{
				value: 'availableTo',
				text: 'Available To',
				align: 'left',
				display: true,
				type: 'datetime',
			},
			{
				value: 'status',
				text: 'Status',
				align: 'left',
				display: true,
				type: 'color-status',
				filterType: 'list',
				listName: 'OfferingStatusDictionary',
			},
		],
		headersChangeRequestSloOfferingList: [
			{
				value: 'id',
				text: 'NC ID',
				align: 'left',
				display: false,
			},
			{
				value: 'name',
				text: 'SLO Name',
				align: 'left',
				display: true,
				type: 'custom',
			},
			{
				value: 'availableFrom',
				text: 'Available From',
				align: 'left',
				display: true,
				type: 'datetime',
			},
			{
				value: 'availableTo',
				text: 'Available To',
				align: 'left',
				display: true,
				type: 'datetime',
			},
			{
				value: 'status',
				text: 'Status',
				align: 'left',
				display: true,
				type: 'color-status',
				filterType: 'list',
				listName: 'OfferingStatusDictionary',
			},
		],
		headersChangeRequestSLOConfigurationList: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'slo',
				text: 'SLO',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'offeringId',
				text: 'Offering ID',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'mandatory',
				text: 'Mandatory',
				align: 'left',
				display: true,
				type: 'custom',
			},
			{
				value: 'defaultBehavior',
				text: 'Selected',
				align: 'left',
				display: true,
				type: 'custom',
			},
		],
		headersChangeRequestBusinessRules: [
			{
				value: 'slo',
				text: 'SLO',
				align: 'left',
				display: true,
				type: 'tags',
				hideHash: true,
				multiple: true,
				width: 260,
				tooltipMessageCode: 'formBusinessRules.slo',
			},
			{
				value: 'targetSlo',
				text: 'Target SLO',
				align: 'left',
				display: true,
				type: 'tags',
				hideHash: true,
				multiple: true,
				width: 260,
				tooltipMessageCode: 'formBusinessRules.targetSlo',
			},
			{
				value: 'defaultSlo',
				text: 'Default SLO For Auto Operation',
				align: 'left',
				display: true,
				type: 'tags',
				multiple: true,
				hideHash: true,
				width: 220,
				tooltipMessageCode: 'formBusinessRules.defaultSlo',
			},
			{
				value: 'ruleType',
				text: 'Rule Type',
				align: 'left',
				display: true,
				type: 'text',
				tooltipMessageCode: 'formBusinessRules.ruleType',
			},
			{
				value: 'ruleDescription',
				text: 'Business Rule Description',
				align: 'left',
				display: true,
				type: 'text',
				width: 250,
				tooltipMessageCode: 'formBusinessRules.ruleDescription',
			},
			{
				value: 'errorType',
				text: 'Error Type',
				align: 'left',
				display: true,
				type: 'text',
				tooltipMessageCode: 'formBusinessRules.errorType',
			},
			{
				value: 'errorCode',
				text: 'Error Code',
				align: 'left',
				display: true,
				type: 'text',
				tooltipMessageCode: 'formBusinessRules.errorCode',
			},
		],
		headersChangeRequestSLOCharacteristicsList: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'name',
				text: 'Characteristics Name',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'offeringCharacteristic.typeOfValue',
				text: 'Data Type',
				align: 'left',
				display: true,
				type: 'list',
				listName: 'CharacteristicTypeDictionary',
			},
			{
				value: 'offeringCharacteristic.min',
				text: 'Min',
				align: 'left',
				display: true,
				type: 'number',
			},
			{
				value: 'offeringCharacteristic.max',
				text: 'Max',
				align: 'left',
				display: true,
				type: 'number',
			},
			{
				value: 'offeringCharacteristic.characteristicValues',
				text: 'Available values',
				align: 'left',
				display: true,
				type: 'custom',
			},
			{
				value: 'defaultVal',
				text: 'Default value',
				align: 'left',
				display: true,
				type: 'custom',
			},
			{
				value: 'defaultOverrides',
				text: 'Override',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'offeringCharacteristic.externalName',
				text: 'External Name',
				align: 'left',
				display: true,
				type: 'text',
			},
		],
		headersChangeRequestBrps: [
			{
				value: 'brpsName',
				text: 'BRPS Name',
				align: 'left',
				display: true,
				type: 'text',
				width: 160,
				tooltipMessageCode: 'formBrps.brpsName',
			},
			{
				value: 'primaryPartner.name',
				text: 'Partner Name',
				align: 'left',
				display: true,
				type: 'number',
				width: 120,
			},
			{
				value: 'brpsTargetSetId',
				text: 'BRPS Target Set ID',
				type: 'text',
				align: 'left',
				display: true,
				width: 120,
				tooltipMessageCode: 'formBrps.brpsTargetSetIdHeader',
			},
			{
				value: 'partnerCategory.name',
				text: 'Partner Category',
				filterType: 'list',
				listName: 'partnerCategory',
				align: 'left',
				display: false,
				type: 'text',
				width: 120,
				tooltipMessageCode: 'formBrps.partnerCategory',
			},
			{
				value: 'shortfallChargeSchedule.name',
				text: 'Shortfall Charge Schedule',
				type: 'text-input',
				noTextTruncate: true,
				display: true,
				width: 120,
				tooltipMessageCode: 'formBrps.shortFallChargeScheduleStartScreen',
			},
			{
				value: 'shortfallDuration',
				text: 'Duration (Months)',
				align: 'left',
				display: true,
				type: 'text',
				width: 70,
				tooltipMessageCode: 'formBrps.duration',
			},
			{
				value: 'brpsTermStartDate',
				text: 'BRPS Term Start Date',
				align: 'left',
				type: 'date',
				display: true,
				width: 80,
			},
			{
				value: 'brpsTermEndDate',
				text: 'BRPS Term End Date',
				align: 'left',
				type: 'date',
				display: true,
				width: 80,
			},
			{
				value: 'total',
				text: 'Target BRPS ($)',
				align: 'left',
				type: 'money',
				display: true,
				width: 100,
				tooltipMessageCode: 'formBrps.brpsTargetSubValue',
			},
			{
				value: 'brpsStatus',
				text: 'BRPS Status',
				align: 'left',
				type: 'color-status',
				display: true,
				listName: 'mpgStatusList',
				filterType: 'list',
				filterMultiple: false,
				width: 150,
			},
			{
				value: 'brpsBillCycleCloseDate',
				text: 'Bill Cycle Day',
				align: 'left',
				display: false,
				type: 'list',
				listName: 'RequestedBillPeriodCloseDate',
				width: 70,
			},
		],
		headersChangeRequestMpg: [
			{
				value: 'id',
				text: 'MPG ID',
				align: 'left',
				display: false,
			},
			{
				value: 'mpgName',
				text: 'MPG Name',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'primaryPartner.name',
				text: 'Primary Partner',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'duration',
				text: 'Duration (Months)',
				align: 'left',
				display: true,
				type: 'number',
			},
			{
				value: 'total',
				text: 'Total MPG ($)',
				align: 'left',
				display: true,
				type: 'money',
			},
			{
				value: 'mpgStatus',
				text: 'MPG Status',
				align: 'left',
				type: 'color-status',
				display: true,
				listName: 'mpgStatusList',
			},
			{
				value: 'associatedPartners',
				text: 'Associated Partner',
				align: 'left',
				display: false,
				type: 'object',
				multiple: true,
			},
			{
				value: 'mpgStartDate',
				text: 'MPG Term Start Date',
				align: 'left',
				display: false,
				type: 'datetime',
			},
			{
				value: 'mpgEndDate',
				text: 'MPG Term End Date',
				align: 'left',
				display: false,
				type: 'datetime',
			},
		],
		headersChangeRequestPricePlan: [
			{
				value: 'id',
				text: 'Tariff ID',
				align: 'left',
				display: false,
			},
			{
				value: 'name',
				text: 'Price Plan Name',
				align: 'left',
				display: true,
				type: 'custom',
			},
			{
				value: 'mrc',
				text: 'MRC',
				align: 'left',
				display: true,
				type: 'custom',
			},
			{
				value: 'suspendCharge',
				text: 'Suspend Fee',
				align: 'left',
				display: true,
				type: 'custom',
			},
		],
		headersChangeRequestPricePlanDataOnly: [
			{
				value: 'id',
				text: 'Tariff ID',
				align: 'left',
				display: false,
			},
			{
				value: 'name',
				text: 'Price Plan Name',
				align: 'left',
				display: true,
				type: 'custom',
			},
			{
				value: 'mrc',
				text: 'MRC',
				align: 'left',
				display: true,
				type: 'custom',
			},
			{
				value: 'suspendCharge',
				text: 'Suspend Fee',
				align: 'left',
				display: true,
				type: 'custom',
			},
			{
				value: 'configureDataOnly',
				text: 'Configure as Data Only?',
				type: 'bool',
				display: true,
				tooltipMessageCode: 'formPricing.dataOnly',
			},
		],
		headersChangeRequestServiceFeeCharge: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'validFrom',
				text: 'Valid From',
				align: 'left',
				type: 'datetime',
				display: false,
				tooltipMessageCode: 'headersServiceFee.validFrom',
			},
			{
				value: 'endDate',
				text: 'End Date',
				align: 'left',
				type: 'datetime',
				display: false,
				tooltipMessageCode: 'headersServiceFee.endDate',
			},
			{
				value: 'taxCategoryCode.name',
				text: 'Tax Category/Code',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'accountType.name',
				text: 'Account Type',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersServiceFee.accountType',
			},
			{
				value: 'invoiceDescription',
				text: 'Invoice Description',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersServiceFee.invoiceDescription',
			},
			{
				value: 'label',
				text: 'Label',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersServiceFee.label',
			},
			{
				value: 'pricePlanCategory',
				text: 'Price Plan Category',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersServiceFee.pricePlanCategory',
			},
			{
				value: 'feeType',
				text: 'Fee Type',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersServiceFee.feeType',
			},
			{
				value: 'glAccount',
				text: 'Gl Account',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersServiceFee.glAccount',
			},
			{
				value: 'glLineText',
				text: 'Gl Line Text',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersServiceFee.glLineText',
			},
			{
				value: 'prorate',
				text: 'Prorate ?',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersServiceFee.prorate',
			},
			{
				value: 'currentPrice',
				text: 'Current Price ($)',
				align: 'left',
				type: 'money',
				display: true,
				renderNullValue: true,
				tooltipMessageCode: 'headersServiceFee.currentPrice',
			},
			{
				value: 'overridePrice',
				text: 'Override Price ($)',
				align: 'left',
				type: 'money',
				display: true,
				tooltipMessageCode: 'headersServiceFee.overridePrice',
			},
		],
		headersChangeRequestPlatformFeeCharge: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'validFrom',
				text: 'Valid From',
				align: 'left',
				type: 'datetime',
				display: false,
				tooltipMessageCode: 'headersPlatformFee.validFrom',
			},
			{
				value: 'endDate',
				text: 'End Date',
				align: 'left',
				type: 'datetime',
				display: false,
				tooltipMessageCode: 'headersPlatformFee.endDate',
			},
			{
				value: 'feeType',
				text: 'Fee Type',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersPlatformFee.feeType',
			},
			{
				value: 'planName',
				text: 'Plan Name',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersPlatformFee.planName',
			},
			{
				value: 'invoiceDescription',
				text: 'Invoice Description',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersPlatformFee.invoiceDescription',
			},
			{
				value: 'pricePlanCategory',
				text: 'Price Plan Category',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersPlatformFee.pricePlanCategory',
			},
			{
				value: 'taxCategoryCode.name',
				text: 'Tax Category/Code',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'glAccount',
				text: 'Gl Account',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersPlatformFee.glAccount',
			},
			{
				value: 'glLineText',
				text: 'Gl Line Text',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersPlatformFee.glLineText',
			},
			{
				value: 'prorate',
				text: 'Prorate ?',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersPlatformFee.prorate',
			},
			{
				value: 'price',
				text: 'Price ($)',
				align: 'left',
				type: 'money',
				display: true,
				renderNullValue: true,
				tooltipMessageCode: 'headersPlatformFee.price',
			},
		],
		headersChangeRequestServiceFeeChargeView: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'startDtm',
				text: 'Valid From',
				align: 'left',
				type: 'datetime',
				display: false,
				tooltipMessageCode: 'headersServiceFee.validFrom',
			},
			{
				value: 'endDtm',
				text: 'End Date',
				align: 'left',
				type: 'datetime',
				display: false,
				tooltipMessageCode: 'headersServiceFee.endDate',
			},
			{
				value: 'taxCatCode',
				text: 'Tax Category/Code',
				align: 'left',
				type: 'text',
				display: true,
				width: 250,
			},
			{
				value: 'accountType',
				text: 'Account Type',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersServiceFee.accountType',
			},
			{
				value: 'invoiceDesc',
				text: 'Invoice Description',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersServiceFee.invoiceDescription',
				width: 250,
			},
			{
				value: 'label',
				text: 'Label',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersServiceFee.label',
			},
			{
				value: 'pricePlanCategory',
				text: 'Price Plan Category',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersServiceFee.pricePlanCategory',
			},
			{
				value: 'feeType',
				text: 'Fee Type',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersServiceFee.feeType',
			},
			{
				value: 'glAccount',
				text: 'Gl Account',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersServiceFee.glAccount',
			},
			{
				value: 'glLineText',
				text: 'Gl Line Text',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersServiceFee.glLineText',
			},
			{
				value: 'prorate',
				text: 'Prorate ?',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'headersServiceFee.prorate',
			},
			{
				value: 'currentPrice',
				text: 'Current Price ($)',
				align: 'left',
				type: 'money',
				display: true,
				renderNullValue: true,
				tooltipMessageCode: 'headersServiceFee.currentPrice',
			},
			{
				value: 'overridePrice',
				text: 'Override Price ($)',
				align: 'left',
				type: 'money',
				display: true,
				tooltipMessageCode: 'headersServiceFee.overridePrice',
			},
		],
		headersChangeRequestPlatformFeeChargeSummary: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'validFrom',
				text: 'Valid From',
				align: 'left',
				type: 'datetime',
				display: true,
			},
			{
				value: 'endDate',
				text: 'End Date',
				align: 'left',
				type: 'datetime',
				display: true,
			},
			{
				value: 'feeType',
				text: 'Fee Type',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'planName',
				text: 'Plan Name',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'invoiceDescription',
				text: 'Invoice Description',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'pricePlanCategory',
				text: 'Price Plan Category',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'taxCategoryCode.name',
				text: 'Tax Category/Code',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'glAccount',
				text: 'Gl Account',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'glLineText',
				text: 'Gl Line Text',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'prorate',
				text: 'Prorate ?',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'price',
				text: 'Price ($)',
				align: 'left',
				type: 'money',
				display: true,
			},
		],
		headersChangeRequestPlatformFeeViewMode: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'startDtm',
				text: 'Valid From',
				align: 'left',
				type: 'datetime',
				display: true,
				width: 110,
				tooltipMessageCode: 'headersPlatformFee.validFrom',
			},
			{
				value: 'endDtm',
				text: 'End Date',
				align: 'left',
				type: 'datetime',
				display: true,
				width: 110,
				tooltipMessageCode: 'headersPlatformFee.endDate',
			},
			{
				value: 'feeType',
				text: 'Fee Type',
				align: 'left',
				type: 'text',
				display: true,
				width: 110,
				tooltipMessageCode: 'headersPlatformFee.feeType',
			},
			{
				value: 'planName',
				text: 'Plan Name',
				align: 'left',
				type: 'text',
				display: true,
				width: 160,
				tooltipMessageCode: 'headersPlatformFee.planName',
			},
			{
				value: 'invoiceDesc',
				text: 'Invoice Description',
				align: 'left',
				type: 'text',
				display: true,
				width: 210,
				tooltipMessageCode: 'headersPlatformFee.invoiceDescription',
			},
			{
				value: 'pricePlanCategory',
				text: 'Price Plan Category',
				align: 'left',
				type: 'text',
				display: true,
				width: 170,
				tooltipMessageCode: 'headersPlatformFee.pricePlanCategory',
			},
			{
				value: 'taxCategoryCode.name',
				text: 'Tax Category/Code',
				align: 'left',
				type: 'text',
				display: true,
				width: 200,
			},
			{
				value: 'glAccount',
				text: 'Gl Account',
				align: 'left',
				type: 'text',
				display: true,
				width: 120,
				tooltipMessageCode: 'headersPlatformFee.glAccount',
			},
			{
				value: 'glLineText',
				text: 'Gl Line Text',
				align: 'left',
				type: 'text',
				display: true,
				width: 120,
				tooltipMessageCode: 'headersPlatformFee.glLineText',
			},
			{
				value: 'prorate',
				text: 'Prorate ?',
				align: 'left',
				type: 'text',
				display: true,
				width: 110,
				tooltipMessageCode: 'headersPlatformFee.prorate',
			},
			{
				value: 'currentPrice',
				text: 'Price ($)',
				align: 'left',
				type: 'money',
				display: true,
				width: 100,
				tooltipMessageCode: 'headersPlatformFee.price',
			},
		],
		headersChangeRequestServiceFeeChargeSummary: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'validFrom',
				text: 'Valid From',
				align: 'left',
				type: 'datetime',
				display: true,
			},
			{
				value: 'endDate',
				text: 'End Date',
				align: 'left',
				type: 'datetime',
				display: true,
			},
			{
				value: 'taxCategoryCode.name',
				text: 'Tax Category/Code',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'accountType.name',
				text: 'Account Type',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'invoiceDescription',
				text: 'Invoice Description',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'label',
				text: 'Label',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'pricePlanCategory',
				text: 'Price Plan Category',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'feeType',
				text: 'Fee Type',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'glAccount',
				text: 'Gl Account',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'glLineText',
				text: 'Gl Line Text',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'prorate',
				text: 'Prorate ?',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'currentPrice',
				text: 'Current Price ($)',
				align: 'left',
				type: 'money',
				display: true,
			},
			{
				value: 'overridePrice',
				text: 'Override Price ($)',
				align: 'left',
				type: 'money',
				display: true,
			},
		],
		headersChangeRequestOTCPricePlan: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'otcFee.name',
				text: 'OTC Fee',
				align: 'left',
				display: true,
				type: 'custom',
			},
			{
				value: 'chargeOtcFee.name',
				text: 'Charge OTC Fee As',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'priority.name',
				text: 'Priority',
				align: 'left',
				display: true,
				type: 'number',
			},
			{
				value: 'tiers',
				text: 'Charge',
				align: 'left',
				display: true,
				type: 'custom',
			},
			{
				value: 'reapply',
				text: 'Reapply',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'glMapping',
				text: 'GL Mapping',
				align: 'left',
				display: true,
				type: 'custom',
			},
			{
				value: 'voice',
				text: 'Voice',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'data',
				text: 'Data',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'defaultTaxCategory.name',
				text: 'Default Tax Category/Code',
				align: 'left',
				display: true,
				type: 'text',
			},
		],
		headersChangeRequestSLOPricePlan: [
			{
				value: 'id',
				text: 'Tariff ID',
				align: 'left',
				display: false,
			},
			{
				value: 'tariffdesc',
				text: 'Price Plan Name',
				align: 'left',
				display: true,
				type: 'custom',
			},
			{
				value: 'sloPricingType.name',
				text: 'SLO Type',
				type: 'text',
				align: 'left',
				display: true,
			},
			{
				value: 'displayOnInvoice',
				text: 'Display on Invoice',
				align: 'left',
				type: 'bool',
				display: true,
			},
			{
				value: 'prorateMRC',
				text: 'ProRate MRC',
				align: 'left',
				type: 'bool',
				display: true,
			},
			{
				value: 'pricePlanCategory.name',
				type: 'text',
				text: 'Price Plan Category',
				align: 'left',
				display: true,
			},
			{
				value: 'mrc',
				text: 'MRC ($)',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'taxCategory.name',
				text: 'Tax Category/Code',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'validFrom',
				text: 'Valid From',
				align: 'left',
				type: 'datetime',
				display: true,
			},
		],
		headersBulkInternationalCountryLoad: [
			{
				value: 'id',
				text: 'Price Plan ID',
				align: 'left',
				display: false,
				type: 'text',
				width: 160,
			},
			{
				value: 'pricePlans.name',
				text: 'Price Plan Name',
				align: 'left',
				display: true,
				type: 'text',
				width: 160,
			},
			{
				value: 'tlos',
				text: 'Associated TLO(s)',
				align: 'left',
				display: true,
				type: 'object',
				multiple: true,
				width: 160,
			},
			{
				value: 'brands',
				text: 'Brand(s)',
				align: 'left',
				display: true,
				type: 'object',
				multiple: true,
				width: 160,
			},
		],
		headersBulkIrgLoad: [
			{
				value: 'id',
				text: 'SLO Name',
				align: 'left',
				display: true,
				type: 'text',
				width: 160,
			},
		],
		headersBulkInternationalCountryLoadSummary: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
				type: 'text',
			},
			{
				value: 'pricePlans.name',
				text: 'Price Plan Name',
				align: 'left',
				display: true,
				type: 'object',
				width: 160,
			},
			{
				value: 'eventTypes',
				text: 'Event Types',
				align: 'left',
				display: true,
				type: 'text',
				multiple: true,
				width: 160,
			},
			{
				value: 'tlos',
				text: 'Associated TLO(s)',
				align: 'left',
				display: true,
				type: 'object',
				multiple: true,
				width: 160,
			},
			{
				value: 'brands',
				text: 'Brand(s)',
				align: 'left',
				display: true,
				type: 'object',
				multiple: true,
				width: 160,
			},
			{
				value: 'file',
				text: 'Rate upload file',
				align: 'left',
				display: true,
				type: 'custom',
				width: 160,
				rowspan: true,
			},
		],
		headersBulkInternationalCountryLoadModifySummary: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
				type: 'text',
			},
			{
				value: 'pricePlans.name',
				text: 'Price Plan Name',
				align: 'left',
				display: true,
				type: 'object',
				width: 160,
			},
			{
				value: 'validFrom',
				text: 'Valid From',
				align: 'left',
				type: 'datetime',
				display: true,
				width: '80',
			},
			{
				value: 'deletePending',
				text: 'Delete Pending Changes?',
				align: 'left',
				type: 'bool',
				display: true,
				width: '100',
			},
			{
				value: 'eventTypes',
				text: 'Event Types',
				align: 'left',
				display: true,
				type: 'text',
				multiple: true,
				width: 160,
			},
			{
				value: 'tlos',
				text: 'Associated TLO(s)',
				align: 'left',
				display: true,
				type: 'object',
				multiple: true,
				width: 160,
			},
			{
				value: 'brands',
				text: 'Brand(s)',
				align: 'left',
				display: true,
				type: 'object',
				multiple: true,
				width: 160,
			},
			{
				value: 'file',
				text: 'Rate upload file',
				align: 'left',
				display: true,
				type: 'custom',
				width: 160,
				rowspan: true,
			},
		],
		headersBulkIrgLoadSummary: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
				type: 'text',
			},
			{
				value: 'offeringId',
				text: 'SLO Name',
				align: 'left',
				display: true,
				type: 'text',
				multiple: true,
				width: 160,
			},
			{
				value: 'eventTypes',
				text: 'Event Types',
				align: 'left',
				display: true,
				type: 'text',
				multiple: true,
				width: 160,
			},
			{
				value: 'file',
				text: 'Rate upload file',
				align: 'left',
				display: true,
				type: 'custom',
				width: 160,
				rowspan: true,
			},
		],
		headersBulkIrgLoadModifySummary: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
				type: 'text',
			},
			{
				value: 'offeringId',
				text: 'SLO Name',
				align: 'left',
				display: true,
				type: 'text',
				multiple: true,
				width: 160,
			},
			{
				value: 'validFrom',
				text: 'Valid From',
				align: 'left',
				type: 'datetime',
				display: true,
				width: '80',
			},
			{
				value: 'deletePending',
				text: 'Delete Pending Changes?',
				align: 'left',
				type: 'bool',
				display: true,
				width: '100',
			},
			{
				value: 'eventTypes',
				text: 'Event Types',
				align: 'left',
				display: true,
				type: 'text',
				multiple: true,
				width: 160,
			},
			{
				value: 'file',
				text: 'Rate upload file',
				align: 'left',
				display: true,
				type: 'custom',
				width: 160,
				rowspan: true,
			},
		],
		headersOTCTierPrice: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
				sortable: false,
			},
			{
				value: 'name',
				text: 'Tiers',
				type: 'custom',
				align: 'left',
				inputType: 'text',
				readonly: true,
				display: true,
				sortable: false,
			},
			{
				value: 'from',
				text: 'Start (≤)',
				type: 'custom',
				align: 'left',
				inputType: 'number-input',
				disabled: true,
				display: true,
				sortable: false,
				vee: 'min_value:0',
			},
			{
				value: 'to',
				text: 'End (<)',
				type: 'custom',
				align: 'left',
				inputType: 'number-input',
				display: true,
				sortable: false,
			},
			{
				value: 'amount',
				text: 'Charge',
				type: 'custom',
				align: 'left',
				inputType: 'money-input',
				vee: 'required|min_value:0|max_value:9999|decimal:4',
				display: true,
				sortable: false,
				tooltipMessageCode: 'formPricing.amount',
			},
		],
		headersMrcTierPrice: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
				sortable: false,
			},
			{
				value: 'name',
				text: 'Pricing Tiers',
				type: 'custom',
				align: 'left',
				inputType: 'text',
				readonly: true,
				display: true,
				sortable: false,
			},
			{
				value: 'from',
				text: 'Threshold Start Range(>=)',
				type: 'custom',
				align: 'left',
				inputType: 'number-input',
				disabled: true,
				display: true,
				sortable: false,
				vee: 'min_value:0',
			},
			{
				value: 'to',
				text: 'Threshold End Range(<)',
				type: 'custom',
				align: 'left',
				inputType: 'number-input',
				display: true,
				sortable: false,
			},
			{
				value: 'amount',
				text: 'Amount',
				type: 'custom',
				align: 'left',
				inputType: 'money-input',
				vee: 'required|min_value:0|max_value:9999|decimal:4',
				display: true,
				sortable: false,
				tooltipMessageCode: 'formPricing.amount',
			},
		],
		headersPromoTierPrice: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
				sortable: false,
			},
			{
				value: 'name',
				text: 'Pricing Tiers',
				type: 'custom',
				align: 'left',
				inputType: 'text',
				readonly: true,
				display: true,
				sortable: false,
			},
			{
				value: 'from',
				text: 'Threshold Start Range(>=)',
				type: 'custom',
				align: 'left',
				inputType: 'number-input',
				display: true,
				disabled: true,
				sortable: false,
				vee: 'min_value:0',
			},
			{
				value: 'to',
				text: 'Threshold End Range(<)',
				type: 'custom',
				align: 'left',
				inputType: 'number-input',
				display: true,
				sortable: false,
				vee: 'min_value:0',
			},
			{
				value: 'amount',
				text: 'Discount',
				type: 'custom',
				align: 'left',
				inputType: 'percent-input',
				vee: 'required|min_value:0|max_value:100|decimal:2',
				display: true,
				sortable: false,
			},
		],
		headersStandardPricing: {
			enableServerPagination: false,
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'pricingType',
					text: 'Pricing Type',
					type: 'text',
					align: 'left',
					display: true,
				},
				{
					value: 'customizedPricing',
					text: 'Customized Pricing',
					align: 'left',
					type: 'bool',
					display: false,
				},
				{
					value: 'pricingName',
					text: 'Pricing Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'eventClassCostBand',
					text: 'Event Class | Cost Band',
					align: 'left',
					type: 'tags',
					hideHash: true,
					display: true,
				},
				{
					value: 'validFrom',
					text: 'Valid From',
					align: 'left',
					type: 'datetime',
					display: false,
				},
				{
					value: 'validTo',
					text: 'Valid To',
					align: 'left',
					type: 'datetime',
					display: false,
				},
				{
					value: 'mrcIncdOverage',
					text: 'Included in MRC',
					align: 'left',
					type: 'custom',
					display: true,
				},
				{
					value: 'overageCharge',
					text: '($) Overage Charge',
					align: 'left',
					type: 'custom',
					display: true,
				},
				{
					value: 'charge',
					text: '($) Charge',
					align: 'left',
					type: 'custom',
					display: true,
				},
				{
					value: 'measurement',
					text: 'Measurement',
					align: 'left',
					type: 'list',
					listName: 'UnitOfMeasurement',
					display: false,
				},
				{
					value: 'costRounding',
					text: 'Cost Rounding',
					type: 'list',
					listName: 'CostRounding',
					align: 'left',
					display: false,
				},
				{
					value: 'scalarRounding',
					text: 'ScalarRounding',
					align: 'left',
					type: 'list',
					listName: 'ScalarRounding',
					display: false,
				},
				{
					value: 'scalarRoundingValue',
					text: 'ScalarRoundingValue',
					type: 'text',
					align: 'left',
					display: false,
				},
				{
					value: 'scalarRoundingUnit',
					text: 'ScalarRoundingUnit',
					type: 'text',
					display: false,
				},
			],
		},
		headersStandardPricingPartner: {
			enableServerPagination: false,
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'pricingType',
					text: 'Pricing Type',
					type: 'custom',
					align: 'left',
					display: true,
				},
				{
					value: 'customizedPricing',
					text: 'Customized Pricing',
					align: 'left',
					type: 'bool',
					display: false,
				},
				{
					value: 'pricingName',
					text: 'Pricing Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'eventClassCostBand',
					text: 'Event Class | Cost Band',
					align: 'left',
					type: 'tags',
					hideHash: true,
					display: true,
				},
				{
					value: 'validFrom',
					text: 'Valid From',
					align: 'left',
					type: 'datetime',
					display: false,
				},
				{
					value: 'mrcIncdOverage',
					text: 'Included in MRC',
					align: 'left',
					type: 'custom',
					display: true,
				},
				{
					value: 'overageCharge',
					text: '($) Overage Charge',
					align: 'left',
					type: 'custom',
					display: true,
				},
				{
					value: 'charge',
					text: '($) Charge',
					align: 'left',
					type: 'custom',
					display: true,
				},
				{
					value: 'costRounding',
					text: 'Cost Rounding',
					type: 'list',
					listName: 'CostRounding',
					align: 'left',
					display: false,
				},
				{
					value: 'scalarRounding',
					text: 'ScalarRounding',
					align: 'left',
					type: 'list',
					listName: 'ScalarRounding',
					display: false,
				},
				{
					value: 'scalarRoundingValue',
					text: 'ScalarRoundingValue',
					type: 'text',
					align: 'left',
					display: false,
				},
				{
					value: 'scalarRoundingUnit',
					text: 'ScalarRoundingUnit',
					type: 'text',
					display: false,
				},
			],
		},
		headerChangeRequestCommitmentPeriod: [
			{
				value: 'commitmentPeriodName',
				text: 'MPG Period',
				align: 'left',
				display: true,
				type: 'text',
				tooltipMessageCode: 'view.mpgCommitmentCharge.mpgPeriod',
			},
			{
				value: 'duration',
				text: 'Duration(Months)',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'mpgValue',
				text: 'MPG Value ($)',
				align: 'left',
				type: 'money',
				display: true,
				renderNullValue: true,
				tooltipMessageCode: 'view.mpgQualifyingRevenue.mpgValue',
			},
		],
		headerChangeRequestCommitmentPeriodModify: [
			{
				value: 'commitmentPeriodName',
				text: 'MPG Period',
				align: 'left',
				display: true,
				type: 'text',
				tooltipMessageCode: 'view.mpgCommitmentCharge.mpgPeriod',
			},
			{
				value: 'duration',
				text: 'Duration(Months)',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'startDate',
				text: 'Period Start Date',
				align: 'left',
				display: true,
				type: 'date-input',
			},
			{
				value: 'endDate',
				text: 'Period End Date',
				align: 'left',
				display: true,
				type: 'date-input',
			},
			{
				value: 'mpgValue',
				text: 'MPG Value ($)',
				align: 'left',
				type: 'money',
				display: true,
				tooltipMessageCode: 'view.mpgQualifyingRevenue.mpgValue',
				renderNullValue: true,
			},
		],
		headerChangeRequestChargePeriod: [
			{
				value: 'chargePeriodName',
				text: 'MPG Period',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'duration',
				text: 'Duration(Months)',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'mpgValue',
				text: 'MPG Value ($)',
				align: 'left',
				type: 'money',
				display: true,
				renderNullValue: true,
				tooltipMessageCode: 'view.mpgQualifyingRevenue.mpgValue',
			},
		],
		headerChangeRequestChargePeriodModify: [
			{
				value: 'chargePeriodName',
				text: 'MPG Period',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'duration',
				text: 'Duration(Months)',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'startDate',
				text: 'Period Start Date',
				align: 'left',
				display: true,
				type: 'date-input',
			},
			{
				value: 'endDate',
				text: 'Period End Date',
				align: 'left',
				display: true,
				type: 'date-input',
			},
			{
				value: 'mpgValue',
				text: 'MPG Value ($)',
				align: 'left',
				type: 'money',
				display: true,
				tooltipMessageCode: 'view.mpgQualifyingRevenue.mpgValue',
				renderNullValue: true,
			},
		],
		headerChangeRequestQualifyingRevenue: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'partner.name',
				text: 'Partner Name',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'qr.name',
				text: 'Qualifying Revenue',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'view.mpgQualifyingRevenue.qualifyingRevenue',
			},
			{
				value: 'invoiceType.name',
				text: 'Type',
				filterType: 'list',
				listName: 'invoiceType',
				align: 'left',
				display: true,
				type: 'text',
				valueKey: 'invoiceType.name',
				useNameAsId: true,
				useValueKeyOnQuery: true,
			},
			{
				value: 'brand',
				text: 'Brand',
				align: 'left',
				display: true,
				type: 'text',
				tooltipMessageCode: 'view.mpgQualifyingRevenue.brand',
			},
			{
				value: 'plansNames',
				text: 'Price Plan Name',
				align: 'left',
				type: 'object',
				multiple: true,
				display: true,
				tooltipMessageCode: 'view.mpgQualifyingRevenue.pricePlanName',
			},
			{
				value: 'startDate',
				text: 'Start Date',
				align: 'left',
				type: 'date',
				display: false,
			},
			{
				value: 'endDate',
				text: 'End Date',
				align: 'left',
				type: 'date',
				display: false,
			},
			{
				value: 'associatedPartnerId',
				text: 'Associated Partner ID',
				align: 'left',
				type: 'text',
				display: false,
			},
		],
		headerChangeRequestQualifyingRevenueForIotcc: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'partner.name',
				text: 'Partner Name',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'qr.name',
				text: 'Qualifying Revenue',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'view.mpgQualifyingRevenue.qualifyingRevenue',
			},
			{
				value: 'ciscoRatePlan.name',
				text: 'Rate Plan Name',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'view.mpgQualifyingRevenue.ratePlanName',
			},
			{
				value: 'startDate',
				text: 'Start Date',
				align: 'left',
				type: 'date',
				display: false,
			},
			{
				value: 'endDate',
				text: 'End Date',
				align: 'left',
				type: 'date',
				display: false,
			},
			{
				value: 'associatedPartnerId',
				text: 'Associated Partner ID',
				align: 'left',
				type: 'text',
				display: false,
			},
		],
		headersCustomizedPricing: [
			{
				value: 'eventClass',
				text: 'Event Class',
				type: 'custom',
				inputType: 'custom',
				align: 'left',
				filterOnlyByName: true,
				returnObject: true,
				editableIfActive: true,
				display: true,
				sortable: false,
			},
			{
				value: 'costBand',
				text: 'Cost Band',
				type: 'custom',
				inputType: 'custom',
				align: 'left',
				filterOnlyByName: true,
				returnObject: true,
				editableIfActive: true,
				display: true,
				sortable: false,
			},
		],
		headersChangeRequestInternationalPricePlanIrg: [
			{
				value: 'countryName',
				text: 'International Country Name',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'startDtm',
				text: 'Valid From',
				align: 'left',
				display: true,
				type: 'date',
			},
			{
				value: 'charge',
				text: 'Rate',
				align: 'left',
				display: true,
				type: 'money',
			},
			{
				value: 'uom',
				text: 'Rate UOM',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'costingRule',
				text: 'Costing Rule',
				align: 'left',
				display: true,
				type: 'text',
				valueKey: 'costingRule.name',
			},
		],
		headersChangeRequestInternationalPricePlan: [
			{
				value: 'countryName',
				text: 'International Country Name',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'startDtm',
				text: 'Valid From',
				align: 'left',
				display: true,
				type: 'date',
			},
			{
				value: 'charge',
				text: 'Rate',
				align: 'left',
				display: true,
				type: 'money',
			},
			{
				value: 'chargeUOM',
				text: 'Rate UOM',
				align: 'left',
				display: true,
				type: 'text',
				valueKey: 'chargeUOM.name',
			},
			{
				value: 'costingRule',
				text: 'Costing Rule',
				align: 'left',
				display: true,
				type: 'text',
				valueKey: 'costingRule.name',
			},
		],
		headersChangeRequestOTCExceptions: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'brand',
				text: 'Brand',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'pricePlanExceptions',
				text: 'Price Plan Exceptions',
				align: 'left',
				display: true,
				type: 'object',
				multiple: true,
			},
			{
				value: 'tloExceptions',
				text: 'TLO Exceptions',
				align: 'left',
				display: true,
				multiple: true,
				type: 'object',
			},
			{
				value: 'spidExceptions',
				text: 'SPID Exceptions',
				align: 'left',
				display: true,
				type: 'text',
				multiple: true,
			},
		],
		headersChangeRequestITAIMSIRange: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'name',
				text: 'IMSI Range',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'pricePlan',
				text: 'Price Plan',
				align: 'left',
				display: true,
				type: 'custom',
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: true,
				type: 'text',
			},
		],
		headersChangeRequestPromosAndDiscounts: [
			{
				value: 'id',
				text: 'Promo ID',
				align: 'left',
				display: false,
			},
			{
				value: 'promotionName',
				text: 'Promotion Name',
				align: 'left',
				display: true,
				type: 'custom',
			},
			{
				value: 'promotionDescription',
				text: 'Description',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'priorityNum',
				text: 'Priority',
				align: 'left',
				display: true,
				type: 'text',
				valueKey: 'priorityNum.name',
			},
			{
				value: 'promotionStatus',
				text: 'Status',
				align: 'left',
				display: true,
				type: 'color-status',
				filterType: 'list',
				listName: 'promotionStatus',
				valueKey: 'promotionStatus.name',
			},
		],
		headerChangeRequestBrpsRevenue: [
			{
				value: 'partner.name',
				text: 'Partner Name',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'qr.name',
				text: 'Revenue',
				align: 'left',
				type: 'text',
				display: true,
				tooltipMessageCode: 'formBrps.revenue',
			},
			{
				value: 'invoiceType.name',
				text: 'Type',
				filterType: 'list',
				listName: 'invoiceType',
				align: 'left',
				display: true,
				type: 'text',
				valueKey: 'invoiceType.name',
				useNameAsId: true,
				useValueKeyOnQuery: true,
			},
			{
				value: 'brand',
				text: 'Brand Name',
				align: 'left',
				display: true,
				type: 'text',
				tooltipMessageCode: 'formBrps.brandNameRevenue',
			},
			{
				value: 'plansNames',
				text: 'Price Plan Name',
				align: 'left',
				type: 'object',
				multiple: true,
				display: true,
				tooltipMessageCode: 'formBrps.pricePlanNameRevenue',
			},
			{
				value: 'startDate',
				text: 'Start Date',
				align: 'left',
				type: 'date',
				display: false,
			},
			{
				value: 'endDate',
				text: 'End Date',
				align: 'left',
				type: 'date',
				display: false,
			},
		],
		headersChangeRequestIrgPricing: [
			{
				value: 'irg',
				text: 'Slo Name',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'eventType',
				text: 'Event Type',
				align: 'left',
				display: true,
				type: 'text',
			},
		],
		headersChangeRequestIrgPricingForm: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'countryName',
				text: 'International Country Name',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'startDtm',
				text: 'Valid From',
				align: 'left',
				display: true,
				type: 'date',
			},
			{
				value: 'charge',
				text: 'Rate',
				align: 'left',
				display: true,
				type: 'money',
			},
			{
				value: 'uom',
				text: 'Rate UOM',
				align: 'left',
				display: true,
				type: 'text',
			},
			{
				value: 'costingRule',
				text: 'Costing Rule',
				align: 'left',
				display: true,
				type: 'text',
				valueKey: 'costingRule.name',
			},
		],
	},
};
