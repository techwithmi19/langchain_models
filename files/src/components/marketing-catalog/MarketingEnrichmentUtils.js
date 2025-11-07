import cloneDeep from 'lodash-es/cloneDeep';

export function mapEnrichmentComponentSpecAttributeToFormField(attr) {
	let tempType;
	let attribute = cloneDeep(attr);

	if (attribute['enrichmentAttrSpec'] === 'TEXT') {
		tempType = 'localized-text-input';
	} else if (attribute['enrichmentAttrSpec'] === 'TEXT_AREA') {
		tempType = 'localized-text-description';
	} else if (attribute['enrichmentAttrSpec'] === 'NUMBER') {
		tempType = 'number-input';
	} else if (attribute['enrichmentAttrSpec'] === 'IMAGE') {
		tempType = 'image';
	} else if (attribute['enrichmentAttrSpec'] === 'URL') {
		tempType = 'url';
	} else if (attribute['enrichmentAttrSpec'] === 'LIST') {
		tempType = 'localized-list';
	}

	let newFieldConfig = {
		value: attribute.id,
		text: attribute.name,
		type: tempType,
		listName: ['list', 'localized-list'].includes(tempType)
			? attribute['enrichmentAttrListName']
			: null,
		enrichmentAttribute: attribute,
	};

	return newFieldConfig;
}

export const MarketingEnrichmentLocalizedTypes = ['TEXT', 'TEXT_AREA', 'IMAGE', 'URL'];
