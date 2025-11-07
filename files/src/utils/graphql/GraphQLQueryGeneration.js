import { ConfigurationFactory } from '../configuration/ConfigurationFactory';
import Query from 'graphql-query-builder';
import { createProvider } from '../../plugins/vue-apollo';
import gql from 'graphql-tag';

/**
 * Generates (using UI configuration) and executes Graph QL query returning promise containing resulting data and data table headers
 * @param graphQlQueryOptions Graph QL Query configuration from UI Configuration Factory
 * @param entityType Type of entity 'temporal', 'immutable', empty
 * @param parentId Id of parent entity for request of children (if hasParent config is set to true)
 * @param fetchMode Fetch mode
 * @param fetchModeId Fetch mode id
 * @param enrichHeaders If true the function will enrich data table headers with additional standard ones
 * @param entityId
 * @returns {Promise<unknown>}
 */
export function prepareAndExecuteGraphQLQuery(
	graphQlQueryOptions,
	entityType,
	parentId,
	fetchMode,
	fetchModeId,
	enrichHeaders,
	entityId,
	limit,
	offset,
	filter,
	additionalFilter,
	sortKey
) {
	return new Promise((resolve, reject) => {
		let queryCombined = prepareGraphQLQuery(
			graphQlQueryOptions,
			entityType,
			parentId,
			fetchMode,
			fetchModeId,
			enrichHeaders,
			false,
			entityId,
			limit,
			offset,
			filter,
			additionalFilter,
			sortKey
		);
		if (queryCombined) {
			executeGraphQLQuery(queryCombined.query)
				.then((response) => {
					let result = {
						data: response.data[graphQlQueryOptions.entityQuery],
						headers: queryCombined.headers,
						response: response,
					};
					resolve(result);
				})
				.catch((error) => {
					reject(error);
				});
		} else {
			reject('Cannot generate GraphQL query for execution');
		}
	});
}

/**
 * Executes non-raw query (with root {})
 * @param query Non-raw query (containing root {})
 * @returns {Promise<ApolloQueryResult<any>>}
 */
export function executeGraphQLQuery(query) {
	return createProvider().defaultClient.query({
		query: gql`
			${query}
		`,
	});
}

/**
 * Generated query and data table headers using UI configuration
 * @param graphQlQueryOptions Graph QL Query configuration from UI Configuration Factory
 * @param entityType Type of entity 'temporal', 'immutable', empty
 * @param parentId Id of parent entity for request of children (if hasParent config is set to true)
 * @param fetchMode Fetch mode
 * @param fetchModeId Fetch mode id
 * @param enrichHeaders If true the function will enrich data table headers with additional standard ones
 * @param rawQuery If true returns query without root {}. Required for apollo smart queries.
 * @param entityId
 * @returns {{headers: [], query: (*|string)}|null}
 * @returns {{headers: { headers: []}, query: (*|string)}|null}
 */
