export default {
	entityForms: {
		formPartnerAccount: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'decommissionPartner',
									text: 'Decommission Partner?',
									type: 'switch-input',
									tooltipMessageCode: 'formPartnerInfo.decommissionPartnerNextGen',
									validateBillPeriod: true,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'decommissionDate',
									text: 'Decommission Date',
									type: 'date-input',
									vee: 'required|dateNotInPastValidation',
									validateBillPeriod: true,
									validateDecommission: true,
									tooltipMessageCode: 'formPartnerInfo.decommissionDate',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					title: 'Partner Parameters',
					name: 'partnerParameters',
					formRowCols: [
						{
							formFields: [
								{
									value: 'officialCompanyName',
									text: 'Official Company Name',
									type: 'text-input',
									tooltipMessageCode: 'formPartnerInfo.officialCompanyName',
									editableIfActive: true,
									vee: 'required|max:120',
								},
								{
									value: 'partnerAlias',
									text: 'Partner Alias',
									type: 'text-input',
									tooltipMessageCode: 'formPartnerInfo.partnerAlias',
									editableIfActive: true,
									vee: 'required|max:80',
								},
								{
									value: 'iotDashBoardReportAllowed',
									text: 'IoT Dashboard/Report Allowed',
									type: 'list',
									listName: 'ReportsAllowedDictionary',
									editableIfActive: true,
									array: true,
									multiple: true,
									smallChips: true,
									tooltipMessageCode: 'formPartnerInfo.iotDashBoardReportAllowed',
								},
								{
									value: 'demoPartner',
									text: 'Demo Partner',
									type: 'switch-input',
									tooltipMessageCode: 'formPartnerInfo.demoPartner',
									editableIfActive: true,
								},
								{
									value: 'waasPartner',
									text: 'WaaS Partner',
									type: 'switch-input',
									tooltipMessageCode: 'formPartnerInfo.waasPartner',
									editableIfActive: true,
								},
								{
									value: 'itaPartner',
									text: 'ITA Partner',
									type: 'switch-input',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'name',
									text: 'Partner Name',
									type: 'text-input',
									tooltipMessageCode: 'formPartnerInfo.name',
									editableIfActive: true,
									vee: 'required|max:80|alphaNumUnderScoreDotSpec',
									serverValidationAction: 'UPSERT_PARTNER',
									alwaysDisabled: true,
								},
								{
									value: 'partnerId',
									text: 'Partner ID',
									type: 'text-input',
									alwaysDisabled: true,
									hideIf: '!partnerId',
								},
								{
									value: 'partnerCategory',
									text: 'Partner Category',
									type: 'reference',
									referenceRepositoryName: 'repoPartnerCategory',
									tooltipMessageCode: 'formPartnerInfo.partnerCategory',
									returnObject: true,
									filterOnlyByName: true,
									editableIfActive: true,
									vee: 'required',
									restrictedItemList: ['9173368644813844773'],
								},
								{
									value: 'portalBrpsDrillDownEnabled',
									text: 'BRPS Portal Drill-down',
									type: 'switch-input',
									alwaysDisabled: true,
									tooltipMessageCode: 'headersPartnerAccount.portalBrpsDrillDownEnabled',
								},
							],
						},
						{
							formFields: [
								{
									value: 'preferredLanguage',
									text: 'Preferred Language',
									type: 'reference',
									referenceRepositoryName: 'repoPreferredLanguage',
									returnObject: true,
									filterOnlyByName: true,
									editableIfActive: true,
									defaultValue: { id: '9144776698613538977', name: 'English' },
								},
								{
									value: 'partnerAccountNumber',
									text: 'Partner Account Number',
									type: 'text-input',
									hideIf: '!partnerAccountNumber',
									alwaysDisabled: true,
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
									type: 'number-input',
									tooltipMessageCode: 'formPartnerInfo.defaultOcsi',
									editableIfActive: true,
									vee: 'min_value:0',
									notAllowedDecimal: true,
								},
								{
									value: 'defaultTcsi',
									text: 'Default T-CSI',
									type: 'number-input',
									tooltipMessageCode: 'formPartnerInfo.defaultTcsi',
									editableIfActive: true,
									vee: 'min_value:0',
									notAllowedDecimal: true,
								},
								{
									value: 'portOutValidation',
									text: 'Port-out validation',
									type: 'switch-input',
									defaultValue: false,
									editableIfActive: true,
									tooltipMessageCode: 'formPartnerInfo.portOutValidation',
								},
								{
									value: 'portOutZIPValidation',
									text: 'Port-out ZIP validation',
									tooltipMessageCode: 'formPartnerInfo.portOutZIPValidation',
									type: 'switch-input',
									defaultValue: false,
									editableIfActive: true,
								},
								{
									value: 'zipRequired',
									text: 'ZIP Required',
									type: 'switch-input',
									tooltipMessageCode: 'formPartnerInfo.zipRequired',
									defaultValue: false,
									editableIfActive: true,
									hideIf: 'partnerCategory.name == "Roaming Hybrid"',
								},
								{
									value: 'ngpRequired',
									text: 'NGP Required',
									type: 'switch-input',
									tooltipMessageCode: 'formPartnerInfo.ngpRequired',
									defaultValue: false,
									editableIfActive: true,
									hideIf: 'partnerCategory.name == "Roaming Hybrid"',
								},
								{
									value: 'connectedCar',
									text: 'Connected Car',
									type: 'switch-input',
									defaultValue: false,
									editableIfActive: true,
									tooltipMessageCode: 'formPartnerInfo.connectedCar',
								},
								{
									value: 'allowBlacklistedIMEIs',
									text: 'Allow Blocked IMEIs',
									type: 'switch-input',
									editableIfActive: true,
									defaultValue: true,
									tooltipMessageCode: 'formPartnerInfo.allowBlacklistedIMEIs',
								},
								{
									value: 'imeiBlackListValidation',
									text: 'Blocked IMEIs validation',
									type: 'switch-input',
									editableIfActive: true,
									defaultValue: false,
									tooltipMessageCode: 'formPartnerInfo.imeiBlackListValidation',
								},
								{
									value: 'refillFunctionality',
									text: 'Refill Functionality',
									type: 'switch-input',
									tooltipMessageCode: 'formPartnerInfo.refillFunctionality',
									editableIfActive: true,
									defaultValue: false,
								},
							],
						},
						{
							formFields: [
								{
									value: 'multilineSubscribers',
									text: 'Maximum Number of Subscribers on a Multiline',
									type: 'number-input',
									editableIfActive: true,
									vee: 'required|between:0,2500|integer',
									defaultValue: '100',
									notAllowedDecimal: true,
								},
								{
									value: 'operatorId',
									text: 'Operator ID',
									type: 'number-input',
									editableIfActive: true,
									vee: 'min_value:0|integer',
									notAllowedDecimal: true,
									tooltipMessageCode: 'formPartnerInfo.operatorId',
								},
								{
									value: 'eSimBrands',
									text: 'eSIM Brands',
									type: 'text-combo',
									vee: 'alphaNumUnderScoreSpec|max:64',
									tooltipMessageCode: 'formPartnerInfo.eSimBrands',
								},
							],
						},
						{
							formFields: [
								{
									value: 'apn',
									text: 'APNs',
									type: 'text-combo',
									tooltipMessageCode: 'formPartnerInfo.apn',
									editableIfActive: true,
									vee: 'apnFormatValidator',
								},
								{
									value: 'serviceGrades',
									text: 'Service Grades',
									type: 'number-combo',
									tooltipMessageCode: 'formPartnerInfo.serviceGrades',
									editableIfActive: true,
									vee: 'integer|customMaxValidator:6',
									notAllowedDecimal: true,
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
									tooltipMessageCode: 'formPartnerInfo.notificationFormat',
									editableIfActive: true,
									vee: 'required',
									defaultValue: '9152673161913311344',
								},
								{
									value: 'partnerNotificationUrls',
									text: 'Partner Notification URLs',
									type: 'text-combo',
									tooltipMessageCode: 'formPartnerInfo.partnerNotificationUrls',
									editableIfActive: true,
									vee: 'keyValueUrl',
								},
								{
									value: 'renewalNotificationUrl',
									text: 'Renewal Notification URL',
									type: 'text-combo',
									tooltipMessageCode: 'formPartnerInfo.renewalNotificationUrl',
									editableIfActive: true,
									vee: 'url',
								},
								{
									value: 'sendDeviceChangeNotificationUrl',
									text: 'Send Device Change Notification URL',
									type: 'text-combo',
									tooltipMessageCode: 'formPartnerInfo.sendDeviceChangeNotificationUrl',
									editableIfActive: true,
									vee: 'url',
								},
								{
									value: 'usageNotificationUrl',
									text: 'Usage Notification URL',
									type: 'text-combo',
									tooltipMessageCode: 'formPartnerInfo.usageNotificationUrl',
									editableIfActive: true,
									vee: 'url',
								},
								{
									value: 'updateDPFInfoNotificationUrl',
									text: 'Update DPF Info Notification URL',
									type: 'text-combo',
									tooltipMessageCode: 'formPartnerInfo.updateDPFInfoNotificationUrl',
									editableIfActive: true,
									vee: 'url',
								},
							],
						},
						{
							formFields: [
								{
									value: 'sendUsageNotificationToPartner',
									text: 'Send Usage Notification to Partner',
									type: 'list',
									listName: 'SendUsageNotificationList',
									tooltipMessageCode: 'formPartnerInfo.sendUsageNotificationToPartner',
									editableIfActive: true,
									vee: 'required',
								},
								{
									value: 'provisioningCallbackUrl',
									text: 'Provisioning Callback URL',
									type: 'text-combo',
									tooltipMessageCode: 'formPartnerInfo.provisioningCallbackUrl',
									editableIfActive: true,
									vee: 'url',
								},
								{
									value: 'mmscUrl',
									text: 'MMSC URL',
									type: 'text-input',
									tooltipMessageCode: 'formPartnerInfo.mmscUrl',
									editableIfActive: true,
									vee: 'url',
								},
								{
									value: 'cimNotificationUrl',
									text: 'CIM Notification URL',
									type: 'text-combo',
									tooltipMessageCode: 'formPartnerInfo.cimNotificationUrl',
									editableIfActive: true,
									vee: 'url',
								},
								{
									value: 'subscriberStatusChangeNotificationUrl',
									text: 'Subscriber Status Change Notification URL',
									type: 'text-combo',
									tooltipMessageCode: 'formPartnerInfo.subscriberStatusChangeNotificationUrl',
									editableIfActive: true,
									vee: 'url',
								},
								{
									value: 'receiveSMSNotificationURL',
									text: 'Receive SMS Notification URL',
									type: 'text-combo',
									tooltipMessageCode: 'formPartnerInfo.receiveSMSNotificationURL',
									editableIfActive: true,
									vee: 'url',
								},
							],
						},
						{
							formFields: [
								{
									value: 'smscAddress',
									text: 'SMSC Address',
									type: 'text-input',
									tooltipMessageCode: 'formPartnerInfo.smscAddress',
									editableIfActive: true,
									vee: 'url',
								},
								{
									value: 'staticIPNotificationUrl',
									text: 'Static IP Notification URL',
									type: 'text-combo',
									tooltipMessageCode: 'formPartnerInfo.staticIPNotificationUrl',
									editableIfActive: true,
									vee: 'url',
								},
								{
									value: 'portOutValidationUrl',
									text: 'Port-out validation URL',
									type: 'text-combo',
									tooltipMessageCode: 'formPartnerInfo.portOutValidationUrl',
									editableIfActive: true,
									vee: 'url',
								},
								{
									value: 'portOutDeactCallbackUrl',
									text: 'Port-out Deactivation Callback URL',
									type: 'text-combo',
									tooltipMessageCode: 'formPartnerInfo.portOutDeactCallbackUrl',
									editableIfActive: true,
									vee: 'url',
								},
								{
									value: 'allowedProvisioningCallbackUrl',
									text: 'Allowed Provisioning Callback URL',
									type: 'text-combo',
									tooltipMessageCode: 'formPartnerInfo.allowedProvisioningCallbackUrl',
									editableIfActive: true,
									vee: 'url',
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
									value: 'brands',
									text: 'Existing Brand',
									type: 'text-input',
									alwaysDisabled: true,
								},
								{
									value: 'brand',
									text: 'Brand',
									type: 'text-combo',
									tooltipMessageCode: 'formPartnerInfo.brand',
									vee: 'alpha|max:20',
									serverValidationAction: 'UPSERT_PARTNER',
									editableIfActive: true,
								},
								{
									value: 'networkBrand',
									text: 'Network Brand',
									type: 'switch-input',
									tooltipMessageCode: 'formPartnerInfo.networkBrand',
									editableIfActive: true,
									defaultValue: false,
								},
								{
									value: 'reportsByBrand',
									text: 'Reports by Brand',
									type: 'switch-input',
									tooltipMessageCode: 'formPartnerInfo.reportsByBrand',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'suppressBrandProvisioningBySystem',
									text: 'Suppress Brand Provisioning by System',
									type: 'text-combo',
									tooltipMessageCode: 'formPartnerInfo.suppressBrandProvisioningBySystem',
									vee: 'suppressBrandProvisioningBySystemValidation:@brand,@brands',
									serverValidationAction: 'UPSERT_PARTNER',
									editableIfActive: true,
									hideIf: '!brands.length && !brand.length',
								},
							],
						},
						{
							formFields: [
								{
									value: 'networkBrandMapping',
									text: 'Network Brand Mapping',
									type: 'text-combo',
									tooltipMessageCode: 'formPartnerInfo.networkBrandMapping',
									editableIfActive: true,
									vee: 'brandCrossValidation:@brand,@brands',
									hideIf: '!networkBrand',
								},
							],
						},
						{
							formFields: [],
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
									vee: 'required',
									tooltipMessageCode: 'formBillingAccountingTax.DUFfrequency',
								},
								{
									value: 'dufDir',
									text: 'Partner DUF Folder Name',
									type: 'text-input',
									vee: 'required|max:120',
									tooltipMessageCode: 'formBillingAccountingTax.partnerDailyFolderName',
								},
								{
									value: 'mufDir',
									text: 'Partner MUF Folder Name',
									type: 'text-input',
									vee: 'required|max:120',
									tooltipMessageCode: 'formBillingAccountingTax.PartnerMonthlyFolderName',
								},
								{
									value: 'mediationInfo',
									text: 'Filename Prefix for T-Mobile Mediation',
									type: 'text-input',
									vee: 'required',
									serverValidationAction: 'UPSERT_PARTNER',
									tooltipMessageCode: 'formBillingAccountingTax.mediationInfo',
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
									tooltipMessageCode: 'formPartnerInfo.billingIndicatorDefault',
									vee: 'required',
									editableIfActive: true,
									filterExpression: '(value!="9152128169613609400")',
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
									type: 'switch-input',
									editableIfActive: true,
									defaultValue: true,
									tooltipMessageCode: 'formAllowPartnerOperations.subscriberOperationAllowed',
								},
								{
									value: 'financialOperationAllowed',
									text: 'Finance Operations',
									type: 'switch-input',
									editableIfActive: true,
									defaultValue: true,
									tooltipMessageCode: 'formAllowPartnerOperations.financialOperationAllowed',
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
		formDecommissionParameters: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'pendingDecommission',
									text: 'Pending Decommission',
									type: 'custom',
									hideText: true,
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
							],
						},
						{
							formFields: [],
						},
					],
				},
			],
		},
		formViewPartnerParameters: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'officialCompanyName',
									text: 'Official Company Name',
									type: 'text',
								},
								{
									value: 'partnerAlias',
									text: 'Partner Alias',
									type: 'text',
								},
								{
									value: 'partnerAccountNumber',
									text: 'Partner Account Number',
									type: 'text',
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
									value: 'name',
									text: 'Partner Name',
									type: 'text',
								},
								{
									value: 'partnerId',
									text: 'Partner ID',
									type: 'text',
								},
								{
									value: 'partnerCategory.name',
									text: 'Partner Category',
									type: 'text',
									tooltipMessageCode: 'headersPartnerAccount.partnerCategory',
								},
								{
									value: 'partnerMarketList',
									text: 'Partner Market',
									type: 'object',
									multiple: true,
								},
								{
									value: 'portalBrpsDrillDownEnabled',
									text: 'BRPS Portal Drill-down',
									type: 'bool',
									tooltipMessageCode: 'headersPartnerAccount.portalBrpsDrillDownEnabled',
								},
							],
						},
						{
							formFields: [
								{
									value: 'partnerStatus',
									text: 'Status',
									type: 'list',
									listName: 'PartnerAccountStatusDictionary',
								},
								{
									value: 'preferredLanguage.name',
									text: 'Preferred Language',
									type: 'text',
								},
								{
									value: 'address',
									text: 'Address',
									type: 'text',
								},
								{
									value: 'iotDashBoardReportAllowed',
									text: 'IoT Dashboard/Report Allowed',
									type: 'list',
									listName: 'ReportsAllowedDictionary',
									array: true,
								},
							],
						},
					],
				},
			],
		},
		formViewPartnerParametersIotcc: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'officialCompanyName',
									text: 'Official Company Name',
									type: 'text',
								},
								{
									value: 'partnerAlias',
									text: 'Partner Alias',
									type: 'text',
								},
								{
									value: 'partnerCategory.name',
									text: 'Partner Category',
									type: 'text',
									tooltipMessageCode: 'headersPartnerAccount.partnerCategory',
								},
								{
									value: 'demoPartner',
									text: 'Demo Partner',
									type: 'bool',
								},
							],
						},
						{
							formFields: [
								{
									value: 'name',
									text: 'Partner Name',
									type: 'text',
								},
								{
									value: 'partnerId',
									text: 'Partner ID',
									type: 'text',
								},
								{
									value: 'ciscoAccountId',
									text: 'CISCO Account ID',
									type: 'text',
								},
								{
									value: 'address',
									text: 'Address',
									type: 'text',
								},
							],
						},
						{
							formFields: [
								{
									value: 'partnerStatus',
									text: 'Status',
									type: 'list',
									listName: 'PartnerAccountStatusDictionary',
								},
								{
									value: 'partnerAccountNumber',
									text: 'Partner Account Number',
									type: 'text',
								},
							],
						},
					],
				},
			],
		},
		formViewProvisioningParameters: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'defaultOcsi',
									text: 'Default O-CSI',
									type: 'text',
								},
								{
									value: 'defaultTcsi',
									text: 'Default T-CSI',
									type: 'text',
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
									value: 'connectedCar',
									text: 'Connected Car',
									type: 'bool',
								},
							],
						},
						{
							formFields: [
								{
									value: 'multilineSubscribers',
									text: 'Multiline Subscribers',
									type: 'text',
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
									value: 'refillFunctionality',
									text: 'Refill Functionality',
									type: 'bool',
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
									value: 'operatorId',
									text: 'Operator ID',
									type: 'text',
								},
								{
									value: 'apn',
									text: 'APNs',
								},
								{
									value: 'serviceGrades',
									text: 'Service Grades',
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
							],
						},
					],
				},
			],
		},
		formViewNotificationURLS: {
			formRows: [
				{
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
									value: 'partnerNotificationUrls',
									text: 'Partner Notification URLs',
								},
								{
									value: 'renewalNotificationUrl',
									text: 'Renewal Notification URL',
									tooltipMessageCode: 'formPartnerInfo.renewalNotificationUrl',
								},
								{
									value: 'sendDeviceChangeNotificationUrl',
									text: 'Send Device Change Notification URL',
								},
								{
									value: 'usageNotificationUrl',
									text: 'Usage Notification URL',
									tooltipMessageCode: 'formPartnerInfo.usageNotificationUrl',
								},
								{
									value: 'updateDPFInfoNotificationUrl',
									text: 'Update DPF Info Notification URL',
								},
							],
						},
						{
							formFields: [
								{
									value: 'sendUsageNotificationToPartner',
									text: 'Send Usage Notification to Partner',
									type: 'bool',
									tooltipMessageCode: 'formPartnerInfo.sendUsageNotificationToPartner',
								},
								{
									value: 'mmscUrl',
									text: 'MMSC URL',
									type: 'text',
								},
								{
									value: 'cimNotificationUrl',
									text: 'CIM Notification URL',
								},
								{
									value: 'subscriberStatusChangeNotificationUrl',
									text: 'Subscriber Status Change Notification URL',
								},
								{
									value: 'receiveSMSNotificationURL',
									text: 'Receive SMS Notification URL',
								},
							],
						},
						{
							formFields: [
								{
									value: 'smscAddress',
									text: 'SMSC Address',
									type: 'text',
								},
								{
									value: 'staticIPNotificationUrl',
									text: 'Static IP Notification URL',
								},
								{
									value: 'portOutValidationUrl',
									text: 'Port-out validation URL',
								},
								{
									value: 'portOutDeactCallbackUrl',
									text: 'Port-out Deactivation Callback URL',
								},
								{
									value: 'allowedProvisioningCallbackUrl',
									text: 'Allowed Provisioning Callback URL',
								},
								{
									value: 'provisioningCallbackUrl',
									text: 'Provisioning Callback URL',
								},
							],
						},
					],
				},
			],
		},
		formViewBrand: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'brand',
									text: 'Brand',
								},
								{
									value: 'suppressBrandProvisioningBySystem',
									text: 'Suppress Brand Provisioning by System',
								},
								{
									value: 'networkBrand',
									text: 'Network Brand',
									type: 'bool',
								},
								{
									value: 'networkBrandMapping',
									text: 'Network Brand Mapping',
								},
								{
									value: 'reportsByBrand',
									text: 'Reports by Brand',
									type: 'bool',
								},
							],
						},
					],
				},
			],
		},
		formViewBillingParameters: {
			formRows: [
				{
					formRowCols: [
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
									type: 'text',
								},
								{
									value: 'rbmBillingCustRef',
									text: 'Billing Customer Reference',
									type: 'text',
								},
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
									value: 'suspendMRCValuesAllowed',
									text: 'Delayed Billing Allowed Values',
									type: 'list',
									listName: 'SuspendMrcValueAllowed',
									multiple: true,
									array: true,
								},
								{
									value: 'defaultSuspendMRCValue',
									text: 'Delayed Billing default value',
									type: 'bool',
								},
							],
						},
					],
				},
			],
		},
		formViewBillingParametersIotcc: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'rbmBillingAccountNbr',
									text: 'Billing Account Number',
									type: 'text',
								},
							],
						},
						{
							formFields: [
								{
									value: 'rbmBillingCustRef',
									text: 'Billing Customer Reference',
									type: 'text',
								},
							],
						},
					],
				},
			],
		},
		formViewAllowPartnerOperations: {
			formRows: [
				{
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
		formBillingTax: {
			formRows: [
				{
					title: 'Billing Information',
					name: 'billingInformation',
					collapse: false,
					alwaysExpanded: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'billPeriodCloseDateId',
									text: 'Requested Billing Period Close Date',
									type: 'list',
									listName: 'RequestedBillPeriodCloseDate',
									tooltipMessageCode: 'formBillingAccountingTax.billPeriodCloseDateId',
									vee: 'required',
								},
								{
									value: 'actualBillDate',
									text: 'Actual Bill Date',
									type: 'text-input',
									tooltipMessageCode: 'formBillingAccountingTax.actualBillDate',
									alwaysDisabled: true,
								},
								{
									value: 'billCycleRunDateId',
									text: 'Requested Bill Cycle Run Date',
									type: 'list',
									listName: 'RequestedBillCycleRunDate',
									vee: 'required',
									tooltipMessageCode: 'formBillingAccountingTax.billCycleRunDateId',
								},
								{
									value: 'paymentDueDaysId',
									text: 'Payment Due Days',
									type: 'reference',
									tooltipMessageCode: 'formBillingAccountingTax.paymentDueDaysId',
									referenceRepositoryName: 'repoPaymentDueDays',
									defaultValue: '1',
									vee: 'required',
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
									value: 'delayedBilling',
									text: 'Delayed Billing',
									type: 'switch-input',
									defaultValue: false,
									tooltipMessageCode: 'formBillingAccountingTax.SuspendMRCDelayedBillingAllowed',
								},
							],
						},
						{
							formFields: [
								{
									value: 'defaultSuspendMRC',
									text: 'Delayed Billing Default Value',
									type: 'custom',
									tooltipMessageCode: 'formBillingAccountingTax.defaultSuspendMRC',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					title: 'Delayed Billing Parameters',
					hideIfEmpty: true,
					collapse: false,
					alwaysExpanded: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'ratingAcctMrcSuspendThrDays',
									text: 'MRC Suspend Threshold Days',
									type: 'number-input',
									vee: 'mandatoryIfTrue:@delayedBilling|between:1,999',
									notAllowedDecimal: true,
								},
								{
									value: 'ratingAcctSuspendThrMOU',
									text: 'Suspend Threshold MOU',
									type: 'number-input',
									vee: 'mandatoryIfTrue:@delayedBilling|between:1,2147483647|positive_or_null',
									notAllowedDecimal: true,
									suffix: 'Min',
								},
								{
									value: 'suspendMRCValuesAllowed',
									text: 'Delayed Billing Allowed Values',
									type: 'list',
									listName: 'SuspendMrcValueAllowed',
									vee: 'mandatoryIfTrue:@delayedBilling',
									editableIfActive: true,
									multiple: true,
									array: true,
									smallChips: true,
									tooltipMessageCode: 'formBillingAccountingTax.suspendMRCValuesAllowed',
								},
							],
						},
						{
							formFields: [
								{
									value: 'ratingAcctSuspendThrGPRS',
									text: 'Suspend Threshold Data',
									type: 'number-input',
									vee: 'mandatoryIfTrue:@delayedBilling|between:1,2147483647|positive_or_null',
									notAllowedDecimal: true,
									suffix: 'KB',
								},
								{
									value: 'ratingAcctSuspendThrSMS',
									text: 'Suspend Threshold SMS',
									type: 'number-input',
									vee: 'mandatoryIfTrue:@delayedBilling|between:1,2147483647|positive_or_null',
									notAllowedDecimal: true,
									suffix: 'Count',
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
					title: 'Invoice by Brand',
					alwaysExpanded: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'usage',
									text: 'Usage',
									type: 'switch-input',
									defaultValue: false,
								},
							],
						},
						{
							formFields: [
								{
									value: 'mrc',
									text: 'MRC',
									type: 'switch-input',
									defaultValue: false,
									vee: 'required',
									tooltipMessageCode: 'formBillingAccountingTax.brandInvoiceFlag',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					title: 'Brand Short Name',
					name: 'brandShortName',
					hideIfEmpty: true,
					collapse: false,
					alwaysExpanded: true,
					formRowCols: [
						{
							formFields: [],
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
					title: 'Accounting Information',
					collapse: false,
					alwaysExpanded: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'shortName',
									text: 'Partner Short Name',
									type: 'text-input',
									vee: 'required|alphaNumeric|max:5',
									defaultValue: '',
									serverValidationAction: 'UPSERT_BILLING_TAX',
									tooltipMessageCode: 'formBillingAccountingTax.PartnerShortName',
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
					title: 'Billing Address Information',
					collapse: false,
					alwaysExpanded: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'billingAddressLine1',
									text: 'Address Line 1',
									type: 'text-input',
									vee: 'required|max:240',
									tooltipMessageCode: 'formBillingAccountingTax.addressLine',
								},
								{
									value: 'billingAddressLine2',
									text: 'Address Line 2',
									type: 'text-input',
									vee: 'max:240',
								},
								{
									value: 'billingCity',
									text: 'City',
									type: 'text-input',
									vee: 'required|max:240',
								},
								{
									value: 'billingAddressLine4',
									text: 'State',
									type: 'reference',
									referenceRepositoryName: 'repoStates',
									vee: 'required',
									tooltipMessageCode: 'formBillingAccountingTax.stateCode',
								},
								{
									value: 'billingCountryName',
									text: 'Country',
									type: 'text-input',
									vee: 'required',
									defaultValue: 'US',
									alwaysDisabled: true,
									tooltipMessageCode: 'formBillingAccountingTax.country',
								},
								{
									value: 'billingZipcode',
									text: 'ZIP Code',
									type: 'text-input',
									vee: 'required|max:10|zipFormat',
									tooltipMessageCode: 'formBillingAccountingTax.zip',
								},
							],
						},
						{
							formFields: [
								{
									value: 'billingContactNumber',
									text: 'Phone Number',
									type: 'text-input',
									vee: 'required|numDashFormat',
									tooltipMessageCode: 'formBillingAccountingTax.NPA-NXX',
									mask: '###-###-####',
								},
								{
									value: 'billingJcode',
									text: 'JCODE',
									type: 'text-input',
									vee: 'required|alphaNumDashFormat',
									tooltipMessageCode: 'formBillingAccountingTax.JCODE',
									mask: '##-###-####',
								},
								{
									value: 'billingAcctCCPC',
									text: 'CCPC',
									type: 'number-input',
									vee: 'required|max:9|integer',
									notAllowedDecimal: true,
									tooltipMessageCode: 'formBillingAccountingTax.CCPC',
								},
								{
									value: 'billingAcctCompanyCode',
									text: 'Company Code',
									type: 'text-input',
									vee: 'required|alpha_num|max:4',
									tooltipMessageCode: 'formBillingAccountingTax.companyCode',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					title: 'Data Center Address Information',
					collapse: false,
					alwaysExpanded: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'sameAsBilling',
									text: 'Copy Address from Billing Information',
									type: 'switch-input',
									defaultValue: false,
									tooltipMessageCode:
										'formBillingAccountingTax.keepDataCenterAddressSameBillingAddress',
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
									value: 'ratingAddressLine1',
									text: 'Address Line 1',
									type: 'text-input',
									vee: 'required|max:240',
									tooltipMessageCode: 'formBillingAccountingTax.addressLine',
								},
								{
									value: 'ratingAddressLine2',
									text: 'Address Line 2',
									type: 'text-input',
									vee: 'max:240',
								},
								{
									value: 'ratingCity',
									text: 'City',
									type: 'text-input',
									vee: 'required|max:240',
								},
								{
									value: 'ratingAddressLine4',
									text: 'State',
									type: 'reference',
									vee: 'required',
									referenceRepositoryName: 'repoStates',
									tooltipMessageCode: 'formBillingAccountingTax.stateCode',
								},
								{
									value: 'ratingCountryName',
									text: 'Country',
									type: 'text-input',
									vee: 'required',
									defaultValue: 'US',
									alwaysDisabled: true,
									tooltipMessageCode: 'formBillingAccountingTax.country',
								},
								{
									value: 'ratingZipcode',
									text: 'ZIP Code',
									type: 'text-input',
									vee: 'required|max:10|zipFormat',
									tooltipMessageCode: 'formBillingAccountingTax.zip',
								},
							],
						},
						{
							formFields: [
								{
									value: 'ratingContactNumber',
									text: 'Phone Number',
									type: 'text-input',
									vee: 'required|numDashFormat',
									tooltipMessageCode: 'formBillingAccountingTax.NPA-NXX',
									mask: '###-###-####',
								},
								{
									value: 'ratingJcode',
									text: 'JCODE',
									type: 'text-input',
									vee: 'required|alphaNumDashFormat',
									tooltipMessageCode: 'formBillingAccountingTax.JCODE',
									mask: '##-###-####',
								},
								{
									value: 'ratingAcctCCPC',
									text: 'CCPC',
									type: 'number-input',
									vee: 'required|max:9|integer',
									notAllowedDecimal: true,
									tooltipMessageCode: 'formBillingAccountingTax.CCPC',
								},
								{
									value: 'ratingAcctCompanyCode',
									text: 'Company Code',
									type: 'text-input',
									vee: 'required|alpha_num|max:4',
									tooltipMessageCode: 'formBillingAccountingTax.companyCode',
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
		formBillingTaxSummary: {
			formRows: [
				{
					title: 'Billing Information',
					name: 'billingInformation',
					collapse: false,
					alwaysExpanded: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'billPeriodCloseDateId',
									text: 'Requested Billing Period Close Date',
									type: 'list',
									listName: 'RequestedBillPeriodCloseDate',
								},
								{
									value: 'actualBillDate',
									text: 'Actual Bill Date',
									type: 'text',
								},
								{
									value: 'billCycleRunDateId',
									text: 'Requested Bill Cycle Run Date',
									type: 'list',
									listName: 'RequestedBillCycleRunDate',
								},
								{
									value: 'paymentDueDaysId',
									text: 'Payment Due Days',
									type: 'reference',
									referenceRepositoryName: 'repoPaymentDueDays',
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
					title: 'Delayed Billing Parameters',
					hideIfEmpty: true,
					collapse: false,
					alwaysExpanded: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'suspendMRCValuesAllowed',
									text: 'Delayed Billing Allowed Values',
									type: 'list',
									listName: 'SuspendMrcValueAllowed',
									multiple: true,
									array: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'ratingAcctMrcSuspendThrDays',
									text: 'Days',
									type: 'number-input',
								},
								{
									value: 'ratingAcctSuspendThrMOU',
									text: 'MOU(Min)',
									type: 'number-input',
								},
								{
									value: 'delayedBilling',
									text: 'Delayed Billing',
									type: 'bool',
								},
							],
						},
						{
							formFields: [
								{
									value: 'ratingAcctSuspendThrGPRS',
									text: 'Data(KB)',
									type: 'number-input',
								},
								{
									value: 'ratingAcctSuspendThrSMS',
									text: 'SMS(Count)',
									type: 'number-input',
								},
								{
									value: 'defaultSuspendMRC.name',
									text: 'Delayed Billing Default Value',
									type: 'text',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					title: 'Invoice by Brand',
					alwaysExpanded: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'usage',
									text: 'Usage',
									type: 'bool',
								},
							],
						},
						{
							formFields: [
								{
									value: 'mrc',
									text: 'MRC',
									type: 'bool',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					title: 'Brand Short Name',
					name: 'brandShortName',
					hideIfEmpty: true,
					collapse: false,
					alwaysExpanded: true,
					formRowCols: [
						{
							formFields: [],
						},
					],
				},
				{
					title: 'Accounting Information',
					collapse: false,
					alwaysExpanded: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'shortName',
									text: 'Partner Short Name',
									type: 'text',
								},
								{
									value: 'overrideShortName',
									text: 'Partner Short Name',
									type: 'custom',
									isOverride: true,
									hideIf: true,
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
					title: 'Billing Address Information',
					collapse: false,
					alwaysExpanded: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'billingAddressLine1',
									text: 'Address Line 1',
									type: 'text',
								},
								{
									value: 'overrideBillingAddressLine1',
									text: 'Address Line 1',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'billingAddressLine2',
									text: 'Address Line 2',
									type: 'text',
								},
								{
									value: 'overrideBillingAddressLine2',
									text: 'Address Line 2',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'billingCity',
									text: 'City',
									type: 'text',
								},
								{
									value: 'overrideBillingCity',
									text: 'City',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'billingAddressLine4',
									text: 'State',
									type: 'reference',
									referenceRepositoryName: 'repoStates',
								},
								{
									value: 'overrideBillingAddressLine4',
									text: 'State',
									formField: 'billingAddressLine4',
									type: 'custom',
									referenceRepositoryName: 'repoStates',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'billingCountryName',
									text: 'Country',
									type: 'text',
								},
								{
									value: 'billingZipcode',
									text: 'ZIP Code',
									type: 'text',
								},
								{
									value: 'overrideBillingZipcode',
									text: 'ZIP Code',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'billingContactNumber',
									text: 'Phone Number',
									type: 'text',
								},
								{
									value: 'overrideBillingContactNumber',
									text: 'Phone Number',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'billingJcode',
									text: 'JCODE',
									type: 'text',
								},
								{
									value: 'overrideBillingJcode',
									text: 'JCODE',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'billingAcctCCPC',
									text: 'CCPC',
									type: 'text',
								},
								{
									value: 'overridebillingAcctCCPC',
									text: 'CCPC',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'billingAcctCompanyCode',
									text: 'Company Code',
									type: 'text',
								},
								{
									value: 'overridebillingAcctCompanyCode',
									text: 'Company Code',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					title: 'Data Center Address Information',
					formRowCols: [
						{
							formFields: [
								{
									value: 'ratingAddressLine1',
									text: 'Address Line 1',
									type: 'text',
								},
								{
									value: 'overrideRatingAddressLine1',
									text: 'Address Line 1',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'ratingAddressLine2',
									text: 'Address Line 2',
									type: 'text',
								},
								{
									value: 'overrideRatingAddressLine2',
									text: 'Address Line 2',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'ratingCity',
									text: 'City',
									type: 'text',
								},
								{
									value: 'overrideRatingCity',
									text: 'City',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'ratingAddressLine4',
									text: 'State',
									type: 'reference',
									referenceRepositoryName: 'repoStates',
								},
								{
									value: 'overrideRatingAddressLine4',
									text: 'State',
									formField: 'ratingAddressLine4',
									type: 'custom',
									referenceRepositoryName: 'repoStates',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'ratingCountryName',
									text: 'Country',
									type: 'text',
								},
								{
									value: 'ratingZipcode',
									text: 'ZIP Code',
									type: 'text',
								},
								{
									value: 'overrideRatingZipcode',
									text: 'ZIP Code',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'ratingContactNumber',
									text: 'Phone Number',
									type: 'text',
								},
								{
									value: 'overrideRatingContactNumber',
									text: 'Phone Number',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'ratingJcode',
									text: 'JCODE',
									type: 'text',
								},
								{
									value: 'overrideRatingJcode',
									text: 'JCODE',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'ratingAcctCCPC',
									text: 'CCPC',
									type: 'text',
								},
								{
									value: 'overrideRatingAcctCCPC',
									text: 'CCPC',
									type: 'custom',
									isOverride: true,
									hideIf: true,
								},
								{
									value: 'ratingAcctCompanyCode',
									text: 'Company Code',
									type: 'text',
								},

								{
									value: 'overrideRatingAcctCompanyCode',
									text: 'Company Code',
									type: 'custom',
									isOverride: true,
									hideIf: true,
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
	},
	entityTableHeaders: {
		headersPartnerAccount: {
			enableServerPagination: true,
			headers: [
				{
					value: 'id',
					text: 'NC ID',
					align: 'left',
					display: false,
				},
				{
					value: 'name',
					text: 'Partner Name',
					align: 'left',
					type: 'text',
					link: true,
					display: true,
				},
				{
					value: 'partnerAlias',
					text: 'Alias',
					type: 'text',
					align: 'left',
					display: true,
				},
				{
					value: 'partnerId',
					text: 'Partner ID',
					type: 'text',
					align: 'left',
					display: true,
					link: true,
					nameKey: 'partnerId',
				},
				{
					value: 'partnerStatus',
					text: 'Status',
					align: 'left',
					display: true,
					type: 'color-status',
					filterType: 'list',
					listName: 'PartnerAccountStatusDictionary',
				},
				{
					value: 'partnerCategory',
					text: 'Category',
					align: 'left',
					display: true,
					type: 'text',
					filterType: 'list',
					listName: 'partnerCategory',
					valueKey: 'partnerCategory.name',
					tooltipMessageCode: 'headersPartnerAccount.partnerCategory',
				},
				{
					value: 'rbmBillingAccountNbr',
					text: 'Billing Account Number',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'brand',
					text: 'Brand',
					align: 'left',
					type: 'text',
					array: true,
					display: true,
				},
				{
					value: 'connectedCar',
					text: 'Connected Car',
					align: 'left',
					type: 'bool',
					display: false,
				},
				{
					value: 'networkBrand',
					text: 'Network Brand',
					align: 'left',
					type: 'bool',
					display: false,
				},
				{
					value: 'rbmBillingCustRef',
					text: 'Billing Customer Reference',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'rbmRatingAccountNbr',
					text: 'Rating Account Number',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'rbmRatingCustRef',
					text: 'Rating Customer Reference',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'financialOperationAllowed',
					text: 'Financial Operations allowed?',
					align: 'left',
					display: false,
					type: 'bool',
				},
				{
					value: 'subscriberOperationAllowed',
					text: 'Subscriber Operations allowed?',
					align: 'left',
					type: 'bool',
					display: false,
				},
			],
		},
		headersTaxExemption: [
			{
				value: 'exemptionType',
				text: 'Tax Exemption Code',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'stateCode',
				text: 'State Code',
				align: 'left',
				type: 'text',
				display: true,
			},
			{
				value: 'taxType',
				text: 'Tax Type',
				align: 'left',
				type: 'number-input',
				display: true,
			},
			{
				value: 'taxAuthRBM',
				text: 'Tax Authority RBM',
				align: 'left',
				type: 'number-input',
				display: true,
			},
			{
				value: 'taxAuthVertex',
				text: 'Tax Authority Vertex',
				align: 'left',
				type: 'number-input',
				display: true,
			},
			{
				value: 'action',
				text: 'Action',
				align: 'left',
				type: 'color-status',
				display: true,
			},
		],
	},
};
