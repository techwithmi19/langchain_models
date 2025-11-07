export default {
	entityForms: {
		formExtendedEntitySpec: {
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
								{
									value: 'name',
									text: 'Name',
									type: 'text-input',
									vee: 'required|alpha|textIsStartCase',
									link: true,
									tooltipMessageCode: 'formExtendedEntitySpec.name',
								},
								{
									value: 'longDisplayName',
									text: 'Long Name',
									type: 'text-input',
									vee: 'required',
								},
								{
									value: 'shortDisplayName',
									text: 'Short Name',
									type: 'text-input',
								},
								{
									value: 'routeName',
									text: 'Route',
									type: 'text-input',
								},
								{
									value: 'properties',
									text: 'Properties',
									type: 'collection',
									collectionFields: {
										formRows: [
											{
												formRowCols: [
													{
														formFields: [
															{
																value: 'name',
																text: 'Name',
																type: 'text-input',
																vee: 'required|alpha',
																tooltipMessageCode: 'formExtendedEntitySpec.propertyName',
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
															},
														],
													},
													{
														formFields: [
															{
																value: 'dataType',
																text: 'Data Type',
																type: 'list',
																vee: 'required',
																listName: 'ExtendedEntitySpecPropertyDataType',
															},
														],
													},
												],
											},
										],
									},
								},
							],
						},
					],
				},
			],
		},
		formExtendedEntity: {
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
								{
									value: 'name',
									text: 'Name',
									type: 'text',
									link: true,
									vee: 'required',
								},
								{
									value: 'type',
									text: 'Type',
									type: 'custom',
									link: true,
									vee: 'required',
									disableIf: '__ACTION__ == edit',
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
									value: 'referenceType',
									text: 'Reference Type',
									type: 'text-input',
									hidden: true,
								},
								{
									value: 'referenceId',
									text: 'Reference',
									type: 'dynamic-reference',
									referenceTypeFieldValue: 'referenceType',
									link: true,
									values: [
										{
											value: 'ProductOfferingCharacteristic',
											text: 'Characteristic',
										},
										{
											value: 'ProductOffering',
											text: 'Product Offering',
										},
									],
								},
							],
						},
					],
				},
				{
					name: 'extended',
					type: 'custom',
					formRowCols: [
						{
							formFields: [
								{
									value: 'extendedParameters',
									text: 'Properties',
									type: 'custom',
								},
							],
						},
					],
				},
			],
		},
	},
	entityTableHeaders: {
		headersExtendedEntitySpec: {
			enableServerPagination: false,
			headers: [
				{
					value: 'id',
					text: 'Id',
					display: false,
				},
				{
					value: 'name',
					text: 'Name',
					align: 'left',
					type: 'text',
					display: true,
					link: true,
				},
				{
					value: 'longDisplayName',
					text: 'Long Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'shortDisplayName',
					text: 'Short Name',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'routeName',
					text: 'Route',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'properties',
					text: 'Properties',
					align: 'left',
					type: 'collection',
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
				{
					value: 'deletedTimestamp',
					text: 'Deleted Timestamp',
					align: 'left',
					type: 'datetime',
					display: false,
				},
				{
					value: 'createdUser',
					text: 'Created by',
					align: 'left',
					display: false,
					sortable: false,
				},
				{
					value: 'createdUserId',
					text: 'Created by user id',
					align: 'left',
					display: false,
					sortable: false,
				},
				{
					value: 'updatedUser',
					text: 'Updated by',
					align: 'left',
					display: false,
					sortable: false,
				},
				{
					value: 'updatedUserId',
					text: 'Updated by user id',
					align: 'left',
					display: false,
					sortable: false,
				},
				{
					value: 'deletedUser',
					text: 'Deleted by',
					align: 'left',
					display: false,
					sortable: false,
				},
				{
					value: 'deletedUserId',
					text: 'Deleted by user id',
					align: 'left',
					display: false,
					sortable: false,
				},
			],
		},
		headersExtendedEntity: {
			enableServerPagination: true,
			headers: [
				{
					value: 'id',
					text: 'Id',
					display: false,
				},
				{
					value: 'name',
					text: 'Name',
					align: 'left',
					type: 'text',
					display: true,
					link: true,
					linkTypeOverride: 'ExtendedEntity',
				},
				{
					value: 'type',
					text: 'Type',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'referenceType',
					text: 'Reference Type',
					align: 'left',
					type: 'text',
					display: true,
					hideInFilter: true,
				},
				{
					value: 'referenceId',
					text: 'Reference Item',
					align: 'left',
					type: 'custom',
					filterType: 'reference',
					filterRepositories: [
						{
							name: 'repoProductOfferingCharacteristic',
							label: 'Characteristic',
						},
						{
							name: 'repoProductOffering',
							label: 'Product Offering',
						},
					],
					display: true,
				},
				{
					value: 'extendedParameters',
					text: 'Properties',
					align: 'left',
					type: 'extendedParameters',
					display: true,
				},
			],
		},
	},
};
