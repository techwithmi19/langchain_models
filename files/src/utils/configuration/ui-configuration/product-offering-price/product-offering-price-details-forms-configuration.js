export default {
	entityForms: {
		formProdOfferingPriceDetails: {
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
									value: 'priceDetailsType',
									text: 'Price Details Type',
									type: 'list',
									listName: 'priceDetailsType',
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
									value: 'activationRule',
									text: 'Activation Rule',
									type: 'list',
									listName: 'ProductInstanceStatusTransitionRule',
									defaultValue: 'PRODUCT_STATUS_TRANSITION_RULE_MIDNIGHT_ON_TRANSITION_DAY',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'reactivationRule',
									text: 'Reactivation Rule',
									type: 'list',
									listName: 'ProductInstanceStatusTransitionRule',
									defaultValue: 'PRODUCT_STATUS_TRANSITION_RULE_MIDNIGHT_ON_TRANSITION_DAY',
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
									value: 'suspensionRule',
									text: 'Suspension Rule',
									type: 'list',
									listName: 'ProductInstanceStatusTransitionRule',
									defaultValue: 'PRODUCT_STATUS_TRANSITION_RULE_MIDNIGHT_ON_TRANSITION_DAY',
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'terminationRule',
									text: 'Termination Rule',
									type: 'list',
									listName: 'ProductInstanceStatusTransitionRule',
									defaultValue: 'PRODUCT_STATUS_TRANSITION_RULE_MIDNIGHT_ON_TRANSITION_DAY',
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
									value: 'isChargeProrated',
									text: 'Prorated',
									type: 'checkbox',
									defaultValue: false,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isChangeTrackedInProration',
									text: 'Change Tracked In Proration',
									type: 'checkbox',
									defaultValue: true,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isChargeInAdvance',
									text: 'Charge In Advance',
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
									value: 'isRefundable',
									text: 'Refundable',
									type: 'checkbox',
									defaultValue: false,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isChargeSynchronized',
									text: 'Charge Synchronized',
									type: 'checkbox',
									defaultValue: false,
									vee: 'required',
								},
							],
						},
						{
							formFields: [
								{
									value: 'isMarginalPrice',
									text: 'Marginal Price',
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
									value: 'isTaxInclusive',
									text: 'Tax Inclusive',
									type: 'checkbox',
									defaultValue: false,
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
			],
		},
	},
	entityTableHeaders: {
		headersProdOfferingPriceDetails: [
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
				value: 'isTaxInclusive',
				text: 'Tax Inclusive',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'priceDetailsType',
				text: 'Price Details Type',
				type: 'list',
				listName: 'priceDetailsType',
				align: 'left',
				display: true,
			},
			{
				value: 'activationRule',
				text: 'Activation Rule',
				align: 'left',
				type: 'list',
				listName: 'ProductInstanceStatusTransitionRule',
				display: true,
			},
			{
				value: 'reactivationRule',
				text: 'Reactivation Rule',
				align: 'left',
				type: 'list',
				listName: 'ProductInstanceStatusTransitionRule',
				display: true,
			},
			{
				value: 'suspensionRule',
				text: 'Suspension Rule',
				align: 'left',
				type: 'list',
				listName: 'ProductInstanceStatusTransitionRule',
				display: true,
			},
			{
				value: 'terminationRule',
				text: 'Termination Rule',
				align: 'left',
				type: 'list',
				listName: 'ProductInstanceStatusTransitionRule',
				display: true,
			},
			{
				value: 'isChargeProrated',
				text: 'Prorated',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'isChangeTrackedInProration',
				text: 'Change Tracked In Proration',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'isChargeInAdvance',
				text: 'Charge In Advance',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'isRefundable',
				text: 'Refundable',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'isChargeSynchronized',
				text: 'Charge Synchronized',
				align: 'left',
				display: true,
				type: 'bool',
			},
			{
				value: 'isMarginalPrice',
				text: 'Marginal Price',
				align: 'left',
				display: true,
				type: 'bool',
			},
		],
	},
};
