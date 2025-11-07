import { RsqlFilter } from '@mw-experts/rsql';
import { and, comparison, eq, ge, gt, inList, le, lt, ne, or, outList } from 'rsql-builder';
import { parse } from '@rsql/parser';
import moment from 'moment-timezone';
import isArray from 'lodash-es/isArray';

const RSQL_FILTER_INSTANCE = RsqlFilter.getInstance();

const RSQL_COMPARISON_OPERATORS = [
	{
		operation: 'eq',
		text: '==',
		fn: eq,
	},
	{
		operation: 'ge',
		text: '>=',
		fn: ge,
	},
	{
		operation: 'gt',
		text: '>',
		fn: gt,
	},
	{
		operation: 'le',
		text: '<=',
		fn: le,
	},
	{
		operation: 'lt',
		text: '<',
		fn: lt,
	},
	{
		operation: 'ne',
		text: '!=',
		fn: ne,
	},
	{
		operation: 'in',
		text: 'in',
		fn: inList,
	},
	{
		operation: 'out',
		text: 'in',
		fn: outList,
	},
];

function _transformTokenToPredicate(token) {
	let result = [];
	_parseToken(token, result);
	return result;
}

function _parseToken(token, result = []) {
	if (token.type === 'COMPARISON') {
		result.push({
			variable: token?.left?.selector,
			operator: token?.operator,
			value: token?.right?.value,
		});
	} else if (token.type === 'LOGIC') {
		_parseToken(token.left, result);
		_parseToken(token.right, result);
	}
}

function parseRsqlFilter(val) {
	let result = parse(val);
	_transformTokenToPredicate(result);
	return result;
}

function makeRsqlComparison({ variable, operator, value, valueType }) {
	let fn = RSQL_COMPARISON_OPERATORS.find((el) => el.operation === operator)?.fn;

	if (fn) {
		let comp;
		if (['date', 'time', 'datetime'].includes(valueType)) {
			comp = comparison(variable, fn(moment(value).toISOString()));
		} else if (['number', 'bool'].includes(valueType)) {
			comp = comparison(variable, fn(value));
		} else if (['storeReference', 'reference', 'list'].includes(valueType)) {
			comp = comparison(variable, fn(...value));
		} else if (valueType === 'text' && !isArray(value)) {
			if (operator === 'eq') {
				let tempValue = value.replaceAll(' ', '*');
				tempValue = encodeURI(tempValue);
				comp = comparison(variable, fn(`%27*${tempValue}*%27`));
			} else {
				comp = comparison(variable, fn(value));
			}
		} else if (isArray(value)) {
			comp = comparison(variable, fn(...value));
		} else {
			comp = comparison(variable, fn(value));
		}

		return comp;
	} else {
		throw new Error('Cannot recognize RSQL function');
	}
}

function makeRsqlQuery(predicates = [], isOr = false) {
	let comparisons = [];
	let query;
	for (let predicate of predicates) {
		comparisons.push(makeRsqlComparison(predicate));
	}

	if (isOr) {
		query = or(...comparisons);
	} else {
		query = and(...comparisons);
	}

	return query;
}

function makeRsqlSearchQuery(search) {
	let searchFields = ['name', 'displayName', 'displayName1', 'displayName2'];
	let predicates = [];
	for (let field of searchFields) {
		predicates.push({
			variable: field,
			operator: 'eq',
			value: search,
			valueType: 'text',
		});
	}

	let query = makeRsqlQuery(predicates, true);

	let result = {
		predicates: predicates,
		query: query,
	};
	return result;
}

export const RSQLUtils = {
	makeComparison: makeRsqlComparison,
	makeQuery: makeRsqlQuery,
	makeSearchQuery: makeRsqlSearchQuery,
	parseQuery: parseRsqlFilter,
};
