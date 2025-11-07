export default {
	entityForms: {
		formBusinessBarringSpecification: {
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
									editableIfActive: true,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'technicalBarringSpecificationIds',
									text: 'Technical Barring Specifications',
									type: 'reference',
									referenceRepositoryName: 'repoProductTechnicalBarringSpecification',
									referenceType: 'ProductTechnicalBarringSpecification',
									multiple: true,
									editableIfActive: true,
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formLegalProductType: {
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
									value: 'tangibleProductSaleTypeIds',
									text: 'Sale Types',
									type: 'reference',
									referenceType: 'TangibleProductSaleType',
									referenceRepositoryName: 'repoTangibleProductSaleType',
									multiple: true,
								},
							],
						},
					],
				},
				{
					collapse: true,
					title: 'Detailed Description',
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
		formProductOfferingTemplate: {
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
									vee: 'required|min:5',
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
									value: 'productOfferingPriceDetailsId',
									text: 'Price Details',
									type: 'reference',
									referenceName: 'priceDetails',
									referenceRepositoryName: 'repoProdOfferingPriceDetails',
									referenceType: 'ProdOfferingPriceDetails',
									notEditable: false,
									filterExpression: 'priceDetailsType=="PRODUCT_OFFERING"',
									referenceCreation: {
										enabled: true,
										form: 'formProdOfferingPriceDetails',
										repository: 'repoProdOfferingPriceDetails',
										title: 'New Price Details',
										field: 'productOfferingPriceDetailsId',
										referenceType: 'ProdOfferingPriceDetails',
										defaultValue: { priceDetailsType: 'PRODUCT_OFFERING' },
									},
								},
							],
						},
						{
							formFields: [
								{
									value: 'productSpecificationId',
									text: 'Product Specification',
									type: 'reference',
									referenceRepositoryName: 'repoProductSpecification',
									referenceType: 'ProductSpecification',
									notEditable: false,
									linkRouteName: 'product-specification',
									link: true,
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
									disableIfSubModule: 'billing',
								},
							],
						},
						{
							formFields: [
								{
									value: 'installmentDetailsId',
									text: 'Installment Details',
									type: 'reference',
									referenceType: 'InstallmentDetails',
									referenceRepositoryName: 'repoInstallmentDetails',
									notEditable: false,
									referenceCreation: {
										enabled: true,
										form: 'formInstallmentDetails',
										repository: 'repoInstallmentDetails',
										title: 'New Installment Details',
										field: 'installmentDetailsId',
										referenceType: 'InstallmentDetails',
									},
									disableIf: 'isOneTimeOffering == false',
									nullifyIf: 'isOneTimeOffering == false',
									hideIf: 'isOneTimeOffering == false',
								},
							],
						},
						/*	{

							formFields: [
								{
									value: 'billingSpecificationId',
									text: 'Billing Specification (@Deprecated)',
									type: 'reference',
									referenceName: 'billingProductSpecification',
									referenceRepositoryName: 'repoBillingSpecification',
									notEditable: false,
								},
							],
						},*/
					],
				},
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'isSaleableStandAlone',
									text: 'Saleable Standalone',
									type: 'checkbox',
									defaultValue: false,
									notEditable: false,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isOneTimeOffering',
									text: 'One Time Offering',
									type: 'checkbox',
									defaultValue: false,
								},
							],
						},
						{
							formFields: [
								{
									value: 'isProductWithSaleType',
									text: 'Product With Sale Type',
									type: 'checkbox',
									defaultValue: false,
									disableIf: 'isOneTimeOffering == false',
									nullifyIf: 'isOneTimeOffering == false',
									hideIf: 'isOneTimeOffering == false',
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
									value: 'isTangible',
									text: 'Tangible Product',
									type: 'checkbox',
									defaultValue: false,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isLocationRequired',
									text: 'Location Required',
									type: 'checkbox',
									defaultValue: false,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isPOIgnoreTemplateTransition',
									text: 'Non Up-/Downgradable',
									type: 'checkbox',
									defaultValue: false,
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
									value: 'isEventGenerating',
									text: 'Event Generating',
									type: 'checkbox',
									defaultValue: false,
									disableIf: 'isOneTimeOffering == true',
									nullifyIf: 'isOneTimeOffering == true',
									hideIf: 'isOneTimeOffering == true',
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
					title: 'Advanced - Pricing',
					collapse: true,
					formRowCols: [
						{
							formFields: [
								{
									value: 'isExternalPricing',
									text: 'External Pricing',
									type: 'checkbox',
									defaultValue: false,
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
								},
							],
						},
					],
				},
			],
		},
		formProductOfferingTemplateToBillingSpecification: {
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
									value: 'productOfferingTemplateId',
									text: 'Product Offering Template',
									type: 'reference',
									referenceRepositoryName: 'repoProductOfferingTemplate',
									referenceType: 'ProductOfferingTemplate',
									referenceName: 'productOfferingTemplate',
									alwaysDisabled: true,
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
									value: 'tangibleProductSaleTypeId',
									text: 'Sale Type',
									type: 'custom',
									storeReferenceName: 'tangibleProductSaleTypes', // todo custom
									referenceType: 'TangibleProductSaleType',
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
									value: 'billingSpecificationId',
									text: 'Billing Specification',
									type: 'custom',
									notEditable: false,
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formProductOfferingTemplateCopy: {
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
									text: 'New Name',
									type: 'text-input',
									vee: 'required|min:5',
								},
							],
						},
						{
							formFields: [
								{
									value: 'displayName',
									text: 'New Display Name',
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
									value: 'legalProductTypeId',
									text: 'New Legal Product Type',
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
							formFields: [
								{
									value: 'productSpecificationId',
									text: 'New Product Specification',
									type: 'reference',
									referenceRepositoryName: 'repoProductSpecification',
									referenceType: 'ProductSpecification',
									notEditable: false,
									linkRouteName: 'product-specification',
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
									value: 'productOfferingPriceDetailsId',
									text: 'New Price Details',
									type: 'reference',
									referenceName: 'priceDetails',
									referenceRepositoryName: 'repoProdOfferingPriceDetails',
									referenceType: 'ProdOfferingPriceDetails',
									notEditable: false,
									filterExpression: 'priceDetailsType=="PRODUCT_OFFERING"',
									referenceCreation: {
										enabled: true,
										form: 'formProdOfferingPriceDetails',
										repository: 'repoProdOfferingPriceDetails',
										title: 'New Price Details',
										field: 'productOfferingPriceDetailsId',
										referenceType: 'ProdOfferingPriceDetails',
										defaultValue: { priceDetailsType: 'PRODUCT_OFFERING' },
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
									value: 'isSaleableStandAlone',
									text: 'Saleable Standalone',
									type: 'checkbox',
									defaultValue: false,
									notEditable: false,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isOneTimeOffering',
									text: 'One Time Offering',
									type: 'checkbox',
									defaultValue: false,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isProductWithSaleType',
									text: 'Product With Sale Type',
									type: 'checkbox',
									defaultValue: false,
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
									value: 'isTangible',
									text: 'Tangible Product',
									type: 'checkbox',
									defaultValue: false,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isLocationRequired',
									text: 'Location Required',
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
									listName: 'ProductOfferingTemplateCopyOptions',
									array: true,
									multiple: true,
									selectAll: true,
								},
							],
						},
					],
				},
			],
		},
		formProductOfferingTemplateAllowedBarring: {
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
									value: 'productOfferingTemplateId',
									text: 'Template',
									type: 'reference',
									referenceName: 'productOfferingTemplate',
									referenceRepositoryName: 'repoProductOfferingTemplate',
									referenceType: 'ProductOfferingTemplate',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'businessBarringSpecId',
									text: 'Business Barring Specification',
									type: 'reference',
									referenceName: 'businessBarringSpecification',
									referenceRepositoryName: 'repoBusinessBarringSpecification',
									referenceType: 'BusinessBarringSpecification',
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
		headersBusinessBarringSpecification: {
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
					type: 'text',
					link: true,
					linkRouteName: 'barring-specification',
					align: 'left',
					display: true,
				},
				{
					value: 'technicalBarringSpecificationIds',
					text: 'Technical Barring Specifications',
					type: 'reference',
					referenceRepositoryName: 'repoProductTechnicalBarringSpecification',
					multiple: true,
					align: 'left',
					display: true,
				},
			],
		},
		headersLegalProductType: {
			enableLocalization: true,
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
					linkRouteName: 'legal-product-type',
				},
				{
					value: 'displayName',
					text: 'Display Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'tangibleProductSaleTypeIds',
					text: 'Sale Types',
					type: 'reference',
					referenceType: 'TangibleProductSaleType',
					referenceRepositoryName: 'repoTangibleProductSaleType',
					multiple: true,
					display: true,
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					type: 'text',
					display: false,
				},
			],
		},
		headersProductOfferingTemplate: {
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
					linkRouteName: 'product-offering-template',
				},
				{
					value: 'displayName',
					text: 'Display Name',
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
					value: 'installmentDetailsId',
					text: 'Installment Details',
					type: 'reference',
					referenceType: 'InstallmentDetails',
					referenceRepositoryName: 'repoInstallmentDetails',
					align: 'left',
					display: true,
				},
				{
					value: 'isSaleableStandAlone',
					text: 'Saleable Standalone',
					align: 'center',
					display: true,
					type: 'bool',
				},
				{
					value: 'productSpecificationId',
					text: 'Product Specification',
					type: 'reference',
					align: 'left',
					display: true,
					referenceRepositoryName: 'repoProductSpecification',
					referenceType: 'ProductSpecification',
					link: true,
					linkRouteName: 'product-specification',
				},
				{
					value: 'legalProductTypeId',
					text: 'Legal Product Type',
					type: 'reference',
					referenceType: 'LegalProductType',
					referenceRepositoryName: 'repoLegalProductType',
					align: 'left',
					display: false,
					link: true,
					linkRouteName: 'legal-product-type',
				},
				{
					value: 'isProductWithSaleType',
					text: 'Product With Sale Type',
					type: 'bool',
					display: false,
					align: 'center',
				},
				{
					value: 'isOneTimeOffering',
					text: 'One Time Offering',
					type: 'bool',
					display: false,
					align: 'center',
				},
				{
					value: 'isLocationRequired',
					text: 'Location Required',
					type: 'bool',
					display: false,
					align: 'center',
				},
				{
					value: 'isTangible',
					text: 'Tangible Product',
					type: 'bool',
					display: false,
					align: 'center',
				},
				{
					value: 'isPOIgnoreTemplateTransition',
					text: 'Non Up-/Downgradable',
					type: 'bool',
					display: false,
					align: 'center',
				},
				{
					value: 'isEventGenerating',
					text: 'Event Generating',
					type: 'bool',
					display: false,
					align: 'center',
				},
			],
		},
		headersProductOfferingTemplateToBillingSpecification: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'billingSpecificationId',
				text: 'Billing Specification',
				type: 'reference',
				referenceType: 'BillingSpecification',
				referenceRepositoryName: 'repoBillingSpecification',
				link: true,
				linkRouteName: 'billing-product-specification',
				align: 'left',
				display: true,
			},
			{
				value: 'tangibleProductSaleTypeId',
				text: 'Sale Type',
				type: 'reference',
				referenceType: 'TangibleProductSaleType',
				referenceRepositoryName: 'repoTangibleProductSaleType',
				align: 'left',
				display: true,
			},
		],
		headersProductOfferingTemplateToBillingSpecificationSubSpec: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'productOfferingTemplateId',
				text: 'Template',
				type: 'reference',
				referenceType: 'ProductOfferingTemplate',
				referenceRepositoryName: 'repoProductOfferingTemplate',
				link: true,
				align: 'left',
				display: true,
			},
			{
				value: 'billingSpecificationId',
				text: 'Billing Specification',
				type: 'reference',
				referenceType: 'BillingSpecification',
				referenceRepositoryName: 'repoBillingSpecification',
				align: 'left',
				display: false,
			},
			{
				value: 'tangibleProductSaleTypeId',
				text: 'Sale Type',
				type: 'reference',
				referenceType: 'TangibleProductSaleType',
				referenceRepositoryName: 'repoTangibleProductSaleType',
				align: 'left',
				display: true,
			},
		],
		headersProductOfferingTemplateAllowedBarring: {
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'productOfferingTemplateId',
					text: 'Template',
					type: 'reference',
					referenceName: 'productOfferingTemplate',
					referenceRepositoryName: 'repoProductOfferingTemplate',
					referenceType: 'ProductOfferingTemplate',
					link: true,
					align: 'left',
					display: true,
					hideInFilter: true,
				},
				{
					value: 'businessBarringSpecId',
					text: 'Business Barring Specification',
					type: 'reference',
					referenceName: 'businessBarringSpecification',
					referenceRepositoryName: 'repoBusinessBarringSpecification',
					referenceType: 'BusinessBarringSpecification',
					link: true,
					align: 'left',
					display: true,
				},
			],
		},
	},
	entityTreeHeaders: {
		treeProductOfferingTemplate: {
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
			],
		},
	},
};
