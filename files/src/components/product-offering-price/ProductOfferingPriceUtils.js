export const getCurrentPriceItem = function (priceItems = [], priceKeyId, momentInstance) {
	let moment = momentInstance;
	let currentDateTime = moment(new Date()).unix();
	let temp = priceItems
		.filter((el) => el['priceKeyId'] === priceKeyId)
		.find((el) => {
			let fromDateTime = moment(el['appliedFrom']).unix();
			let toDateTime = el['appliedTo'] ? moment(el['appliedTo']).unix() + 24 * 3600 - 1 : null;
			if (toDateTime) {
				if (currentDateTime >= fromDateTime && currentDateTime <= toDateTime) {
					return true;
				}
			} else if (currentDateTime >= fromDateTime) {
				return true;
			}
			return false;
		});

	if (temp) {
		return [temp];
	} else {
		return [];
	}
};

export const getSortedPriceItems = function (priceItems = [], priceKeyId, momentInstance) {
	let moment = momentInstance;

	return priceItems
		.filter((el) => el['priceKeyId'] === priceKeyId)
		.sort((a, b) => {
			let aToDateTime = a['appliedTo'] ? moment(a['appliedTo']).unix() : null;
			let bToDateTime = b['appliedTo'] ? moment(b['appliedTo']).unix() : null;

			return aToDateTime > bToDateTime ? -1 : 1;
		});
};

export const getSortedPriceCompositesTree = function (tree = [], momentInstance) {
	let moment = momentInstance;

	return tree.sort((a, b) => {
		let aToDateTime = a['data']['appliedFrom'] ? moment(a['data']['appliedFrom']).unix() : null;
		let bToDateTime = b['data']['appliedFrom'] ? moment(b['data']['appliedFrom']).unix() : null;

		return aToDateTime > bToDateTime ? 1 : -1;
	});
};

export const getLatestPriceItem = function (priceItems = [], priceKeyId, momentInstance) {
	let tempOpenPriceItem = priceItems
		.filter((el) => el['priceKeyId'] === priceKeyId)
		.find((el) => !el['appliedTo']);

	if (tempOpenPriceItem) {
		return tempOpenPriceItem;
	}

	let temp;
	temp = getSortedPriceItems(priceItems, priceKeyId, momentInstance);

	return temp[temp.length - 1];
};

export const getCurrentPriceComposite = function (priceComposites = [], momentInstance) {
	let moment = momentInstance;
	let currentDateTime = moment(new Date()).unix();

	let result = priceComposites
		.filter((el) => {
			let fromDateTime = moment(el['appliedFrom']).unix();
			return currentDateTime >= fromDateTime;
		})
		.sort((a, b) => {
			let aToDateTime = a['appliedTo'] ? moment(a['appliedTo']).unix() : null;
			let bToDateTime = b['appliedTo'] ? moment(b['appliedTo']).unix() : null;

			return aToDateTime > bToDateTime ? -1 : 1;
		});

	return result ? result[result.length - 1] : null;
};

export const getPriceCompositeDetails = function (priceCompositeDetails = [], field) {
	return priceCompositeDetails.find((el) => el.chargeType === chargeTypeMap[field]);
};

export const getPriceAmountSuffix = function (recurringChargeType) {
	switch (recurringChargeType) {
		case 'MONTHLY_CHARGE':
			return '/mo';
		case 'DAILY_CHARGE':
			return '/d';
		case 'QUARTERLY_CHARGE':
			return '/q';
		case 'YEARLY_CHARGE':
			return '/an';
		default:
			return '';
	}
};

export const priceAmountsDefinitionList = [
	{
		value: 'recurringAmount',
		amountTypeValue: 'recurringAmountType',
		labelLocalizationKey: 'app.label.RECURRING_CHARGE',
	},
	{
		value: 'suspensionRecurringAmount',
		amountTypeValue: 'suspensionRecurringAmountType',
		labelLocalizationKey: 'app.label.SUSPEND_RECURRING_CHARGE',
	},
	{
		value: 'activationAmount',
		amountTypeValue: 'activationAmountType',
		labelLocalizationKey: 'app.label.ACTIVATION_FEE',
	},
	{
		value: 'deactivationAmount',
		amountTypeValue: 'deactivationAmountType',
		labelLocalizationKey: 'app.label.DEACTIVATION_FEE',
	},
	{
		value: 'suspensionAmount',
		amountTypeValue: 'suspensionAmountType',
		labelLocalizationKey: 'app.label.SUSPEND_FEE',
	},
	{
		value: 'reactivationAmount',
		amountTypeValue: 'reactivationAmountType',
		labelLocalizationKey: 'app.label.REACTIVATE_FEE',
	},
];

export const chargeTypeMap = {
	activationAmount: 'ACTIVATION_FEE',
	deactivationAmount: 'DEACTIVATION_FEE',
	suspensionAmount: 'SUSPEND_FEE',
	reactivationAmount: 'REACTIVATE_FEE',
	recurringAmount: 'RECURRING_CHARGE',
	suspensionRecurringAmount: 'SUSPEND_RECURRENT_CHARGE',
};

export const chargeTypeRequiresSuffix = ['recurringAmount', 'suspensionRecurringAmount'];
