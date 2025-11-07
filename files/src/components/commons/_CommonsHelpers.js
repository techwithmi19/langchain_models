import { and, comparison, eq } from 'rsql-builder';
import get from 'lodash-es/get';
import isArray from 'lodash-es/isArray';
import { includesOnly } from '@/plugins/rsql-custom-operations';

export const EVR_VALUE_TYPES = [
	'id',
	'bool',
	'checkbox',
	'text',
	'text-input',
	'text-description',
	'number-input',
	'storeReference',
	'list',
	'time',
	'time-input',
	'date',
	'date-input',
	'dateTime',
	'dateTime-input',
	'datetime',
	'money',
	'percentage',
	'tags',
	'object',
	'json',
	'reference',
	'number',
	'map',
	'collection',
	'extendedParameters',
	'url',
	'jiraLink',
	'color-status',
];

export const EDT_IMMUTABLE_COLS_INJECT = [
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
		value: 'changeRequestId',
		text: 'Change Request',
		align: 'left',
		display: false,
		sortable: false,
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
];

export const EDT_TEMPORAL_COLS_INJECT = [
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
		value: 'lockedByChangeRequestId',
		text: 'Locked',
		align: 'left',
		display: false,
	},
	{
		value: 'changeRequestId',
		text: 'Change Request',
		align: 'right',
		display: false,
		sortable: false,
	},
	{
		value: 'version',
		text: 'Version',
		align: 'left',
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
];

export function generateFilterQueryFromEntity(entity, fields) {
	let comparisons = [];

	for (let field of fields) {
		let targetValue = get(entity, field.value);
		if (targetValue) {
			if (['storeReference', 'reference', 'list'].includes(field.type)) {
				if (isArray(targetValue)) {
					if (targetValue.length > 0) {
						let comp = comparison(`${field.value}`, includesOnly(...targetValue));
						comparisons.push(comp);
					} else {
						let comp = comparison(`${field.value}`, includesOnly('null'));
						comparisons.push(comp);
					}
				} else {
					let comp = comparison(`${field.value}`, eq(targetValue));
					comparisons.push(comp);
				}
			} else if (['text', 'text-input', 'text-description', 'number-input'].includes(field.type)) {
				let comp = comparison(`${field.value}`, eq(targetValue));
				comparisons.push(comp);
			} else if (['bool', 'checkbox'].includes(field.type)) {
				let comp = comparison(`${field.value}`, eq(targetValue));
				comparisons.push(comp);
			} else if (field.type === 'object') {
				let comp = comparison(`${field.value}`, eq(JSON.stringify(targetValue)));
				comparisons.push(comp);
			}
		}
	}

	const query = and(...comparisons);

	return query;
}

export function prepareSearchString(search) {
	let localSearch;
	if (typeof search === 'object') {
		localSearch = search.map((value) => {
			return value.replaceAll('"', '\\"');
		});
	} else {
		localSearch = search.replaceAll('"', '\\"');
	}
	localSearch = encodeURIComponent(localSearch);
	return localSearch;
}
