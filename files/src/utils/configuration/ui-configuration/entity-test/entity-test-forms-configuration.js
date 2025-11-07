export default {
	entityForms: {
		formEntityTest: {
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
				// {
				// 	formRowCols: [
				// 		{
				// 			formFields: [
				// 				{
				// 					value: 'entityId',
				// 					text: 'Entity',
				// 					type: 'custom',
				// 					notEditable: true,
				// 					vee: 'required',
				// 				},
				// 			],
				// 		},
				// 		{
				// 			formFields: [
				// 				{
				// 					value: 'entityType',
				// 					text: 'Entity Type',
				// 					type: 'list',
				// 					listName: 'entityTestEntityType',
				// 					defaultValue: 'ProductOffering',
				// 					alwaysDisabled: true,
				// 					notEditable: true,
				// 					vee: 'required',
				// 				},
				// 			],
				// 		},
				// 	],
				// },
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'entityType',
									text: 'Entity type',
									type: 'toggle',
									notEditable: true,
									referenceGroupSelector: true,
									referenceGroup: 'entityType',
									referenceGroupSelectorValue: 'entityId',
									values: [
										{
											value: 'ProductOffering',
											text: 'Product Offering',
										},
										{
											value: 'SoftBundledOffering',
											text: 'Bundle',
										},
										{
											value: 'BusinessPolicyRule',
											text: 'Business Rule',
										},
										{
											value: 'Promotion',
											text: 'Promotion',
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
									value: 'entityId',
									text: 'Product Offering',
									type: 'reference',
									notEditable: true,
									referenceRepositoryName: 'repoProductOffering',
									referenceType: 'ProductOffering',
									pickTypeFrom: 'entityType',
									referenceName: 'productOffering',
									linkRouteName: 'product-offering',
									referenceGroup: 'entityType',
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
									value: 'entityId',
									text: 'Bundle',
									type: 'reference',
									notEditable: true,
									referenceRepositoryName: 'repoSoftBundledOffering',
									referenceType: 'SoftBundledOffering',
									pickTypeFrom: 'entityType',
									linkRouteName: 'soft-bundled-offering',
									referenceGroup: 'entityType',
									referenceGroupItem: 'SoftBundledOffering',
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
									value: 'entityId',
									text: 'Business Rule',
									type: 'reference',
									notEditable: true,
									referenceRepositoryName: 'repoBusinessPolicyRule',
									referenceType: 'BusinessPolicyRule',
									pickTypeFrom: 'entityType',
									linkRouteName: 'business-rule',
									referenceGroup: 'entityType',
									referenceGroupItem: 'BusinessPolicyRule',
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
									value: 'entityId',
									text: 'Promotion',
									type: 'reference',
									notEditable: true,
									referenceRepositoryName: 'repoPromotion',
									referenceType: 'Promotion',
									pickTypeFrom: 'entityType',
									linkRouteName: 'promotion',
									referenceGroup: 'entityType',
									referenceGroupItem: 'Promotion',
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
									value: 'target',
									text: 'Target',
									type: 'text-input',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isTestMode',
									text: 'Enable Production Test',
									type: 'checkbox',
									defaultValue: false,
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
	},
	entityTableHeaders: {
		headersEntityTest: {
			enableExtendedParameters: false,
			enableServerPagination: true,
			headers: [
				{
					value: 'entityId',
					text: 'Entity',
					type: 'custom',
					align: 'left',
					display: true,
					sortable: false,
					filterType: 'reference',
					filterRepositories: [
						{
							name: 'repoProductOffering',
							label: 'Product Offering',
						},
						{
							name: 'repoPromotion',
							label: 'Promotion',
						},
						{
							name: 'repoBusinessPolicyRule',
							label: 'Business Rule',
						},
						{
							name: 'repoSoftBundledOffering',
							label: 'Bundle',
						},
					],
				},
				{
					value: 'entityType',
					text: 'Entity Type',
					type: 'list',
					listName: 'entityTestEntityType',
					align: 'left',
					display: true,
				},
				{
					value: 'target',
					text: 'Target',
					type: 'text',
					align: 'left',
					display: true,
				},
				{
					value: 'isTestMode',
					text: 'Production Test',
					type: 'bool',
					align: 'left',
					display: true,
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'createdTimestamp',
					text: 'Created Timestamp',
					align: 'left',
					type: 'datetime',
					display: false,
				},
				{
					value: 'updatedTimestamp',
					text: 'Updated Timestamp',
					align: 'left',
					type: 'datetime',
					display: false,
				},
			],
		},
	},
};