export function prepareGraphQLQuery(
	graphQlQueryOptions,
	entityType,
	parentId,
	fetchMode,
	fetchModeId,
	enrichHeaders,
	rawQuery,
	entityId,
	limit,
	offset,
	search,
	filter,
	additionalFilter,
	sortKey
) {
	if (graphQlQueryOptions) {
		let parentConf = ConfigurationFactory.get(graphQlQueryOptions.entityHeaders, 'ui');

		if (!Array.isArray(parentConf)) {
			if (parentConf['headers']) {
				parentConf = parentConf['headers'];
			} else {
				throw new Error(
					`Cannot parse non-array configuration headers: ${graphQlQueryOptions.entityHeaders}`
				);
			}
		}

		let combinedHeaders = [];
		let preparedParentConf = parentConf
			.filter((el) => {
				if (graphQlQueryOptions.filterFields) {
					return graphQlQueryOptions.filterFields.includes(el.value);
				} else {
					return true;
				}
			})
			.map((el) => {
				if (
					graphQlQueryOptions.entityHeadersPrefix &&
					!el['text'].startsWith(graphQlQueryOptions.entityHeadersPrefix)
				) {
					el['text'] = `${graphQlQueryOptions.entityHeadersPrefix} ${el['text']}`;
				}

				if (el.extended) {
					el = Object.assign(el, { sortable: false });
					return el;
				} else {
					return el;
				}
			});
		combinedHeaders.push(...preparedParentConf);

		let parentFieldsRow = parentConf
			.filter((el) => {
				return (el.value !== 'action') & !el.extended;
			})
			.filter((el) => {
				if (graphQlQueryOptions.excludeFields) {
					return !graphQlQueryOptions.excludeFields.includes(el.value);
				}
				return true;
			})
			.map((el) => {
				return el.value;
			});

		let parentFields = {};

		for (let el of parentFieldsRow) {
			if (el.includes('.')) {
				let values = el.split('.');
				if (parentFields[values[0]]) {
					parentFields[values[0]].push(values[1]);
				} else {
					parentFields[values[0]] = [values[1]];
				}
			} else {
				parentFields[el] = null;
			}
		}

		let queryFields = [];
		queryFields.push(
			...Object.entries(parentFields).map((entry) => {
				if (entry[1]) {
					return `${entry[0]} {${entry[1].join(' ')}}`;
				}
				return entry[0];
			})
		);

		if (!queryFields.includes('changeRequestId')) {
			queryFields.push('changeRequestId');
		}

		if (!queryFields.includes('id')) {
			queryFields.push('id');
		}

		if (!queryFields.includes('name')) {
			queryFields.push('name');
		}

		if (!queryFields.includes('type')) {
			queryFields.push('type');
		}
		if (!queryFields.includes('externalId')) {
			queryFields.push('externalId');
		}
		if (!queryFields.includes('migrationId')) {
			queryFields.push('migrationId');
		}
		if (!queryFields.includes('legacyId')) {
			queryFields.push('legacyId');
		}

		if (!queryFields.includes('createdTimestamp')) {
			queryFields.push('createdTimestamp');
		}

		if (!queryFields.includes('updatedTimestamp')) {
			queryFields.push('updatedTimestamp');
		}

		if (!queryFields.includes('deletedTimestamp')) {
			queryFields.push('deletedTimestamp');
		}

		if (!queryFields.includes('extendedParameters')) {
			queryFields.push('extendedParameters');
		}

		if (!queryFields.includes('displayName1')) {
			queryFields.push('displayName1');
		}

		if (!queryFields.includes('displayName2')) {
			queryFields.push('displayName2');
		}

		if (!queryFields.includes('description1')) {
			queryFields.push('description1');
		}

		if (!queryFields.includes('description2')) {
			queryFields.push('description2');
		}

		if (!queryFields.includes('createdUser')) {
			queryFields.push('createdUser');
		}
		if (!queryFields.includes('createdUserId')) {
			queryFields.push('createdUserId');
		}
		if (!queryFields.includes('updatedUser')) {
			queryFields.push('updatedUser');
		}
		if (!queryFields.includes('updatedUserId')) {
			queryFields.push('updatedUserId');
		}

		if (entityType === 'temporal') {
			if (!queryFields.includes('version')) {
				queryFields.push('version');
			}

			if (!queryFields.includes('lockedByChangeRequestId')) {
				queryFields.push('lockedByChangeRequestId');
			}
		}

		prepareChildGraphQLQuery(
			graphQlQueryOptions,
			combinedHeaders,
			queryFields,
			null,
			// limit === null || limit === undefined
			false
		);

		let actionsTemp;
		combinedHeaders = combinedHeaders.filter((el) => {
			if (el.value === 'action') {
				actionsTemp = el;
				return false;
			} else {
				return true;
			}
		});
		if (actionsTemp) {
			combinedHeaders.push(actionsTemp);
		}

		let headers = enrichHeaders
			? enrichCombinedHeaders(combinedHeaders, entityType)
			: combinedHeaders;
		let queryFetchMode = calculateGraphQLFetchMode(fetchMode, fetchModeId);
		let paginationOptions = limit ? { limit: limit, offset: offset } : {};
		let searchOptions = search ? { search: search } : {};
		let filterOptions = filter ? { filter: filter } : {};
		let additionalFilterOptions = additionalFilter ? additionalFilter : {};
		let sortOptions = sortKey ? { sort: sortKey } : {};
		let query;
		if (graphQlQueryOptions.hasParent) {
			if (parentId) {
				let parentKeyName = graphQlQueryOptions.parentKeyName
					? graphQlQueryOptions.parentKeyName
					: 'parentId';
				let parentIdObject = {};
				parentIdObject[parentKeyName] = parentId;
				query = new Query(
					graphQlQueryOptions.entityQuery,
					Object.assign(
						{},
						parentIdObject,
						queryFetchMode,
						paginationOptions,
						searchOptions,
						filterOptions,
						additionalFilterOptions,
						sortOptions
					)
				);
			} else {
				throw new Error('Cannot generate GraphQL query: Required parent id is not specified');
			}
		} else {
			query = new Query(
				graphQlQueryOptions.entityQuery,
				Object.assign(
					{},
					queryFetchMode,
					paginationOptions,
					searchOptions,
					filterOptions,
					additionalFilterOptions,
					sortOptions
				)
			);
		}

		if (entityId) {
			query.filter({ id: entityId });
		}

		query.find(queryFields);

		headers = headers.sort((a, b) => {
			let aOrder = a?.order ? a.order : 0;
			let bOrder = b?.order ? b.order : 0;
			if (aOrder === bOrder) return 0;
			if (aOrder > bOrder) return 1;
			if (aOrder < bOrder) return -1;
		});

		let tempParentHeaders = ConfigurationFactory.get(graphQlQueryOptions.entityHeaders, 'ui');
		if (!Array.isArray(tempParentHeaders)) {
			let tempHeaders = {
				...tempParentHeaders,
				headers: headers,
			};

			return {
				query: rawQuery ? query.toString() : `{${query.toString()}}`,
				headers: tempHeaders,
			};
		}

		return {
			query: rawQuery ? query.toString() : `{${query.toString()}}`,
			headers: headers,
		};
	} else {
		return null;
	}
}

