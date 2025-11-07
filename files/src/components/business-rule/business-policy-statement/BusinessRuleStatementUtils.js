export const variableTypesListLocal = {
	PRODUCT_OFFERING: {
		type: 'reference',
		valueFormField: {
			type: 'reference',
			referenceName: 'productOfferingId',
			referenceRepositoryName: 'repoProductOffering',
			referenceType: 'ProductOffering',
			text: 'Product Offering',
			link: true,
		},
	},
	PRODUCT_OFFERING_TEMPLATE: {
		type: 'reference',
		valueFormField: {
			type: 'reference',
			referenceRepositoryName: 'repoProductOfferingTemplate',
			referenceType: 'ProductOfferingTemplate',
			text: 'Product Offering Template',
			link: true,
		},
	},
	HIERARCHICAL_CATEGORY: {
		type: 'reference',
		valueFormField: {
			type: 'reference',
			referenceRepositoryName: 'repoProductOfferingHierarchicalCategory',
			referenceType: 'ProductOfferingHierarchicalCategory',
			text: 'Hierarchical Category',
			link: true,
		},
		valueFormAdditionalFields: [
			{
				value: 'isIgnoreSubCategories',
				text: 'Ignore Sub Categories',
				type: 'checkbox',
				defaultValue: false,
			},
		],
	},
	PRODUCT_OFFERING_CATALOG: {
		type: 'reference',
		valueFormField: {
			type: 'reference',
			referenceRepositoryName: 'repoProductCatalog',
			referenceType: 'ProductCatalog',
			text: 'Product Catalog',
			link: true,
		},
		valueFormAdditionalFields: [
			{
				value: 'isIgnoreSubCategories',
				text: 'Ignore Sub Categories',
				type: 'checkbox',
				defaultValue: false,
			},
		],
	},
	PRODUCT_OFFERING_TECHNICAL_CATEGORY: {
		type: 'reference',
		valueFormField: {
			type: 'reference',
			referenceRepositoryName: 'repoProductOfferingTechnicalCategory',
			referenceType: 'ProductOfferingTechnicalCategory',
			text: 'Technical Category',
			link: true,
		},
		valueFormAdditionalFields: [
			{
				value: 'isIgnoreSubCategories',
				text: 'Ignore Sub Categories',
				type: 'checkbox',
				defaultValue: false,
			},
		],
	},
	PRODUCT_OFFERING_CHARACTERISTIC: {
		type: 'productOfferingCharacteristic',
		variableFormField: {
			type: 'reference',
			referenceRepositoryName: 'repoProductOfferingCharacteristic',
			referenceType: 'ProductOfferingCharacteristic',
			text: 'Product Offering Characteristic',
		},
		valueFormField: {
			type: 'reference',
			referenceRepositoryName: 'repoProductOfferingCharacteristicValue',
			referenceType: 'ProductOfferingCharacteristicValue',
			subResourceParentKey: 'variableRef',
			text: 'Characteristic Value',
		},
	},
	QUOTE_ATTRIBUTE: {
		type: 'keyValueWithoutContains',
		variableFormField: {
			type: 'list',
			listName: 'BusinessPolicyRuleStatementQuoteAttributes',
			text: 'Quote Attribute',
		},
	},
	QUOTE_EXTENDED_ATTRIBUTE: {
		type: 'keyValue',
		variableFormField: {
			type: 'list',
			listName: 'BusinessPolicyRuleStatementQuoteExtendedAttributes',
			text: 'Quote Extended Attribute',
		},
	},
	QUOTE_ITEM_ATTRIBUTE: {
		type: 'keyValueWithoutContains',
		variableFormField: {
			type: 'list',
			listName: 'BusinessPolicyRuleStatementQuoteItemAttributes',
			text: 'Quote Item Attribute',
		},
	},
	QUOTE_ITEM_EXTENDED_ATTRIBUTE: {
		type: 'keyValue',
		variableFormField: {
			type: 'list',
			listName: 'BusinessPolicyRuleStatementQuoteItemExtendedAttributes',
			text: 'Quote Item Extended Attribute',
		},
	},
	IBS_COUNTER: {
		variableFormField: {
			type: 'list',
			listName: 'BusinessPolicyRuleStatementIBSCounter',
			text: 'Install Base Counter',
		},
	},
	LOCATION_ITEM_EXTENDED_ATTRIBUTE: {
		type: 'keyValue',
		variableFormField: {
			type: 'list',
			listName: 'BusinessPolicyRuleStatementLocationItemExtendedAttributes',
			text: 'Location Item Extended Attribute',
		},
	},
};
export const valueListLocal = {
	reference: {
		equals: [
			{
				value: 'value.valueId',
				text: 'Value',
			},
		],
		notEquals: [
			{
				value: 'value.valueId',
				text: 'Value',
			},
		],
		in: [
			{
				value: 'value.valueIds',
				text: 'Values',
				multiple: true,
			},
		],
		notIn: [
			{
				value: 'value.valueIds',
				text: 'Values',
				multiple: true,
			},
		],
	},
	keyValue: {
		equals: [
			{
				type: 'text-input',
				value: 'value.value',
				text: 'Value',
			},
		],
		notEquals: [
			{
				type: 'text-input',
				value: 'value.value',
				text: 'Value',
			},
		],
		in: [
			{
				type: 'text-combo',
				value: 'value.values',
				text: 'Values',
				multiple: true,
			},
		],
		notIn: [
			{
				type: 'text-combo',
				value: 'value.values',
				text: 'Values',
				multiple: true,
			},
		],
		within: [
			{
				type: 'text-input',
				value: 'value.valueFrom',
				text: 'Values From',
				multiple: true,
			},
			{
				type: 'text-input',
				value: 'value.valueTo',
				text: 'Values To',
				multiple: true,
			},
		],
		notWithin: [
			{
				type: 'text-input',
				value: 'value.valueFrom',
				text: 'Values From',
				multiple: true,
			},
			{
				type: 'text-input',
				value: 'value.valueTo',
				text: 'Values To',
				multiple: true,
			},
		],
		contains: [
			{
				type: 'text-input',
				value: 'value.value',
				text: 'Value',
			},
		],
		empty: [],
		notEmpty: [],
	},
	keyValueWithoutContains: {
		equals: [
			{
				type: 'text-input',
				value: 'value.value',
				text: 'Value',
			},
		],
		notEquals: [
			{
				type: 'text-input',
				value: 'value.value',
				text: 'Value',
			},
		],
		in: [
			{
				type: 'text-combo',
				value: 'value.values',
				text: 'Values',
				multiple: true,
			},
		],
		notIn: [
			{
				type: 'text-combo',
				value: 'value.values',
				text: 'Values',
				multiple: true,
			},
		],
		within: [
			{
				type: 'text-input',
				value: 'value.valueFrom',
				text: 'Values From',
				multiple: true,
			},
			{
				type: 'text-input',
				value: 'value.valueTo',
				text: 'Values To',
				multiple: true,
			},
		],
		notWithin: [
			{
				type: 'text-input',
				value: 'value.valueFrom',
				text: 'Values From',
				multiple: true,
			},
			{
				type: 'text-input',
				value: 'value.valueTo',
				text: 'Values To',
				multiple: true,
			},
		],
		empty: [],
		notEmpty: [],
	},
	keyValueList: {
		equals: [
			{
				type: 'text-input',
				value: 'value.valueId',
				text: 'Value',
			},
		],
		notEquals: [
			{
				type: 'text-input',
				value: 'value.valueId',
				text: 'Value',
			},
		],
		in: [
			{
				type: 'text-input',
				value: 'value.valueIds',
				text: 'Values',
				multiple: true,
			},
		],
		notIn: [
			{
				type: 'text-input',
				value: 'value.valueIds',
				text: 'Values',
				multiple: true,
			},
		],
		contains: [
			{
				__disableEnrichment: true,
				type: 'text-input',
				value: 'value.value',
				text: 'Value',
			},
		],
	},
};
export const formTemplate = { formRows: [{ formRowCols: [{ formFields: [] }] }] };
export const productOfferingCharacteristicValueTypeToFieldType = {
	DECIMAL: 'number-input',
	TEXT: 'text-input',
	NUMBER: 'number-input',
	BOOLEAN: 'checkbox',
	DATE: 'date-input',
	DATE_TIME: 'dateTime-input',
	TIME: 'time-input',
};
export const productOfferingCharacteristicValueTypeToFieldTypeMultiple = {
	DECIMAL: 'number-combo',
	TEXT: 'text-combo',
	NUMBER: 'number-combo',
	BOOLEAN: 'custom',
	DATE: 'custom',
	DATE_TIME: 'custom',
	TIME: 'custom',
};
export const productOfferingCharacteristicValueTypeToOperator = {
	ANY_LIST: ['equals', 'notEquals', 'in', 'notIn', 'contains', 'empty', 'notEmpty'],
	TEXT: ['equals', 'notEquals', 'in', 'notIn', 'contains', 'empty', 'notEmpty'],
	DECIMAL: ['equals', 'notEquals', 'within', 'notWithin', 'in', 'notIn', 'empty', 'notEmpty'],
	NUMBER: ['equals', 'notEquals', 'within', 'notWithin', 'in', 'notIn', 'empty', 'notEmpty'],
	BOOLEAN: ['equals', 'empty', 'notEmpty'],
	DATE: ['equals', 'notEquals', 'within', 'notWithin', 'empty', 'notEmpty'],
	DATE_TIME: ['within', 'notWithin'],
	TIME: ['within', 'notWithin'],
};

