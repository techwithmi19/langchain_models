import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import isEqual from 'lodash-es/isEqual';
import { createProvider } from '@/plugins/vue-apollo';
import gqlQueries from '../graphql/gql-queries';
import xStore from './../store';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import logger from '@/utils/logger';

//TODO revisit
let optionalSubModules = process.env.VUE_APP_OPTIONAL_SUB_MODULES;

optionalSubModules = optionalSubModules?.split(',') ?? [];

const bwcRefs = [
	'productOfferingTemplates',
	'productOfferingCharacteristics',
	'productOfferingCharacteristicValues',
	'productOfferingResourcePoolSpecifications',
	'priceLists',
	'priceSpecifications',
	'productOfferingHierarchicalCategories',
	'currencies',
	'taxJurisdictions',
	'taxDefinitionKeys',
	'legalProductTypes',
	'productCatalogs',
	'billingProductSpecifications',
	'billingProductFamilies',
	'revenueCodes',
	'tangibleProductSaleTypes',
	'externalRatingEventTypes',
	'productFamilies',
	'installmentDetails',
	'invoicingCompanies',
	'revenueRecognitionClasses',
	'receivableClasses',
	'priceDetails',
	'contractedPointOfSupply',
	'extendedEntitySpecs',
];

const optimizedRefreshMap = {
	Currency: 'currency',
	RevenueCode: 'revenueCode',
	LegalProductType: 'legalProductType',
	ProdOfferingPriceList: 'prodOfferingPriceList',
	ProdOfferingPriceSpecification: 'prodOfferingPriceSpecification',
	TangibleProductSaleType: 'tangibleProductSaleType',
	ProdOfferingPriceDetails: 'productOfferingPriceDetails',
	InstallmentDetails: 'installmentDetails',
};

const typeMetaRefreshList = TypeMetaFactory.getAllStoreRefreshActions(optionalSubModules);

// Required to let store generate reactive getter for each item in type refresh list
let referenceReactiveMap = {};
for (let item of typeMetaRefreshList) {
	referenceReactiveMap[item.type] = [];
	if (item.bwcKey) {
		referenceReactiveMap[item.bwcKey] = [];
	}
}

const state = {
	displayVersioningGlobally: false,
	context: {},
	fetchModes: [
		{
			name: 'Master',
			value: 'master',
		},
		{
			name: 'Branch',
			value: 'branch',
		},
		{
			name: 'Merged Branch',
			value: 'mergedBranch',
		},
		{
			name: 'Merged Change Request',
			value: 'mergedChangeRequest',
		},
		{
			name: 'Change Request',
			value: 'cr',
		},
		{
			name: 'All [Restricted to debug only]',
			value: 'all',
		},
	],
	fetchMode: 'master', //all, master, branch, cr
	fetchModeId: '',
	references: {
		...referenceReactiveMap,
		extendedEntitySpecs: [], //HAS_DIRECT_GETTER (!)
		BillingSpecification: [],
		billingProductSpecifications: [],
	},
};

const getters = {
	getStoreReferences: (state) => () => {
		return state.references;
	},
	getStoreReferenceValues: (state) => (type) => {
		if (state.references[type]) {
			return state.references[type];
		} else {
			return [
				{
					id: 'storeReferenceEmpty',
					name: 'STORE REFERENCE IS EMPTY',
				},
			];
		}
	},
	getStoreReferenceValue: (state) => (type, id) => {
		if (state.references[type]) {
			let result = state.references[type].filter((el) => {
				return el.id === id;
			});
			if (result && result.length > 0) {
				return result[0];
			} else {
				return null;
			}
		} else {
			return null;
		}
	},
	getStoreReferenceValuesById: (state) => (type, id) => {
		if (state.references[type]) {
			return state.references[type].filter((el) => {
				return el.id === id;
			});
		} else {
			return null;
		}
	},
	getDisplayVersioningGlobally: (state) => {
		return state.displayVersioningGlobally;
	},
	getFetchMode: (state) => {
		if (state.fetchMode != null) {
			return state.fetchMode;
		} else {
			return 'all';
		}
	},
	getFetchModeId: (state) => {
		return state.fetchModeId;
	},
	getFetchModeList: (state) => {
		return state.fetchModes;
	},
	getReadableFetchMode: (state, getters, rootState, rootGetters) => {
		if (state.fetchMode != null) {
			if (state.fetchMode === 'master') return 'Master';
			if (state.fetchMode === 'mergedBranch') {
				return `Merged Branch - ${
					rootGetters['versioning/getBranchById'](state.fetchModeId)['name']
				}`;
			}
			if (state.fetchMode === 'branch') {
				return `Branch - ${rootGetters['versioning/getBranchById'](state.fetchModeId)['name']}`;
			}
			if (state.fetchMode === 'cr') {
				return `Change Request - ${
					rootGetters['versioning/getChangeRequestById'](state.fetchModeId).name
				}`;
			}
			if (state.fetchMode === 'mergedChangeRequest') {
				return `Merged Change Request - ${
					rootGetters['versioning/getChangeRequestById'](state.fetchModeId).name
				}`;
			}
		} else {
			return 'all';
		}
	},
	getContext: (state) => {
		return state.context;
	},
	getReferenceWithChangeRequestContext:
		(state) =>
		(
			referenceType,
			referencingChangeRequestId = xStore.getters['versioning/getSelectedChangeRequestId']
		) => {
			return state.references[referenceType].filter((el) => {
				if (el.changeRequestId === referencingChangeRequestId) {
					return true;
				}

				let crDetails = xStore.getters['versioning/getChangeRequestById'](el.changeRequestId);
				return !!crDetails.branch.isActive;
			});
		},
	getExtendedEntitySpecs: (state) => {
		return state.references['extendedEntitySpecs'];
	},
};

