export default {
	entityForms: {
		formAssociation: {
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
									value: 'associationTypeId',
									text: 'Association Type',
									type: 'reference',
									referenceRepositoryName: 'repoAssociationType',
									referenceType: 'AssociationType',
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
									value: 'fromType',
									text: 'From Type',
									type: 'radio',
									referenceGroupSelector: true,
									referenceGroup: 'fromType',
									referenceGroupSelectorValue: 'fromId',
									values: [
										{
											value: 'ProductOffering',
											text: 'Product Offering',
										},
										{
											value: 'TangibleProduct',
											text: 'Tangible Product',
										},
									],
									defaultValue: 'ProductOffering',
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
									value: 'fromId',
									text: 'Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									pickTypeFrom: 'fromType',
									referenceName: 'productOffering',
									linkRouteName: 'product-offering',
									referenceGroup: 'fromType',
									referenceGroupItem: 'ProductOffering',
									link: true,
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
									value: 'fromId',
									text: 'Tangible Product',
									type: 'reference',
									referenceRepositoryName: 'repoTangibleProduct',
									referenceType: 'TangibleProduct',
									referenceName: 'tangibleProduct',
									linkRouteName: 'tangible-product',
									pickTypeFrom: 'fromType',
									referenceGroup: 'fromType',
									referenceGroupItem: 'TangibleProduct',
									link: true,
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
									value: 'toType',
									text: 'To Type',
									type: 'radio',
									referenceGroupSelector: true,
									referenceGroup: 'toType',
									referenceGroupSelectorValue: 'toId',
									values: [
										{
											value: 'ProductOffering',
											text: 'Product Offering',
										},
										{
											value: 'TangibleProduct',
											text: 'Tangible Product',
										},
									],
									defaultValue: 'ProductOffering',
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
									value: 'toId',
									text: 'Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									pickTypeFrom: 'toType',
									referenceName: 'productOffering',
									linkRouteName: 'product-offering',
									referenceGroup: 'toType',
									referenceGroupItem: 'ProductOffering',
									link: true,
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
									value: 'toId',
									text: 'Tangible Product',
									type: 'reference',
									referenceRepositoryName: 'repoTangibleProduct',
									referenceType: 'TangibleProduct',
									referenceName: 'tangibleProduct',
									linkRouteName: 'tangible-product',
									pickTypeFrom: 'toType',
									referenceGroup: 'toType',
									referenceGroupItem: 'TangibleProduct',
									link: true,
									vee: 'required',
								},
							],
						},
					],
				},
			],
		},
		formAssociationType: {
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
									link: true,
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
									value: 'isTwoWayAssociation',
									text: 'Two Way Association',
									type: 'checkbox',
									defaultValue: false,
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
		formSubAssociation: {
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
									value: 'parentAssociationReferenceType',
									text: 'Parent Type',
									type: 'list',
									listName: 'AssociationEntityType',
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
									value: 'associationDirection',
									text: 'Direction',
									type: 'custom',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'associationTypeId',
									text: 'Association Type',
									type: 'reference',
									referenceRepositoryName: 'repoAssociationType',
									referenceType: 'AssociationType',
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
									value: 'associationReferenceType',
									text: 'Type',
									type: 'radio',
									referenceGroupSelector: true,
									referenceGroup: 'associationReferenceType',
									referenceGroupSelectorValue: 'entityId',
									values: [
										{
											value: 'ProductOffering',
											text: 'Product Offering',
										},
										{
											value: 'TangibleProduct',
											text: 'Tangible Product',
										},
									],
									defaultValue: 'ProductOffering',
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
									value: 'typeId',
									text: 'Product Offering',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									pickTypeFrom: 'associationReferenceType',
									referenceName: 'productOffering',
									linkRouteName: 'product-offering',
									referenceGroup: 'associationReferenceType',
									referenceGroupItem: 'ProductOffering',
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
									value: 'typeId',
									text: 'Tangible Product',
									type: 'reference',
									referenceRepositoryName: 'repoTangibleProduct',
									referenceType: 'TangibleProduct',
									referenceName: 'tangibleProduct',
									linkRouteName: 'tangible-product',
									pickTypeFrom: 'associationReferenceType',
									referenceGroup: 'associationReferenceType',
									referenceGroupItem: 'TangibleProduct',
									link: true,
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
	},
	entityTableHeaders: {
		headersAssociation: {
			enableExtendedParameters: true,
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'fromType',
					text: 'From Type',
					align: 'left',
					type: 'list',
					listName: 'AssociationEntityType',
					display: true,
				},
				{
					value: 'fromId',
					text: 'From',
					align: 'left',
					type: 'reference',
					referenceRepositoryName: 'repoEntity',
					linkTypeOverrideFromEntityField: 'entityType',
					link: true,
					display: true,
				},
				{
					value: 'toType',
					text: 'To Type',
					align: 'left',
					type: 'list',
					listName: 'AssociationEntityType',
					display: true,
				},
				{
					value: 'toId',
					text: 'To',
					align: 'left',
					type: 'reference',
					referenceRepositoryName: 'repoEntity',
					linkTypeOverrideFromEntityField: 'entityType',
					link: true,
					display: true,
				},
				{
					value: 'associationType.name',
					text: 'Association Type',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'associationType.isTwoWayAssociation',
					text: 'Two Way Association',
					align: 'left',
					type: 'bool',
					display: true,
				},
			],
		},
		headersAssociationType: {
			enableExtendedParameters: true,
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
					linkRouteName: 'association-type',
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
					value: 'isTwoWayAssociation',
					text: 'Two Way Association',
					type: 'bool',
					align: 'left',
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
	},
};
