export default {
	entityForms: {
		formBillingProductFamily: {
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
							formFields: [
								{
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									pickFromName: true,
								},
							],
						},
					],
				},
				/* {
                    name: 'Row 2 (ExternalId)',
                    formRowCols: [
                        {
                            name: 'Col 1',
                            formFields: [
                                {
                                    value: 'externalId',
                                    text: 'External Id',
                                    type: 'text-input',
                                },
                            ],
                        },
                    ],
				},*/
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'productFamilyType',
									text: 'Product Family Type',
									type: 'list',
									listName: 'BillingProductFamilyType',
									defaultValue: 'PRODUCT',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'billStyleIds',
									text: 'Bill Styles',
									type: 'list',
									listName: 'BillStyle',
									array: true,
									multiple: true,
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
								},
							],
						},
					],
				},
			],
		},
		formBillingSpecification: {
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
							formFields: [
								{
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									pickFromName: true,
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
									value: 'billingProductFamilyId',
									text: 'Billing Product Family',
									type: 'reference',
									referenceRepositoryName: 'repoBillingProductFamily',
									referenceType: 'BillingProductFamily',
									referenceName: 'billingProductFamily',
									vee: 'mandatoryIfValueIsNot:@billingProductType,SUBSCRIPTION',
									disableIf: 'billingProductType == SUBSCRIPTION',
									nullifyIf: 'billingProductType == SUBSCRIPTION',
								},
							],
						},
						{
							formFields: [
								{
									value: 'externalRatingEventTypeIds',
									text: 'External Event Types',
									type: 'reference',
									referenceType: 'ExternalRatingEventType',
									referenceRepositoryName: 'repoExternalRatingEventType',
									array: true,
									multiple: true,
									disableIf:
										'billingProductType == ONE_TIME_CHARGE || billingProductType == SUBSCRIPTION',
									nullifyIf:
										'billingProductType == ONE_TIME_CHARGE || billingProductType == SUBSCRIPTION',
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
									value: 'billingProductType',
									text: 'Billing Product Type',
									type: 'list',
									listName: 'BillingSpecificationType',
									defaultValue: 'PRODUCT_TYPE_STANDARD',
									notEditable: true,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'onNetMatchType',
									text: 'On Net Match Type',
									type: 'list',
									listName: 'BillingProductOnNetMatchType',
									vee: 'required',
									defaultValue: 'ON_NET_MATCH_TYPE_NONE',
									disableIf:
										'billingProductType == ONE_TIME_CHARGE || billingProductType == SUBSCRIPTION',
									nullifyIf:
										'billingProductType == ONE_TIME_CHARGE || billingProductType == SUBSCRIPTION',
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
									value: 'legalProductTypeId',
									text: 'Legal Product Type',
									type: 'reference',
									referenceType: 'LegalProductType',
									referenceRepositoryName: 'repoLegalProductType',
									notEditable: false,
									vee: 'required',
									linkRouteName: 'legal-product-type',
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
									value: 'offlineManaged',
									text: 'Offline Managed',
									type: 'checkbox',
									vee: 'required',
									defaultValue: false,
									disableIf: 'billingProductType == ONE_TIME_CHARGE',
									nullifyIf: 'billingProductType == ONE_TIME_CHARGE',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isParametric',
									text: 'Parametric',
									type: 'checkbox',
									vee: 'required',
									defaultValue: false,
									disableIf: 'billingProductType == ONE_TIME_CHARGE',
									nullifyIf: 'billingProductType == ONE_TIME_CHARGE',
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
									value: 'productUnitPluralName',
									text: 'Product Unit Plural Name',
									type: 'text-input',
									disableIf: 'isParametric == false || billingProductType == ONE_TIME_CHARGE',
									nullifyIf: 'isParametric == false || billingProductType == ONE_TIME_CHARGE',
									vee: 'mandatoryIfTrue:@isParametric',
								},
							],
						},
						{
							formFields: [
								{
									value: 'productUnitSingularName',
									text: 'Product Unit Singular Name',
									type: 'text-input',
									disableIf: 'isParametric == false || billingProductType == ONE_TIME_CHARGE',
									nullifyIf: 'isParametric == false || billingProductType == ONE_TIME_CHARGE',
									vee: 'mandatoryIfTrue:@isParametric',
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
									value: 'pseudoEventTypeId',
									text: 'Pseudo Event Type Id',
									type: 'text-input',
									hideOnCreate: true,
									notEditable: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'instanceAttributeId',
									text: 'Instance Attribute',
									type: 'text-input',
									alwaysDisabled: true,
									hideOnCreate: true,
								},
							],
						},
					],
				},
				{
					title: 'Installments',
					alwaysExpanded: true,
					hideIfEmpty: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'isInstallmentBillingSpecification',
									text: 'Is an Installment Billing Specification',
									type: 'checkbox',
									vee: 'required',
									defaultValue: false,
									disableIf: 'billingProductType != ONE_TIME_CHARGE',
									nullifyIf: 'billingProductType != ONE_TIME_CHARGE',
									hideIf: 'billingProductType != ONE_TIME_CHARGE',
								},
							],
						},
						{
							formFields: [
								{
									value: 'installmentBillingSpecificationId',
									text: 'Installment Billing Specification',
									type: 'reference',
									referenceName: 'billingProductSpecification',
									referenceRepositoryName: 'repoBillingSpecification',
									referenceType: 'BillingSpecification',
									filterExpression: 'isInstallmentBillingSpecification==true',
									link: true,
									disableIf:
										'isInstallmentBillingSpecification == true || billingProductType != ONE_TIME_CHARGE',
									nullifyIf:
										'isInstallmentBillingSpecification == true || billingProductType != ONE_TIME_CHARGE',
									hideIf: 'billingProductType != ONE_TIME_CHARGE',
								},
							],
						},
					],
				},
				{
					collapse: false,
					hidden: false,
					formRowCols: [
						{
							formFields: [
								{
									value: 'periodBetweenInstallmentsUnits',
									text: 'Period Between Installments Units',
									type: 'list',
									listName: 'chargePeriodUnitBillingInstallmentsType',
									//vee: 'mandatoryIfTrue:@isInstallmentBillingSpecification',
									vee: 'mandatoryIfValueIsNot:@installmentBillingSpecificationId,null',
									disableIf:
										'isInstallmentBillingSpecification == true || billingProductType != ONE_TIME_CHARGE',
									nullifyIf:
										'isInstallmentBillingSpecification == true || billingProductType != ONE_TIME_CHARGE',
									hideIf: 'billingProductType != ONE_TIME_CHARGE',
								},
							],
						},
						{
							formFields: [
								{
									value: 'periodBetweenInstallments',
									text: 'Period Between Installments',
									type: 'number-input',
									/*	alwaysDisabled: true,
									defaultValue: 1,*/
									vee: 'mandatoryIfValueIs:@isInstallmentBillingSpecification,false|min_value:1|max_value:1',
									disableIf:
										'isInstallmentBillingSpecification == true || billingProductType != ONE_TIME_CHARGE',
									nullifyIf:
										'isInstallmentBillingSpecification == true || billingProductType != ONE_TIME_CHARGE',
									hideIf: 'billingProductType != ONE_TIME_CHARGE',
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
									value: 'installmentReverseAdjustmentRevenueCodeId',
									text: 'Installment Reverse Adjustment Revenue Code',
									type: 'reference',
									referenceType: 'RevenueCode',
									referenceRepositoryName: 'repoRevenueCode',
									filterExpression: 'taxOnly==false',
									link: true,
									vee: 'mandatoryIfValueIsNot:@installmentBillingSpecificationId,null',
									disableIf:
										'isInstallmentBillingSpecification == true || billingProductType != ONE_TIME_CHARGE',
									nullifyIf:
										'isInstallmentBillingSpecification == true || billingProductType != ONE_TIME_CHARGE',
									hideIf: 'billingProductType != ONE_TIME_CHARGE',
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
								},
							],
						},
					],
				},
			],
		},
		formBillingSpecificationCharacteristic: {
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
						{
							formFields: [
								{
									value: 'billingSpecificationId',
									text: 'Billing Specification',
									type: 'reference',
									referenceRepositoryName: 'repoBillingSpecification',
									referenceType: 'BillingSpecification',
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
							formFields: [
								{
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									pickFromName: true,
								},
							],
						},
					],
				},
				{
					formRowCols: [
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
									value: 'attributeClass',
									text: 'Billing Attribute Class',
									type: 'list',
									listName: 'BillingAttributeClass',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'attributeUnits',
									text: 'Billing Attribute Units',
									type: 'list',
									listName: 'BillingAttributeUnitsOfMeasure',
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
									value: 'isMandatory',
									text: 'Mandatory',
									type: 'checkbox',
									vee: 'required',
									defaultValue: false,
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
								},
							],
						},
					],
				},
			],
		},
		formBillingSpecificationRelation: {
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
							formFields: [
								{
									value: 'displayName',
									text: 'Display Name',
									type: 'text-input',
									pickFromName: true,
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
									value: 'childBillingSpecificationId',
									text: 'Child Billing Specification',
									type: 'reference',
									referenceName: 'billingProductSpecification',
									referenceRepositoryName: 'repoBillingSpecification',
									referenceType: 'BillingSpecification',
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
					title: 'Detailed Description',
					collapse: true,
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
	},
	entityTableHeaders: {
		headersBillingProductFamily: [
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
			},
			{
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				display: true,
			},
			{
				value: 'productFamilyType',
				text: 'Product Family Type',
				type: 'list',
				listName: 'BillingProductFamilyType',
				align: 'left',
				display: true,
			},
			{
				value: 'billStyleIds',
				text: 'Bill Styles',
				type: 'list',
				multiple: true,
				listName: 'BillStyle',
				align: 'left',
				display: true,
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: false,
			},
		],
		headersBillingSpecification: [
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
				type: 'text',
				display: true,
				link: true,
				linkRouteName: 'billing-product-specification',
			},
			{
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				display: true,
			},
			{
				value: 'billingProductFamilyId',
				text: 'Billing Product Family',
				align: 'left',
				type: 'reference',
				referenceType: 'BillingProductFamily',
				referenceRepositoryName: 'repoBillingProductFamily',
				display: true,
			},
			{
				value: 'externalRatingEventTypeIds',
				text: 'External Event Types',
				align: 'left',
				display: true,
				type: 'reference',
				referenceType: 'ExternalRatingEventType',
				referenceRepositoryName: 'repoExternalRatingEventType',
				multiple: true,
			},
			{
				value: 'billingProductType',
				text: 'Billing Product Type',
				align: 'left',
				type: 'list',
				listName: 'BillingSpecificationType',
				display: true,
			},
			{
				value: 'onNetMatchType',
				text: 'On Net Match Type',
				type: 'list',
				listName: 'BillingProductOnNetMatchType',
				align: 'left',
				display: true,
			},
			{
				value: 'legalProductTypeId',
				text: 'Legal Product Type',
				type: 'reference',
				referenceType: 'LegalProductType',
				referenceRepositoryName: 'repoLegalProductType',
				align: 'left',
				display: true,
				link: true,
				linkRouteName: 'legal-product-type',
			},
			{
				value: 'offlineManaged',
				text: 'Offline Managed',
				type: 'bool',
				align: 'left',
				display: false,
			},
			{
				value: 'isParametric',
				text: 'Parametric',
				type: 'bool',
				align: 'left',
				display: false,
			},
			{
				value: 'isRealtimeOtcTaxable',
				text: 'Real Time OTC Taxable',
				type: 'checkbox',
				align: 'left',
				display: false,
			},
			{
				value: 'productUnitPluralName',
				text: 'Product Unit Plural Name',
				type: 'text',
				align: 'left',
				display: false,
			},
			{
				value: 'productUnitSingularName',
				text: 'Product Unit Singular Name',
				type: 'text',
				align: 'left',
				display: false,
			},
			{
				value: 'pseudoEventTypeId',
				text: 'Pseudo Event Type Id',
				type: 'text',
				align: 'left',
				display: false,
				hideInFilter: true,
			},
			{
				value: 'instanceAttributeId',
				text: 'Instance Attribute',
				type: 'text',
				align: 'left',
				display: false,
			},
			{
				value: 'periodBetweenInstallmentsUnits',
				text: 'Period Between Installments Units',
				align: 'left',
				display: false,
				type: 'list',
				listName: 'chargePeriodUnitType',
			},
			{
				value: 'periodBetweenInstallments',
				text: 'Period Between Installments',
				align: 'left',
				display: false,
			},
			{
				value: 'isInstallmentBillingSpecification',
				text: 'Is an Installment Billing Specification',
				type: 'bool',
				align: 'left',
				display: false,
			},
			{
				value: 'installmentBillingSpecificationId',
				text: 'Installment Billing Specification',
				type: 'reference',
				referenceName: 'billingProductSpecification',
				referenceRepositoryName: 'repoBillingSpecification',
				referenceType: 'BillingSpecification',
				link: true,
				align: 'left',
				display: false,
			},
			{
				value: 'installmentReverseAdjustmentRevenueCodeId',
				text: 'Installment Reverse Adjustment Revenue Code',
				type: 'reference',
				referenceType: 'RevenueCode',
				referenceRepositoryName: 'repoRevenueCode',
				link: true,
				align: 'left',
				display: false,
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: false,
			},
		],
		headersBillingSpecificationCharacteristic: [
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
			},
			{
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				display: true,
			},
			{
				value: 'attributeClass',
				text: 'Billing Attribute Class',
				type: 'list',
				listName: 'BillingAttributeClass',
				align: 'left',
				display: true,
			},
			{
				value: 'attributeUnits',
				text: 'Billing Attribute Units',
				type: 'list',
				listName: 'BillingAttributeUnitsOfMeasure',
				align: 'left',
				display: true,
			},
			{
				value: 'isMandatory',
				text: 'Mandatory',
				type: 'bool',
				align: 'left',
				display: true,
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: false,
			},
		],
		headersBillingSpecificationRelation: [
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
			},
			{
				value: 'displayName',
				text: 'Display Name',
				align: 'left',
				display: true,
			},
			{
				value: 'childBillingSpecificationId',
				text: 'Child Billing Specification',
				type: 'reference',
				referenceType: 'BillingSpecification',
				referenceRepositoryName: 'repoBillingSpecification',
				align: 'left',
				display: true,
			},
			{
				value: 'description',
				text: 'Description',
				align: 'left',
				display: false,
			},
		],
	},
};
