export default {
	entityForms: {
		formProductOffering: {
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
									value: 'templateId',
									text: 'Template',
									notEditable: true,
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTemplate',
									referenceType: 'ProductOfferingTemplate',
									referenceName: 'template',
									vee: 'required',
									linkRouteName: 'product-offering-template',
									link: true,
								},
							],
						},
						{ formFields: [] },
						{ formFields: [] },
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
									vee: 'required|min:3|max:100',
								},
							],
						},
						{
							formFields: [
								{
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									vee: 'required',
									pickFromName: true,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'billingName',
									text: 'Billing Name',
									type: 'text-input',
									pickFromName: true,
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
									value: 'productFamilyId',
									text: 'Product Family',
									type: 'reference',
									referenceType: 'ProductFamily',
									referenceRepositoryName: 'repoProductFamily',
									editableIfActive: true,
									referenceCreation: {
										enabled: true,
										form: 'formProductFamily',
										repository: 'repoProductFamily',
										title: 'New Product Family',
										field: 'productFamilyId',
										referenceType: 'ProductFamily',
									},
								},
							],
						},
						{
							formFields: [
								{
									value: 'productOfferingChargingType',
									text: 'Charging Type',
									type: 'list',
									listName: 'ProductOfferingChargingType',
									editableIfActive: false,
									vee: 'required',
									defaultValue: 'ANY',
								},
							],
						},
						{
							formFields: [
								{
									value: 'eligibilityConditionId',
									text: 'Eligibility Condition',
									type: 'reference',
									referenceRepositoryName: 'repoEligibilityCondition',
									referenceType: 'EligibilityCondition',
									referenceName: 'eligibility',
									editableIfActive: true,
									vee: 'required',
									defaultConfigurationKey: 'eligibilityCondition',
									link: true,
									bulkEdit: true,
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
									value: 'availableFrom',
									text: 'Available From',
									type: 'date-input',
									vee: 'required',
									editableIfActive: true,
									bulkEdit: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'availableTo',
									text: 'Available To',
									type: 'date-input',
									vee: 'dateToValidation:@availableFrom',
									editableIfActive: true,
									bulkEdit: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'weight',
									text: 'Weight',
									type: 'number-input',
									vee: 'between:0,100000',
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
									value: 'tangibleProductId',
									text: 'Tangible Product',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTemplateTangibleProduct',
									referenceName: 'productOfferingTemplateTangibleProduct',
									subResourceParentKey: 'templateId',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'skuId',
									text: 'SKU Id',
									type: 'text-input',
									editableIfActive: false,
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
									value: 'isBundleOnly',
									text: 'Is Bundle Only',
									type: 'checkbox',
									defaultValue: false,
									vee: 'required',
									editableIfActive: true,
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
									bulkEdit: true,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'isAppliedByBusinessRule',
									text: 'Applied Only By Business Rule',
									type: 'checkbox',
									defaultValue: false,
									vee: 'required',
									editableIfActive: true,
								},
							],
						},
					],
				},
				/* {
					title: 'Duration',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'duration',
									text: 'Duration',
									type: 'number-input',
									vee: 'min_value:0',
									editableIfActive: true,
									defaultValue: 0,
								},
							],
						},
						{
							formFields: [
								{
									value: 'durationUnits',
									text: 'Duration Units',
									type: 'list',
									listName: 'chargePeriodUnitType',
									editableIfActive: true,
								},
							],
						},
					],
				}, */
				{
					title: 'Elimination & Archiving',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'eliminatedFrom',
									text: 'Eliminated From',
									type: 'date-input',
									editableIfActive: true,
									vee: 'dateToValidation:@availableTo',
								},
							],
						},
						{
							formFields: [
								{
									value: 'archivedFrom',
									text: 'Archived From',
									type: 'date-input',
									editableIfActive: true,
									vee: 'dateToValidation:@availableTo',
								},
							],
						},
						{
							formFields: [],
						},
					],
				},
				{
					title: 'User Interface',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'defaultDisplayOrder',
									text: 'Default Display Order',
									type: 'number-input',
									vee: 'min_value:0',
									editableIfActive: true,
									defaultValue: 0,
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
					title: 'Barrings',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'appliedBusinessBarringSpecId',
									text: 'Applied Business Barring',
									type: 'reference',
									referenceName: 'businessBarringSpecification',
									referenceRepositoryName: 'repoBusinessBarringSpecification',
									referenceType: 'BusinessBarringSpecification',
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
				///
			],
		},
		formProductOfferingWizardDetails: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'name',
									text: 'Name',
									type: 'text-input',
									vee: 'required|min:3|max:100',
								},
							],
						},
						{
							formFields: [
								{
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									vee: 'required',
									pickFromName: true,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'billingName',
									text: 'Billing Name',
									type: 'text-input',
									pickFromName: true,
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
									value: 'productFamilyId',
									text: 'Product Family',
									type: 'reference',
									referenceType: 'ProductFamily',
									referenceRepositoryName: 'repoProductFamily',
									editableIfActive: true,
									referenceCreation: {
										enabled: true,
										form: 'formProductFamily',
										repository: 'repoProductFamily',
										title: 'New Product Family',
										field: 'productFamilyId',
										referenceType: 'ProductFamily',
									},
								},
							],
						},
						{
							formFields: [
								{
									value: 'productOfferingChargingType',
									text: 'Charging Type',
									type: 'list',
									listName: 'ProductOfferingChargingType',
									editableIfActive: false,
									vee: 'required',
									defaultValue: 'ANY',
								},
							],
						},
						{
							formFields: [
								{
									value: 'eligibilityConditionId',
									text: 'Eligibility Condition',
									type: 'reference',
									referenceRepositoryName: 'repoEligibilityCondition',
									referenceType: 'EligibilityCondition',
									referenceName: 'eligibility',
									editableIfActive: true,
									vee: 'required',
									defaultConfigurationKey: 'eligibilityCondition',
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
									value: 'availableFrom',
									text: 'Available From',
									type: 'date-input',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'availableTo',
									text: 'Available To',
									type: 'date-input',
									vee: 'dateToValidation:@availableFrom',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'weight',
									text: 'Weight',
									type: 'number-input',
									vee: 'between:0,100000',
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
									value: 'tangibleProductId',
									text: 'Tangible Product',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTemplateTangibleProduct',
									referenceName: 'productOfferingTemplateTangibleProduct',
									subResourceParentKey: 'templateId',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'skuId',
									text: 'SKU Id',
									type: 'text-input',
									editableIfActive: true,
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
									value: 'isBundleOnly',
									text: 'Is Bundle Only',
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
						{
							formFields: [
								{
									value: 'isAppliedByBusinessRule',
									text: 'Applied Only By Business Rule',
									type: 'checkbox',
									defaultValue: false,
									vee: 'required',
								},
							],
						},
					],
				},
				/* {
					title: 'Duration',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'duration',
									text: 'Duration',
									type: 'number-input',
									vee: 'min_value:0',
									editableIfActive: true,
									defaultValue: 0,
								},
							],
						},
						{
							formFields: [
								{
									value: 'durationUnits',
									text: 'Duration Units',
									type: 'list',
									listName: 'chargePeriodUnitType',
									editableIfActive: true,
								},
							],
						},
					],
				}, */
				{
					title: 'Barrings',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'appliedBusinessBarringSpecId',
									text: 'Applied Business Barring',
									type: 'reference',
									referenceName: 'businessBarringSpecification',
									referenceRepositoryName: 'repoBusinessBarringSpecification',
									referenceType: 'BusinessBarringSpecification',
								},
							],
						},
						{
							formFields: [],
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
		formProductOfferingCopy: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'name',
									text: 'New Name',
									type: 'text-input',
									vee: 'required|min:3|max:100',
								},
							],
						},
						{
							formFields: [
								{
									value: 'weight',
									text: 'New Weight',
									type: 'number-input',
									vee: 'between:0,100000',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'availableFrom',
									text: 'New Available From',
									type: 'date-input',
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
									value: 'templateId',
									text: 'Template',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTemplate',
									referenceType: 'ProductOfferingTemplate',
									referenceName: 'template',
									alwaysDisabled: true,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'productOfferingChargingType',
									text: 'New Charging Type',
									type: 'list',
									listName: 'ProductOfferingChargingType',
									editableIfActive: false,
								},
							],
						},
						{
							formFields: [
								{
									value: 'availableTo',
									text: 'New Available To',
									type: 'date-input',
									vee: 'dateToValidation:@availableFrom',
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
									value: 'displayName',
									text: 'New Display Name',
									type: 'text-input',
									vee: 'required',
									pickFromName: true,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'eligibilityConditionId',
									text: 'New Eligibility Condition',
									type: 'reference',
									referenceRepositoryName: 'repoEligibilityCondition',
									referenceType: 'EligibilityCondition',
									referenceName: 'eligibility',
									editableIfActive: true,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'productFamilyId',
									text: 'New Product Family',
									type: 'reference',
									referenceType: 'ProductFamily',
									referenceRepositoryName: 'repoProductFamily',
									editableIfActive: true,
									referenceCreation: {
										enabled: true,
										form: 'formProductFamily',
										repository: 'repoProductFamily',
										title: 'New Product Family',
										field: 'productFamilyId',
										referenceType: 'ProductFamily',
									},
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
									value: 'billingName',
									text: 'New Billing Name',
									type: 'text-input',
									pickFromName: true,
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'skuId',
									text: 'New SKU Id',
									type: 'text-input',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'tangibleProductId',
									text: 'Tangible Product',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTemplateTangibleProduct',
									referenceName: 'tangibleProduct',
									subResourceParentKey: 'templateId',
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
									value: 'isBundleOnly',
									text: 'Is Bundle Only',
									type: 'checkbox',
									defaultValue: false,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isAppliedByBusinessRule',
									text: 'Applied Only By Business Rule',
									type: 'checkbox',
									defaultValue: false,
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
									value: 'options',
									text: 'Copy Options',
									type: 'list',
									listName: 'ProductOfferingCopyOptions',
									array: true,
									multiple: true,
									selectAll: true,
								},
							],
						},
					],
				},
				/* {
					title: 'Duration',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'duration',
									text: 'Duration',
									type: 'number-input',
									vee: 'min_value:0',
									editableIfActive: true,
									defaultValue: 0,
								},
							],
						},
						{
							formFields: [
								{
									value: 'durationUnits',
									text: 'Duration Units',
									type: 'list',
									listName: 'chargePeriodUnitType',
									editableIfActive: true,
								},
							],
						},
					],
				}, */
				{
					title: 'New Detailed Description',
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
		formProductOfferingAllowance: {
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
									value: 'externalEventTypeId',
									text: 'External Event Type',
									type: 'reference',
									referenceName: 'ratingEventType',
									referenceRepositoryName: 'repoExternalRatingEventType',
									referenceType: 'ExternalRatingEventType',
								},
							],
						},
						{
							formFields: [
								{
									value: 'externalEventTypeAttributeId',
									text: 'External Event Type Attribute',
									type: 'reference',
									referenceName: 'externalRatingEventTypeAttribute',
									referenceRepositoryName: 'repoExternalRatingEventTypeAttribute',
									referenceType: 'ExternalRatingEventTypeAttribute',
									subResourceParentKey: 'externalEventTypeId',
								},
							],
						},
						{
							formFields: [
								{
									value: 'amount',
									text: 'Amount',
									type: 'number-input',
									defaultValue: 0,
									vee: 'required|min_value:0',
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
									value: 'aggregationLevel',
									text: 'Aggregation Level',
									type: 'list',
									listName: 'AllowanceAggregationLevel',
									defaultValue: '5',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'currencyId',
									text: 'Currency',
									type: 'reference',
									referenceType: 'Currency',
									referenceRepositoryName: 'repoCurrency',
									defaultConfigurationKey: 'currency',
									vee: 'required',
									link: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'isOneTime',
									text: 'Is One Time',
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
	},
	entityTableHeaders: {
		headersProductOffering: {
			enableInlineEditing: true,
			enableBulkEditing: true,
			enableExtendedParameters: true,
			enableLocalization: true,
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
					linkRouteName: 'product-offering',
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'isActive',
					text: 'Active',
					align: 'center',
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
					value: 'eligibilityConditionId',
					text: 'Eligibility Condition',
					align: 'left',
					display: true,
					type: 'reference',
					referenceRepositoryName: 'repoEligibilityCondition',
					referenceType: 'EligibilityCondition',
					link: true,
					linkRouteName: 'eligibility-condition',
				},
				{
					value: 'tangibleProductId',
					text: 'Tangible Product Id',
					display: false,
					align: 'left',
					type: 'text',
					hideInFilter: true,
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'skuId',
					text: 'SKU Id',
					align: 'center',
					type: 'text',
					display: false,
				},
				{
					value: 'weight',
					text: 'Weight',
					align: 'center',
					type: 'number',
					isInlineEdit: true,
					vee: 'min_value:0',
					display: false,
				},
				{
					value: 'defaultDisplayOrder',
					text: 'Default Display Order',
					align: 'center',
					type: 'number',
					isInlineEdit: true,
					display: false,
					vee: 'min_value:0',
				},
				{
					value: 'billingName',
					text: 'Billing Name',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'isBundleOnly',
					text: 'Bundle Only',
					align: 'center',
					display: false,
					type: 'bool',
				},
				{
					value: 'isAppliedByBusinessRule',
					text: 'Applied Only By Business Rule',
					align: 'center',
					display: false,
					type: 'bool',
				},
				{
					value: 'templateId',
					text: 'Template Name',
					align: 'left',
					display: false,
					type: 'reference',
					referenceType: 'ProductOfferingTemplate',
					referenceRepositoryName: 'repoProductOfferingTemplate',
					sortable: false,
					link: true,
				},
				{
					value: 'productFamilyId',
					text: 'Product Family',
					align: 'left',
					type: 'reference',
					referenceType: 'ProductFamily',
					referenceRepositoryName: 'repoProductFamily',
					display: false,
				},
				{
					value: 'productOfferingChargingType',
					text: 'Charging Type',
					type: 'list',
					listName: 'ProductOfferingChargingType',
					align: 'left',
					display: false,
				},
				{
					value: 'extendedParameters',
					text: 'Extended Parameters',
					type: 'json',
					align: 'left',
					display: false,
				},
				{
					value: 'tags',
					text: 'Tags',
					align: 'left',
					type: 'tags',
					display: true,
				},
				{
					value: 'eliminatedFrom',
					text: 'Eliminated From',
					type: 'datetime',
					align: 'left',
					display: false,
				},
				{
					value: 'archivedFrom',
					text: 'Archived From',
					type: 'datetime',
					align: 'left',
					display: false,
				},
				/* {
					value: 'duration',
					text: 'Duration',
					type: 'number',
					align: 'left',
					display: false,
				},
				{
					value: 'durationUnits',
					text: 'Duration Units',
					type: 'list',
					listName: 'chargePeriodUnitType',
					align: 'left',
					display: false,
				}, */
				{
					value: 'appliedBusinessBarringSpecId',
					text: 'Applied Business Barring',
					type: 'reference',
					referenceName: 'businessBarringSpecification',
					referenceRepositoryName: 'repoBusinessBarringSpecification',
					referenceType: 'BusinessBarringSpecification',
					align: 'left',
					link: true,
					display: false,
				},
			],
		},
		headersProductOfferingSimple: {
			enableServerPagination: false,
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
					linkRouteName: 'product-offering',
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'isActive',
					text: 'Active',
					align: 'center',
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
					value: 'eligibilityConditionId',
					text: 'Eligibility Condition',
					align: 'left',
					display: true,
					type: 'reference',
					referenceRepositoryName: 'repoEligibilityCondition',
					referenceType: 'EligibilityCondition',
					link: true,
					linkRouteName: 'eligibility-condition',
				},
				{
					value: 'tangibleProductId',
					text: 'Tangible Product Id',
					display: false,
					align: 'left',
					type: 'text',
					hideInFilter: true,
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'skuId',
					text: 'SKU Id',
					align: 'center',
					type: 'text',
					display: false,
				},
				{
					value: 'weight',
					text: 'Weight',
					align: 'center',
					type: 'number',
					isInlineEdit: true,
					vee: 'min_value:0',
					display: false,
				},
				{
					value: 'defaultDisplayOrder',
					text: 'Default Display Order',
					align: 'center',
					type: 'number',
					isInlineEdit: true,
					display: false,
					vee: 'min_value:0',
				},
				{
					value: 'billingName',
					text: 'Billing Name',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'isBundleOnly',
					text: 'Bundle Only',
					align: 'center',
					display: false,
					type: 'bool',
				},
				{
					value: 'isAppliedByBusinessRule',
					text: 'Applied Only By Business Rule',
					align: 'center',
					display: false,
					type: 'bool',
				},
				{
					value: 'templateId',
					text: 'Template Name',
					align: 'left',
					display: false,
					type: 'reference',
					referenceType: 'ProductOfferingTemplate',
					referenceRepositoryName: 'repoProductOfferingTemplate',
					sortable: false,
				},
				{
					value: 'productFamilyId',
					text: 'Product Family',
					align: 'left',
					type: 'reference',
					referenceType: 'ProductFamily',
					referenceRepositoryName: 'repoProductFamily',
					display: false,
				},
				{
					value: 'productOfferingChargingType',
					text: 'Charging Type',
					type: 'list',
					listName: 'ProductOfferingChargingType',
					align: 'left',
					display: false,
				},
				{
					value: 'extendedParameters',
					text: 'Extended Parameters',
					type: 'json',
					align: 'left',
					display: false,
				},
				{
					value: 'tags',
					text: 'Tags',
					align: 'left',
					type: 'tags',
					display: true,
				},
				{
					value: 'eliminatedFrom',
					text: 'Eliminated From',
					type: 'datetime',
					align: 'left',
					display: false,
				},
				{
					value: 'archivedFrom',
					text: 'Archived From',
					type: 'datetime',
					align: 'left',
					display: false,
				},
				/* {
					value: 'duration',
					text: 'Duration',
					type: 'number',
					align: 'left',
					display: false,
				},
				{
					value: 'durationUnits',
					text: 'Duration Units',
					type: 'list',
					listName: 'chargePeriodUnitType',
					align: 'left',
					display: false,
				}, */
			],
		},
		headersProductOfferingInFamily: {
			enableExtendedParameters: true,
			enableLocalization: true,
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
					linkRouteName: 'product-offering',
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'isActive',
					text: 'Active',
					align: 'center',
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
					value: 'eligibilityConditionId',
					text: 'Eligibility Condition',
					align: 'left',
					display: true,
					type: 'reference',
					referenceRepositoryName: 'repoEligibilityCondition',
					referenceType: 'EligibilityCondition',
					link: true,
					linkRouteName: 'eligibility-condition',
				},
				{
					value: 'tangibleProductId',
					text: 'Tangible Product Id',
					display: false,
					align: 'left',
					type: 'text',
					hideInFilter: true,
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'skuId',
					text: 'SKU Id',
					align: 'center',
					type: 'number',
					display: false,
				},
				{
					value: 'weight',
					text: 'Weight',
					align: 'center',
					type: 'number',
					isInlineEdit: true,
					vee: 'min_value:0',
					display: false,
				},
				{
					value: 'defaultDisplayOrder',
					text: 'Default Display Order',
					align: 'center',
					type: 'number',
					isInlineEdit: true,
					display: false,
					vee: 'min_value:0',
				},
				{
					value: 'billingName',
					text: 'Billing Name',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'isBundleOnly',
					text: 'Bundle Only',
					align: 'center',
					display: false,
					type: 'bool',
				},
				{
					value: 'isAppliedByBusinessRule',
					text: 'Applied Only By Business Rule',
					align: 'center',
					display: false,
					type: 'bool',
				},
				{
					value: 'templateId',
					text: 'Template Name',
					align: 'left',
					display: false,
					type: 'reference',
					referenceType: 'ProductOfferingTemplate',
					referenceRepositoryName: 'repoProductOfferingTemplate',
					sortable: false,
				},
				{
					value: 'productFamilyId',
					text: 'Product Family',
					align: 'left',
					type: 'reference',
					referenceType: 'ProductFamily',
					referenceRepositoryName: 'repoProductFamily',
					display: false,
				},
				{
					value: 'productOfferingChargingType',
					text: 'Charging Type',
					type: 'list',
					listName: 'ProductOfferingChargingType',
					align: 'left',
					display: false,
				},
				{
					value: 'extendedParameters',
					text: 'Extended Parameters',
					type: 'json',
					align: 'left',
					display: false,
				},
				{
					value: 'tags',
					text: 'Tags',
					align: 'left',
					type: 'tags',
					display: true,
				},
				{
					value: 'eliminatedFrom',
					text: 'Eliminated From',
					type: 'datetime',
					align: 'left',
					display: false,
				},
				{
					value: 'archivedFrom',
					text: 'Archived From',
					type: 'datetime',
					align: 'left',
					display: false,
				},
			],
		},
		headersProductOfferingAllowance: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'name',
				text: 'Name',
				type: 'text',
				align: 'left',
				display: true,
				link: true,
			},
			{
				value: 'externalEventTypeId',
				text: 'External Event Type',
				type: 'reference',
				referenceRepositoryName: 'repoExternalRatingEventType',
				referenceType: 'ExternalRatingEventType',
				align: 'left',
				display: true,
			},
			{
				value: 'externalEventTypeAttributeId',
				text: 'External Event Type Attribute',
				type: 'reference',
				referenceRepositoryName: 'repoExternalRatingEventTypeAttribute',
				referenceType: 'ExternalRatingEventTypeAttribute',
				align: 'left',
				display: true,
				hideInFilter: true,
			},
			{
				value: 'aggregationLevel',
				text: 'Aggregation Level',
				type: 'list',
				listName: 'AllowanceAggregationLevel',
				align: 'left',
				display: true,
			},
			{
				value: 'currencyId',
				text: 'Currency',
				type: 'reference',
				referenceType: 'Currency',
				referenceRepositoryName: 'repoCurrency',
				align: 'left',
				link: true,
				display: false,
			},
			{
				value: 'isOneTime',
				text: 'Is One Time',
				type: 'bool',
				align: 'left',
				display: true,
			},
			{
				value: 'amount',
				text: 'Amount',
				type: 'number',
				align: 'left',
				display: true,
			},
		],
	},
	entityListConfiguration: {
		listProductOffering: {
			defaultLimit: 10,
			query: {
				entityQuery: 'productOffering',
				entityHeaders: 'headersProductOffering',
				hasParent: false,
				children: [
					{
						entityQuery: 'productOfferingTemplate',
						entityHeaders: 'headersProductOfferingTemplate',
						entityHeadersPrefix: 'Template',
						showFields: ['isSaleableStandAlone'],
						filterFields: [
							'isActive',
							'isSaleableStandAlone',
							'isTangible',
							'isLocationRequired',
							'isProductWithSaleType',
							'isOneTimeOffering',
						],
						hasParent: false,
						children: [
							{
								entityQuery: 'legalProductType',
								entityHeaders: 'headersLegalProductType',
								entityHeadersPrefix: 'Legal Product Type',
								showFields: ['name'],
								filterFields: ['name'],
								hasParent: false,
							},
							{
								entityQuery: 'productSpecification',
								entityHeaders: 'headersProductSpecification',
								entityHeadersPrefix: 'Product Specification',
								showFields: [],
								filterFields: ['name'],
								hasParent: false,
							},
							{
								entityQuery: 'productOfferingTemplateToBillingSpecification',
								entityHeadersPrefix: 'Billing Specification',
								showFields: [],
								filterFields: ['billingSpecificationId'],
								hasParent: false,
								multiple: true,
								entityIdKey: 'billingSpecificationId',
								entityStoreName: 'billingProductSpecifications',
								entityField: true,
								link: true,
								//linkRouteName: 'billing-product-specification',
							},
						],
					},
					{
						entityQuery: 'tangibleProduct',
						entityHeaders: 'headersTangibleProduct',
						entityHeadersPrefix: 'Tangible Product',
						showFields: ['name'],
						filterFields: ['name'],
						hasParent: false,
					},
				],
			},
		},
		listProductOfferingPriceShortSummary: {
			query: {
				entityQuery: 'productOffering',
				entityHeaders: 'headersProductOffering',
				entityHeadersPrefix: 'Product Offering',
				showFields: ['name'],
				filterFields: ['name', 'availableFrom', 'availableTo'],
				hasParent: false,
				children: [
					{
						entityQuery: 'prodOfferingPriceChargeKey',
						entityHeaders: 'headersProdOfferingPriceChargeKey',
						entityHeadersPrefix: 'Price Key',
						showFields: ['isDefault'],
						filterFields: ['isBase', 'isDefault', 'currencyId'],
						hasParent: false,
						children: [
							{
								entityQuery: 'prodOfferingPriceChargeItem',
								entityHeaders: 'headersProdOfferingPriceChargeItem',
								entityHeadersPrefix: 'Price Item',
								showFields: ['amount'],
								filterFields: ['amount', 'isOverridable', 'isNoCharge'],
								hasParent: false,
							},
							{
								entityQuery: 'prodOfferingPriceSpecification',
								entityHeaders: 'headersProdOfferingPriceSpecification',
								entityHeadersPrefix: 'Price Specification',
								showFields: ['name'],
								filterFields: ['name'],
								hasParent: false,
							},
						],
					},
				],
			},
		},
	},
	entityTreeHeaders: {
		treeProductOffering: {
			injectedFieldsPrefix: 'originalEntity',
			headers: [
				{
					value: 'name',
					text: 'Name',
					type: 'text',
					link: true,
					align: 'left',
					display: true,
					expander: true,
					displayLinkType: true,
				},
				{
					value: 'level',
					text: 'Level',
					type: 'text',
					align: 'left',
					display: true,
				},
				{
					value: 'id',
					text: 'Id',
					type: 'text',
					display: false,
				},
				{
					value: 'characteristicDetails',
					text: 'Characteristic Details',
					type: 'text',
					display: true,
					align: 'left',
				},
				{
					value: 'relationDetails',
					text: 'Relation Details',
					type: 'text',
					display: true,
					align: 'left',
				},
				{
					value: 'templateDetails',
					text: 'Template Details',
					type: 'text',
					display: true,
					treeEntityType: 'ProductOffering',
				},
			],
		},
	},
};