export const getAvailableOperators = function (variableType, variableRef, store) {
	let result = store.getters['dictionary/getDictionaryListValues'](
		'businessPolicyStatementOperator'
	);

	if (valueListLocal?.[variableTypesListLocal[variableType]?.type]) {
		let filterItems = Object.keys(valueListLocal?.[variableTypesListLocal[variableType].type]);
		result = result.filter((el) => filterItems.includes(el.value));
	} else {
		if (variableType === 'PRODUCT_OFFERING_CHARACTERISTIC') {
			let variableDataType = store.getters['catalog/getStoreReferenceValue'](
				'ProductOfferingCharacteristic',
				variableRef
			)?.['valueType'];
			let variableIsList = store.getters['catalog/getStoreReferenceValue'](
				'ProductOfferingCharacteristic',
				variableRef
			)?.['isList'];

			if (variableIsList) {
				result = result.filter((el) =>
					productOfferingCharacteristicValueTypeToOperator.ANY_LIST.includes(el.value)
				);
			} else {
				if (variableDataType) {
					result = result.filter((el) =>
						productOfferingCharacteristicValueTypeToOperator[variableDataType].includes(el.value)
					);
				}
			}

			window.$log.debug('Char data type:', variableDataType, 'is list:', variableIsList);
		}
	}

	return result;
};