function prepareChildGraphQLQuery(
	queryOptions,
	combinedHeaders,
	queryFields,
	path,
	enableSortForHeaders
) {
	if (queryOptions.children && queryOptions.children.length > 0) {
		for (const child of queryOptions.children) {
			if (child.entityHeaders) {
				let path2 = path
					? `${path}.${child.entityQuery}${child.singular ? '' : '[0]'}`
					: `${child.entityQuery}${child.singular ? '' : '[0]'}`;
				let childConf = ConfigurationFactory.get(child.entityHeaders, 'ui');

				if (!Array.isArray(childConf)) {
					if (childConf['headers']) {
						childConf = childConf['headers'];
					} else {
						throw new Error(`Cannot parse non-array configuration headers: ${child.entityHeaders}`);
					}
				}

				let childFields = childConf
					.filter((el) => {
						return el.value !== 'action' && !el.value.includes('.');
					})
					.filter((el) => {
						if (child.filterFields) {
							return child.filterFields.includes(el.value);
						} else {
							return true;
						}
					})
					.filter((el) => {
						if (child.excludeFields) {
							return !child.excludeFields.includes(el.value);
						}
						return true;
					})
					.map((el) => {
						let newFieldTemp = Object.assign({}, el);
						newFieldTemp['display'] =
							child.showFields && !child.showFields.includes(newFieldTemp['value'])
								? false
								: newFieldTemp['display'];
						newFieldTemp['value'] = `${path2}.${newFieldTemp['value']}`;
						newFieldTemp['text'] = newFieldTemp['text'];
						newFieldTemp['textPrefix'] = child.entityHeadersPrefix;
						if (!enableSortForHeaders) newFieldTemp['sortable'] = false;
						combinedHeaders.push(newFieldTemp);

						return el.value;
					});

				if (child.children && child.children.length > 0) {
					prepareChildGraphQLQuery(
						child,
						combinedHeaders,
						childFields,
						path2,
						enableSortForHeaders
					);
				}

				childFields = enrichQueryFields(childFields);

				if (childFields && childFields.length > 0) {
					queryFields.push({ [child.entityQuery]: childFields });
				}
			} else if (child['entityField']) {
				let path2 = path ? `${path}.${child.entityQuery}` : `${child.entityQuery}`;
				let field;

				field = {
					value: path2,
					text: child.entityHeadersPrefix,
					multiple: child.multiple ? child.multiple : false,
					display: true,
					type: 'object',
					objectNameKey: child['entityNameKey'],
					objectStoreName: child['entityStoreName'],
					objectIdKey: child['entityIdKey'],
					sortable: enableSortForHeaders ? true : false,
				};
				if (child.link) {
					field['link'] = true;
				}

				let childFields = enrichQueryFields(child.filterFields);
				if (child['nestedProperty']) {
					for (let npKey of Object.keys(child['nestedProperty'])) {
						let elements = child['nestedProperty'][npKey];
						let injection = {
							[npKey]: [...elements],
						};
						childFields.push(injection);
					}
				}
				combinedHeaders.push(field);
				queryFields.push({ [child.entityQuery]: childFields });
			}
		}

		queryOptions.children.forEach((child) => {});
	}
}

function enrichQueryFields(fields) {
	if (!fields.includes('changeRequestId')) {
		fields.push('changeRequestId');
	}

	if (!fields.includes('id')) {
		fields.push('id');
	}

	if (!fields.includes('name')) {
		fields.push('name');
	}

	if (!fields.includes('type')) {
		fields.push('type');
	}

	return fields;
}

function enrichCombinedHeaders(headers, entityType) {
	if (entityType === 'immutable') {
		headers.push(
			...[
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
			]
		);
	} else if (entityType === 'temporal') {
		headers.push(
			...[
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
					align: 'left',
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
			]
		);
	}
	return headers;
}

function calculateGraphQLFetchMode(fetchMode, fetchModeId) {
	let graphQlFetchMode;
	if (fetchMode === 'all') {
		graphQlFetchMode = { all: true };
	} else if (fetchMode === 'master') {
		graphQlFetchMode = {};
	} else if (fetchMode === 'branch') {
		graphQlFetchMode = { branchId: fetchModeId };
	} else if (fetchMode === 'cr') {
		graphQlFetchMode = { changeRequest: fetchModeId };
	} else {
		graphQlFetchMode = {
			[fetchMode]: fetchModeId,
		};
	}
	return graphQlFetchMode;
}
