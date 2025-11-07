export default {
	entityForms: {
		formProductSpecification: {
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
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'specificationType',
									text: 'Specification Type',
									type: 'list',
									listName: 'ProductSpecificationType',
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
									value: 'specificationMajorVersion',
									text: 'Specification Major Version',
									type: 'number-input',
									hideOnCreate: true,
									notEditable: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'specificationMinorVersion',
									text: 'Specification Minor Version',
									type: 'text-input',
									hideOnCreate: true,
									notEditable: true,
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
									value: 'specificationVersion',
									text: 'Specification Version',
									type: 'number-input',
									hideOnCreate: true,
									notEditable: true,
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
									value: 'applicableTechnicalBarringSpecificationIds',
									text: 'Technical Barring Specifications',
									type: 'reference',
									referenceName: 'productTechnicalBarringSpecification',
									referenceRepositoryName: 'repoProductTechnicalBarringSpecification',
									referenceType: 'ProductTechnicalBarringSpecification',
									multiple: true,
									editableIfActive: true,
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
									editableIfActive: true,
								},
							],
						},
					],
				},
			],
		},
		formProductSpecificationRelation: {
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
									value: 'parentProductSpecId',
									text: 'Parent Product Specification',
									type: 'reference',
									referenceRepositoryName: 'repoProductSpecification',
									referenceType: 'ProductSpecification',
									vee: 'required',
									notEditable: true,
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
									value: 'childProductSpecId',
									text: 'Child Product Specification',
									type: 'reference',
									referenceRepositoryName: 'repoProductSpecification',
									referenceType: 'ProductSpecification',
									vee: 'required',
									notEditable: true,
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
									value: 'relationType',
									text: 'Relation Type',
									type: 'list',
									listName: 'ProductSpecificationRelationType',
									defaultValue: 'hierarchy',
									vee: 'required',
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
									editableIfActive: true,
								},
							],
						},
					],
				},
			],
		},
		formProductCharacteristicSpecification: {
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
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'valueType',
									text: 'Value Type',
									type: 'list',
									listName: 'ProductCharacteristicSpecificationValueType',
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
									value: 'behavior',
									text: 'Behavior',
									type: 'list',
									listName: 'ProductSpecificationCharacteristicBehaviorType',
									defaultValue: 'default',
									editableIfActive: true,
									notClearable: true,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'cardinalityMin',
									text: 'Cardinality Min',
									type: 'number-input',
									vee: 'min_value:0',
								},
							],
						},
					],
				},
				{
					formRowCols: [
						/*	{
              name: 'Col 1',
              formFields: [
                {
                  value: 'characteristicSpecExternalId',
                  text: 'Product Specification Characteristic External Id',
                  type: 'text-input',
                  editableIfActive: true,
                },
              ],
            },*/
						{
							formFields: [
								{
									value: 'regex',
									text: 'Regex',
									type: 'text-input',
								},
							],
						},
					],
				},
			],
		},
		formProductSpecificationCharUse: {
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
									value: 'productSpecId',
									text: 'Product Specification',
									type: 'reference',
									referenceRepositoryName: 'repoProductSpecification',
									referenceType: 'ProductSpecification',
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
									pickNameFromReference: 'productCharSpecId',
									pickNameFromReferenceType: 'reference',
									pickNameFromReferenceField: 'productCharSpecId',
								},
							],
						},
						{
							formFields: [
								{
									value: 'regex',
									text: 'Regex',
									type: 'text-input',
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
									value: 'productCharSpecId',
									text: 'Product Characteristic Specification',
									notEditable: true,
									type: 'reference',
									referenceRepositoryName: 'repoProductCharacteristicSpecification',
									referenceType: 'ProductCharacteristicSpecification',
									referenceName: 'productSpecificationCharacteristic',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'cardinalityMin',
									text: 'Cardinality Min',
									type: 'number-input',
									vee: 'min_value:0',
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
									value: 'extensible',
									text: 'Extensible',
									type: 'checkbox',
									defaultValue: false,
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
		formProductTechnicalBarringSpecification: {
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
									value: 'barringCode',
									text: 'Barring Code',
									type: 'list',
									listName: 'ProductTechnicalBarringSpecificationBarringCode',
									vee: 'required',
									editableIfActive: true,
								},
							],
						},
						{
							formFields: [
								{
									value: 'barringType',
									text: 'Barring Type',
									type: 'list',
									listName: 'TechnicalBarringSpecType',
									vee: 'required',
									editableIfActive: true,
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersProductSpecification: {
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
					linkRouteName: 'product-specification',
				},
				{
					value: 'specificationType',
					text: 'Specification Type',
					type: 'list',
					listName: 'ProductSpecificationType',
					align: 'left',
					display: true,
				},
				{
					value: 'specificationMajorVersion',
					text: 'Specification Major Version',
					align: 'left',
					display: true,
					type: 'number',
				},
				{
					value: 'specificationMinorVersion',
					text: 'Specification Minor Version',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'specificationVersion',
					text: 'Specification Version',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'applicableTechnicalBarringSpecificationIds',
					text: 'Technical Barring Specifications',
					type: 'reference',
					referenceName: 'productTechnicalBarringSpecification',
					referenceRepositoryName: 'repoProductTechnicalBarringSpecification',
					referenceType: 'ProductTechnicalBarringSpecification',
					multiple: true,
					align: 'left',
					display: true,
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					display: false,
					type: 'text',
				},
			],
		},
		headersProductCharacteristicSpecification: {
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
					type: 'text',
					link: true,
					linkRouteName: 'product-characteristic-specification',
					display: true,
				},
				{
					value: 'behavior',
					text: 'Behavior',
					type: 'list',
					listName: 'ProductSpecificationCharacteristicBehaviorType',
					align: 'left',
					display: true,
				},
				{
					value: 'valueType',
					text: 'Value Type',
					type: 'list',
					listName: 'ProductCharacteristicSpecificationValueType',
					align: 'left',
					display: true,
				},
				{
					value: 'cardinalityMin',
					text: 'Cardinality Min',
					type: 'number',
					align: 'left',
					display: true,
				},
				{
					value: 'regex',
					text: 'Regex',
					type: 'text',
					align: 'left',
					display: true,
				},
				/*			{
            value: 'characteristicSpecExternalId',
            text: 'Product Specification Characteristic External Id',
            align: 'left',
            display: false,
            type: 'text',
          },*/
			],
		},
		headersProductSpecificationCharUse: [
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
				display: false,
			},
			{
				value: 'productCharSpecId',
				text: 'Product Characteristic Specification',
				align: 'left',
				type: 'reference',
				referenceRepositoryName: 'repoProductCharacteristicSpecification',
				referenceType: 'ProductCharacteristicSpecification',
				display: true,
			},
			{
				value: 'productSpecId',
				text: 'Product Specification Id',
				align: 'left',
				display: false,
			},
			{
				value: 'cardinalityMin',
				text: 'Cardinality Min',
				type: 'number',
				align: 'left',
				display: true,
			},
			{
				value: 'regex',
				text: 'Regex',
				type: 'text',
				align: 'left',
				display: true,
			},
			{
				value: 'extensible',
				text: 'Extensible',
				type: 'bool',
				align: 'left',
				display: true,
			},
		],
		headersProductSpecificationRelation: [
			{
				value: 'id',
				text: 'Id',
				align: 'left',
				display: false,
			},
			{
				value: 'parentProductSpecId',
				text: 'Parent Product Specification Id',
				align: 'left',
				type: 'text',
				display: false,
			},
			{
				value: 'childProductSpecId',
				text: 'Child Product Specification',
				align: 'left',
				type: 'reference',
				referenceRepositoryName: 'repoProductSpecification',
				referenceType: 'ProductSpecification',
				display: true,
				link: true,
			},
			{
				value: 'relationType',
				text: 'Relation Type',
				align: 'left',
				type: 'list',
				listName: 'ProductSpecificationRelationType',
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
		headersProductTechnicalBarringSpecification: {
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
					align: 'left',
					display: true,
				},
				{
					value: 'barringCode',
					text: 'Barring Code',
					type: 'list',
					listName: 'ProductTechnicalBarringSpecificationBarringCode',
					align: 'left',
					display: true,
				},
				{
					value: 'barringType',
					text: 'Barring Type',
					type: 'list',
					listName: 'TechnicalBarringSpecType',
					align: 'left',
					display: true,
				},
			],
		},
	},
};
