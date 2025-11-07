export default {
	entityForms: {
		formTopLevelOffering: {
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
					],
				},
				{
					formRowCols: [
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
									value: 'isDefault',
									text: 'Default',
									type: 'checkbox',
									defaultValue: false,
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
		formTLOConfiguration: {
			formRows: [
				{
					formRowCols: [
						{
							formFields: [
								{
									value: 'name',
									text: 'TLO Name',
									type: 'text-input',
									vee: 'required',
								},
								{
									value: 'availableFrom',
									text: 'Available From',
									type: 'date',
									vee: 'required',
								},
								{
									value: 'compatibleBanOfferId',
									text: 'Compatible BAN Offer ID',
									type: 'text-input',
									vee: 'required',
								},
								{
									value: 'defaultOffering',
									text: 'Default Offering',
									type: 'checkbox',
									vee: 'required',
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
								},
								{
									value: 'availableTo',
									text: 'Available To',
									type: 'date',
									vee: 'required',
								},
								{
									value: 'partners',
									text: 'Link to Partner',
									type: 'custom',
									vee: 'required',
								},
								{
									value: 'simBankOfferId',
									text: 'SIM Bank Offer ID',
									type: 'text-input',
									vee: 'required',
								},
								{
									value: 'wizardPricePlans',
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
									value: 'automaticSimBankTransition',
									text: 'Automatic SIM Bank Transition ',
									type: 'checkbox',
								},
								{
									value: 'moveToSimBankAfterDays',
									text: 'Move to SIM Bank After, Days',
									type: 'text-input',
									vee: 'required',
								},
								{
									value: 'restrictedUpgradedTo',
									text: 'Can be Upgrade to',
									type: 'custom',
									vee: 'required',
								},
								{
									value: 'description',
									text: 'TLO Description',
									type: 'text-input',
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
		headersTopLevelOffering: {
			enableServerPagination: true,
			headers: [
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
					link: true,
					type: 'text',
				},
				{
					value: 'partners',
					text: 'Partner',
					align: 'left',
					display: true,
					type: 'object',
					multiple: true,
					link: true,
				},
				{
					value: 'pricePlans',
					text: 'Price Plan',
					align: 'left',
					display: true,
					type: 'object',
					multiple: true,
					link: true,
				},
				{
					value: 'availableFrom',
					text: 'Available From',
					align: 'left',
					type: 'datetime',
					display: true,
					width: '108px',
				},
				{
					value: 'availableTo',
					text: 'Available To',
					align: 'left',
					type: 'datetime',
					display: true,
					width: '108px',
				},
				{
					value: 'brand',
					text: 'Brand',
					align: 'left',
					type: 'text',
					display: true,
				},
				{
					value: 'status',
					text: 'Status',
					align: 'left',
					display: true,
					type: 'color-status',
					listName: 'OfferingStatusDictionary',
					filterType: 'list',
					width: '135px',
				},
				{
					value: 'description',
					text: 'Description',
					align: 'left',
					display: false,
					type: 'text',
				},
				{
					value: 'categories',
					text: 'Category',
					align: 'left',
					type: 'object',
					multiple: true,
					display: false,
				},
				{
					value: 'simBankOfferId',
					text: 'SIM Bank Name',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'simBankWPSId',
					text: 'SIM Bank WPS ID',
					align: 'left',
					type: 'text',
					display: false,
				},
				{
					value: 'moveToSimBankAfterDays',
					text: 'Move to SIM Bank After, Days',
					align: 'left',
					type: 'number',
					display: false,
				},
				{
					value: 'canUpgradedTo',
					text: 'Can be Upgrade to',
					type: 'object',
					multiple: true,
					align: 'left',
					display: false,
				},
				{
					value: 'partnerFacing',
					text: 'Is Partner Facing?',
					type: 'bool',
					align: 'left',
					display: false,
				},
				{
					value: 'compatibleBanOfferId',
					text: 'Compatible BAN Offer ID',
					type: 'text',
					align: 'left',
					display: false,
				},
				{
					value: 'poolOfferType',
					text: 'Pool Offer Type',
					type: 'list',
					listName: 'PoolOfferTypeDictionary',
					align: 'left',
					display: false,
				},
			],
		},
		headersTopLevelOfferingCharacteristics: {
			headers: [
				{
					value: 'id',
					text: 'Id',
					align: 'left',
					display: false,
				},
				{
					value: 'name',
					text: 'Next Level Entity',
					align: 'left',
					display: true,
					type: 'custom',
				},
				{
					value: 'offeringCharacteristic.typeOfValue',
					text: 'Characteristic Type',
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
					text: 'Possible Values',
					align: 'left',
					display: true,
					type: 'custom',
				},
				{
					value: 'defaultValue',
					text: 'Default Value',
					align: 'left',
					display: true,
					type: 'text',
				},
				{
					value: 'mandatory',
					text: 'Mandatory',
					align: 'left',
					display: true,
					type: 'bool',
				},
				{
					value: 'modifiable',
					text: 'Modifiable',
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
				{
					value: 'defaultOverrides',
					text: 'Override',
					align: 'left',
					display: true,
					type: 'bool',
				},
			],
		},
	},
};