const actions = {
	selectFetchMode({ commit }, payload) {
		commit('setFetchMode', payload);
		const payloadString = JSON.stringify(payload);
		localStorage.setItem('catalog/setFetchMode', payloadString);
	},
	setContextEntity({ commit, state, dispatch }, payload) {
		if (payload && payload.value) {
			if (isEqual(state.context, payload.value)) {
			} else {
				xStore.dispatch('history/enrichLastVisited', payload);

				commit('setContextEntity', payload);
			}
		}
	},
	refreshRef({ dispatch, state }, refName) {
		// BWC
		let tempMet = typeMetaRefreshList.find((el) => el.bwcKey === refName);
		if (tempMet) {
			dispatch('refreshReferenceByType', tempMet.type);
		} else {
			console.error(
				'Refresh method for storeReference ',
				refName,
				' not found in type map',
				typeMetaRefreshList
			);
		}
	},
	refreshAllReferences({ dispatch, commit }) {
		console.log(
			'%c PIM Vuex ',
			'color: white; background-color: #2274A5',
			'Vuex async references are initialised'
		);
	},
	refreshReferenceByType({ commit }, type) {
		let storeConfig = typeMetaRefreshList.find((el) => el.type === type);
		if (storeConfig) {
			RepositoryFactory.get(TypeMetaFactory.getRepoName(storeConfig.type))
				.list({
					fetchMode: 'all',
					short: !TypeMetaFactory.getMeta(storeConfig.type)?.storeNoShort,
					filter: 'deletedTimestamp==null',
				})
				.then((response) => {
					commit('setReference', {
						key: storeConfig.type,
						data: response.data,
						bwcKey: storeConfig.bwcKey,
					});
				});
		}
	},
	refreshExtendedEntitySpecs({ commit }, value) {
		RepositoryFactory.get('repoExtendedEntitySpec')
			.getAll()
			.then((response) => {
				for (let dynamicType of response.data) {
					TypeMetaFactory.registerExtendedEntityType({
						typeName: dynamicType.name,
						typeId: dynamicType.id,
						longName: dynamicType?.['longDisplayName'],
						shortName: dynamicType?.['shortDisplayName'],
						routeName: dynamicType?.['routeName'],
					});
					RepositoryFactory.addRepositoryByType(dynamicType.name);
				}

				commit('setReference', {
					key: 'ExtendedEntitySpec',
					data: response.data,
					bwcKey: 'extendedEntitySpecs',
				});
			});
	},
	refreshOptimizedReferences({ commit }, value) {
		createProvider()
			.defaultClient.query({ query: gqlQueries.storeBase })
			.then((response) => {
				for (let key of Object.keys(optimizedRefreshMap)) {
					let typeMeta = typeMetaRefreshList.find((el) => el.type === key);
					if (typeMeta) {
						commit('setReference', {
							key: typeMeta.type,
							data: response.data[optimizedRefreshMap[key]],
							bwcKey: typeMeta.bwcKey,
						});
					}
				}
			});
	},
	refreshBilling({ commit }, value) {
		createProvider()
			.defaultClient.query({
				query: gqlQueries.billingProductSpecificationShort,
			})
			.then((response) => {
				let localBillingSpecs = response.data['billingSpecification'];
				for (const el of localBillingSpecs) {
					el['characteristics'] = el['billingProductSpecificationCharacteristic'];
					delete el['billingProductSpecificationCharacteristic'];
					el['relations'] = el['relatedSpecification'];
					delete el['relatedSpecification'];
				}
				commit('setReference', {
					key: 'BillingSpecification',
					data: localBillingSpecs ?? [],
					bwcKey: 'billingProductSpecifications',
				});
			});
	},
};

const mutations = {
	setContextEntity(state, payload) {
		state.context = payload.value;
	},
	setFetchMode(state, payload) {
		state.fetchMode = payload.mode;
		state.fetchModeId = payload.modeId;
		EventBus.$emit('set-fetch-mode', {
			fetchMode: payload.mode,
			fetchModeId: payload.modeId,
		});
	},
	setReference(state, payload) {
		state.references[payload.key] = payload.data ?? [];
		if (payload.bwcKey) {
			state.references[payload.bwcKey] = state.references[payload.key];
		}

		//Todo: Temporary until there is an api to get values directly
		if (payload.key === 'ProductOfferingCharacteristic') {
			for (let item of payload.data) {
				if (item['characteristicValues']) {
					(state.references['ProductOfferingCharacteristicValue'] =
						state.references['ProductOfferingCharacteristicValue'] || []).push(
						...item['characteristicValues']
					);
					(state.references['productOfferingCharacteristicValues'] =
						state.references['productOfferingCharacteristicValues'] || []).push(
						...item['characteristicValues']
					);
				}
			}
		}
	},
};

export default {
	namespaced: true,
	state,
	getters,
	actions,
	mutations,
};
