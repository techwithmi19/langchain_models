<template>
	<div v-if="filters.length > 0 && show" class="pt-3 mb-3">
		<vue-perfect-scrollbar
			:style="maxHeight >= 0 ? `max-height: ${maxHeight}px;` : ''"
			:settings="scrollSettings"
		>
			<v-row :class="maxHeight >= 0 ? 'mr-2' : ''" style="padding: 2px">
				<v-col
					v-for="filter of filters"
					:key="filter['value']"
					:sm="colsOverride ? colsOverride : 6"
					:md="colsOverride ? colsOverride : 6"
					:xl="colsOverride ? colsOverride : 4"
					:lg="colsOverride ? colsOverride : 4"
					:cols="colsOverride"
				>
					<template v-if="filter.type === 'storeReference'">
						<entity-reference-field-autocomplete
							v-model="compositeFilter[filter.useValueKeyOnQuery ? filter.valueKey : filter.value]"
							:refresh-back-string="filter.storeReferenceName"
							:label="getFieldName(filter)"
							:items="
								getStoreReferenceListByFetchMode(
									filter.storeReferenceName,
									getFetchMode,
									getFetchModeId
								)
							"
							multiple
							filled
							rounded
							hide-details
							dense
							clearable
							@handleEntityReferenceFieldLookup="lookupStoreReferenceData"
						/>
					</template>

					<template v-else-if="filter.type === 'reference'">
						<entity-form-reference-field
							v-model="compositeFilter[filter.useValueKeyOnQuery ? filter.valueKey : filter.value]"
							:form-field="filter"
							:label="getFieldName(filter)"
							multiple
							:override-fetch-mode="getFetchMode"
							:override-fetch-mode-id="getFetchModeId"
							filled
							rounded
							dense
							hide-details
						/>
					</template>

					<template
						v-else-if="
							filter.type === 'custom' &&
							filter.filterType === 'reference' &&
							filter.filterRepositories
						"
					>
						<promise-renderer
							v-for="referenceRepo of filter.filterRepositories"
							:key="referenceRepo.name"
							:prom="getCustomReferencePromise(referenceRepo.name)"
						>
							<template v-slot:result="{ value }">
								<template v-if="value && value.data">
									<entity-reference-field-autocomplete
										v-model="
											compositeFilter[filter.useValueKeyOnQuery ? filter.valueKey : filter.value]
										"
										:items="value.data"
										:label="getCustomReferenceName(referenceRepo)"
										multiple
										filled
										rounded
										hide-details
										dense
										:clearable="false"
										class="mb-3"
									/>
								</template>
							</template>
						</promise-renderer>
					</template>

					<template
						v-else-if="
							(filter.type === 'custom' ||
								filter.type === 'color-status' ||
								filter.type === 'text') &&
							filter.filterType === 'list' &&
							filter.listName
						"
					>
						<entity-list-field
							v-model="compositeFilter[filter.useValueKeyOnQuery ? filter.valueKey : filter.value]"
							:items="getListValues(filter)"
							:label="getFieldName(filter)"
							:multiple="hasListMultiple(filter)"
							filled
							rounded
							hide-details
							dense
							clearable
						/>
					</template>

					<template v-else-if="filter.type === 'list'">
						<entity-list-field
							v-model="compositeFilter[filter.useValueKeyOnQuery ? filter.valueKey : filter.value]"
							:items="getListValues(filter)"
							:label="getFieldName(filter)"
							:multiple="hasListMultiple(filter)"
							filled
							rounded
							hide-details
							dense
							clearable
						/>
					</template>

					<template v-else-if="filter.type === 'tags' && filter.customType === 'text-combo'">
						<v-combobox
							v-model="compositeFilter[filter.useValueKeyOnQuery ? filter.valueKey : filter.value]"
							:label="getFieldName(filter)"
							class="entity-form-field__combobox"
							dense
							filled
							rounded
							multiple
							small-chips
							deletable-chips
							type="text"
						>
							<template v-slot:selection="{ attrs, item, parent, selected }">
								<v-hover v-slot="{ hover }">
									<v-chip v-bind="attrs" :input-value="selected" label small>
										<span class="entity-form-field__chip pr-2">
											{{ item }}
										</span>
										<v-icon small @click="parent.selectItem(item)">
											{{ globalIcons.actions.close }}
										</v-icon>
									</v-chip>
								</v-hover>
							</template>
						</v-combobox>
					</template>

					<template
						v-else-if="
							filter.type === 'text' ||
							(filter.type === 'custom' && filter.customType === 'text') ||
							filter.type === 'object'
						"
					>
						<v-text-field
							v-model="compositeFilter[filter.useValueKeyOnQuery ? filter.valueKey : filter.value]"
							:label="getFieldName(filter)"
							hide-details
							filled
							rounded
							dense
							clearable
						/>
					</template>

					<div v-else-if="filter.type === 'bool'" class="d-flex flex-row align-center">
						<v-checkbox
							v-model="compositeFilter[filter.useValueKeyOnQuery ? filter.valueKey : filter.value]"
							:label="getFieldName(filter)"
							hide-details
							:indeterminate="
								compositeFilter[filter.useValueKeyOnQuery ? filter.valueKey : filter.value] !=
								undefined
									? false
									: boolFilterIndeterminate[filter.value]
							"
							class="c-box"
							@update:indeterminate="boolFilterIndeterminateUpdateHandler(filter, $event)"
						/>
						<div class="px-2">
							<v-btn
								icon
								small
								class="mt-1"
								@click="boolFilterIndeterminateUpdateHandler(filter, true)"
							>
								<v-icon size="18">{{ globalIcons.actions.cancel }}</v-icon>
							</v-btn>
						</div>
					</div>

					<div
						v-else-if="filter.type === 'tags'"
						:key="`${filter.value}_${renderingKey}`"
						class="d-flex flex-row align-center justify-space-between"
					>
						<v-select
							:value="getComplexFilterValue(filter, 'operator')"
							:items="computedExpression"
							item-value="operation"
							item-text="text"
							class="mr-3"
							filled
							rounded
							dense
							hide-details
							:label="$t('app.label.EXPRESSION_ABBR')"
							style="max-width: 100px"
							return-object
							@change="setComplexFilterValue(filter, 'operator', $event)"
						/>
						<v-autocomplete
							:value="getComplexFilterValue(filter, 'value')"
							:items="computedTags"
							item-value="name"
							item-text="name"
							multiple
							filled
							rounded
							hide-details
							dense
							clearable
							:label="getFieldName(filter)"
							@input="setComplexFilterValue(filter, 'value', $event)"
						/>
					</div>

					<div
						v-else-if="filter.type === 'number' || filter.type === 'money'"
						:key="`${filter.value}_${renderingKey}`"
						class="d-flex flex-row align-center justify-space-between"
					>
						<!--					<v-label>{{ filter.text }}</v-label>-->
						<v-select
							:value="getComplexFilterValue(filter, 'operator')"
							:items="computedComparisonOperations"
							item-value="operation"
							item-text="text"
							class="mr-3"
							filled
							rounded
							dense
							hide-details
							:label="$t('app.label.OPERATOR')"
							style="max-width: 100px"
							return-object
							@change="setComplexFilterValue(filter, 'operator', $event)"
						/>
						<v-text-field
							:value="getComplexFilterValue(filter, 'value')"
							type="number"
							filled
							rounded
							dense
							hide-details
							:label="filter.text"
							@change="setComplexFilterValue(filter, 'value', $event)"
						>
						</v-text-field>
						<div class="d-flex flex-row ml-2 align-center">
							<v-btn icon small @click="removeComplexFilterValue(filter)">
								<v-icon size="18">{{ globalIcons.actions.cancel }}</v-icon>
							</v-btn>
						</div>
					</div>

					<div
						v-else-if="filter.type === 'datetime'"
						:key="`${filter.value}_${renderingKey}`"
						class="d-flex flex-row align-center justify-space-between"
					>
						<!--					<v-label>{{ filter.text }}</v-label>-->
						<v-select
							:value="getComplexFilterValue(filter, 'operator')"
							:items="computedComparisonOperations"
							item-value="operation"
							item-text="text"
							class="mr-3"
							filled
							rounded
							dense
							hide-details
							:label="$t('app.label.OPERATOR')"
							style="max-width: 100px"
							return-object
							@change="setComplexFilterValue(filter, 'operator', $event)"
						/>
						<entity-datetime-picker
							class="flex-grow-1"
							:value="getComplexFilterValue(filter, 'value')"
							:date-picker-props="getDatePickerProp(filter)"
							filled
							rounded
							dense
							hide-details
							:label="filter.text"
							@input="setComplexFilterValue(filter, 'value', $event)"
						/>
						<div class="d-flex flex-row ml-2 align-center">
							<v-btn icon small @click="removeComplexFilterValue(filter)">
								<v-icon size="18">{{ globalIcons.actions.cancel }}</v-icon>
							</v-btn>
						</div>
					</div>

					<div
						v-else-if="filter.type === 'date'"
						:key="`${filter.value}_${renderingKey}`"
						class="d-flex flex-row align-self-center justify-space-between"
					>
						<!--					<v-label>{{ filter.text }}</v-label>-->
						<v-select
							:value="getComplexFilterValue(filter, 'operator')"
							:items="computedComparisonOperations"
							item-value="operation"
							item-text="text"
							class="mr-3"
							filled
							rounded
							dense
							hide-details
							:label="$t('app.label.OPERATOR')"
							style="max-width: 100px"
							return-object
							@change="setComplexFilterValue(filter, 'operator', $event)"
						/>
						<entity-date-picker
							class="flex-grow-2"
							filled
							rounded
							:value="getComplexFilterValue(filter, 'value')"
							dense
							hide-details
							:label="filter.text"
							@input="setComplexFilterValue(filter, 'value', $event)"
						/>
						<div class="d-flex flex-row ml-2 align-center">
							<v-btn icon small @click="removeComplexFilterValue(filter)">
								<v-icon size="18">{{ globalIcons.actions.cancel }}</v-icon>
							</v-btn>
						</div>
					</div>

					<template v-else-if="filter.type === 'custom'" />

					<template v-else>
						{{ filter }}
					</template>
				</v-col>
			</v-row>
		</vue-perfect-scrollbar>
		<div v-if="maxHeight >= 0" style="margin: 15px 0">
			<v-divider />
		</div>
		<div class="py-4 d-flex flex-row align-center">
			<v-btn color="primary" class="mr-2" @click="apply">{{ $t('app.label.APPLY') }}</v-btn>
			<cancel-action-button
				class="mr-2"
				:button-name="$t('app.label.CLEAR')"
				@cancelAction="clear"
			/>
			<cancel-action-button
				class="mr-2"
				:button-name="$t('app.label.CLOSE')"
				@cancelAction="close"
			/>
		</div>
	</div>
	<div v-else>
		{{ $t('app.notification.NO_AVAILABLE_FILTERS') }}
	</div>
</template>

<script>
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import { mapGetters } from 'vuex';
import VuePerfectScrollbar from 'vue-perfect-scrollbar';
import CancelActionButton from '@/components/commons/utils/CancelActionButton';
import { and, comparison, eq, inList, ge, gt, le, lt, ne } from 'rsql-builder';
import { includesAll, includesOne, includesOnly } from '@/plugins/rsql-custom-operations';
import PromiseRenderer from '@/components/commons/utils/PromiseRenderer';
import EntityListField from '@/components/commons/EntityListField';
import StoreReferenceList from '@/utils/mixins/StoreReferenceList';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';
import { isArray, isEqual, set, unset, startCase } from 'lodash-es';
import { v4 as uuidv4 } from 'uuid';
import Formatters from '@/utils/Formatters';
import get from 'lodash-es/get';
import EntityDatetimePicker from '@/components/commons/EntityDateTimePicker';
import EntityDatePicker from '@/components/commons/EntityDatePicker';
import EntityFormReferenceField from '@/components/commons/EntityFormReferenceField';
import { prepareSearchString } from '@/components/commons/_CommonsHelpers';
import { FILTER_TYPE } from '@/utils/mixins/enums/tmo/common-constants';

const comparisonOperations = [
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
];

const comparisonExpressions = [
	{
		operation: 'includesAll',
		text: 'ALL',
		fn: includesAll,
	},
	{
		operation: 'includesOne',
		text: 'ANY',
		fn: includesOne,
	},
	{
		operation: 'includesOnly',
		text: 'EXACT',
		fn: includesOnly,
	},
];

export default {
	name: 'EntityListAdvancedFilter',
	components: {
		EntityFormReferenceField,
		EntityDatePicker,
		EntityDatetimePicker,
		EntityListField,
		PromiseRenderer,
		CancelActionButton,
		EntityReferenceFieldAutocomplete,
		VuePerfectScrollbar,
	},
	mixins: [StoreReferenceList, globalFetchMixin],
	props: {
		entityHeaders: {
			type: Array,
		},
		dynamicHideConfig: {
			type: Object,
		},
		parentEntityIdKey: {
			type: String,
		},
		colsOverride: {
			type: Number,
		},
		show: {
			type: Boolean,
			default: false,
		},
		maxHeight: {
			type: Number,
			default: -1,
		},
		inputFilters: {
			type: Object,
		},
		entityType: {
			type: String,
		},
	},
	data() {
		return {
			filters: [],
			compositeFilter: {},
			complexCompositeFilter: {},
			boolFilterIndeterminate: {},
			renderingKey: 0,
			referenceReloadTrigger: {},
			scrollSettings: {
				maxScrollbarLength: 100,
				wheelSpeed: 0.5,
				suppressScrollX: true,
			},
		};
	},
	computed: {
		...mapGetters('catalog', {
			getFetchMode: 'getFetchMode',
			getFetchModeId: 'getFetchModeId',
			getStoreReferenceValues: 'getStoreReferenceValues',
		}),
		...mapGetters('dictionary', {
			getDictionaryListValues: 'getDictionaryListValues',
		}),
		computedTags() {
			return this.getStoreReferenceValues('Tag');
		},
		computedComparisonOperations() {
			return comparisonOperations;
		},
		computedExpression() {
			return comparisonExpressions;
		},
	},
	watch: {
		entityHeaders: {
			handler(newValue, oldValue) {
				if (!isEqual(newValue, oldValue)) {
					this.$emit('clearAdvancedFilter');
					this.initFilters();
				}
			},
			deep: true,
		},
		inputFilters: {
			handler() {
				if (this.inputFilters) {
					this.compositeFilter = {
						...this.inputFilters.simple,
					};
					this.complexCompositeFilter = {
						...this.inputFilters.complex,
					};
				} else {
					this.compositeFilter = {};
					this.complexCompositeFilter = {};
				}
			},
			deep: true,
			immediate: true,
		},
	},
	created() {
		this.initFilters();
	},
	methods: {
		hasListMultiple({ filterMultiple }) {
			if (filterMultiple === undefined) {
				return true;
			}
			return filterMultiple;
		},
		getDatePickerProp({ filterMinDays }) {
			if (filterMinDays) {
				return {
					min: this.$moment().subtract(filterMinDays, 'days').format(Formatters.DATE_FORMAT),
				};
			}
			return {
				min: '1970-01-01',
			};
		},
		initFilters() {
			let headers = this.entityHeaders;
			this.filters = headers
				.filter((el) => {
					if (
						this.dynamicHideConfig &&
						this.dynamicHideConfig[el.value] &&
						!this.dynamicHideConfig[el.value]()
					) {
						return false;
					}

					if (
						[
							'storeReference',
							'reference',
							'text',
							'bool',
							'list',
							'color-status',
							'custom',
							'number',
							'date',
							'datetime',
							'tags',
							'object',
							'money',
						].includes(el.type)
					) {
						if (el.type === 'bool') {
							this.boolFilterIndeterminate[el.value] = true;
						}
						if (el.type === 'reference') {
							this.referenceReloadTrigger[el.value] = true;
						}

						return true;
					}

					return false;
				})
				.filter((el) => {
					return !el.hideInFilter;
				})
				.filter((el) => {
					// Filter advanced filter elements for child entities referring to parent
					return el.value !== this.parentEntityIdKey;
				})
				.sort((a, b) => {
					return a.type > b.type ? -1 : 1;
				});

			this.$emit('updateAvailableAdvancedFilters', this.filters);
		},
		setComplexFilterValue(filter, path, value) {
			set(this.complexCompositeFilter, `${filter.value}.${path}`, value);
			set(this.complexCompositeFilter, `${filter.value}.type`, filter.type);
		},
		getComplexFilterValue(filter, path) {
			return get(this.complexCompositeFilter, `${filter.value}.${path}`);
		},
		removeComplexFilterValue(filter) {
			unset(this.complexCompositeFilter, filter.value);
			this.renderingKey = uuidv4();
		},
		getListValues(filter) {
			let list = this.getDictionaryListValues(filter.listName);
			if (filter.useNameAsId) {
				return list.map((val) => ({ text: val.text, value: val.text }));
			}
			return list;
		},
		apply() {
			const comparisons = [];

			for (let elem of Object.keys(this.compositeFilter)) {
				if (this.compositeFilter[elem] !== null && this.compositeFilter[elem] !== undefined) {
					if (
						Array.isArray(this.compositeFilter[elem]) &&
						this.compositeFilter[elem].length === 0
					) {
						continue;
					}

					let val = elem;
					if ([FILTER_TYPE.PARTNER_NAME].includes(elem)) val = elem.split('.').join('_');

					let meta = this.filters.find((el) => el.value === elem || el.valueKey === elem);
					if (meta) {
						if (
							(['storeReference', 'reference', 'list', 'custom', 'color-status'].includes(
								meta.type
							) &&
								!meta?.customType) ||
							(meta.type === 'tags' && meta?.customType === 'text-combo') ||
							(meta.type === 'text' && meta?.filterType === 'list')
						) {
							let comp = null;
							if (!this.hasListMultiple(meta)) {
								comp = comparison(`${val}`, inList(this.compositeFilter[elem]));
								this.compositeFilter[elem] = `${this.compositeFilter[elem]}`;
							} else {
								comp = comparison(`${val}`, inList(...this.compositeFilter[elem]));
							}
							comparisons.push(comp);
						}

						if (
							(['text', 'object'].includes(meta.type) && meta?.filterType !== 'list') ||
							['text'].includes(meta?.customType)
						) {
							let comp;
							if (meta['exactMatchInFilter']) {
								comp = comparison(`${val}`, eq(`${this.compositeFilter[elem]}`));
							} else {
								comp = comparison(
									`${val}`,
									eq(`*${prepareSearchString(this.compositeFilter[elem])}*`)
								);
							}
							comparisons.push(comp);
						}

						if (meta.type === 'bool') {
							let comp = comparison(`${val}`, eq(this.compositeFilter[elem]));
							comparisons.push(comp);
						}
					}
				}
			}
			for (let elem of Object.keys(this.complexCompositeFilter)) {
				let filter = this.complexCompositeFilter[elem];
				if (filter.operator && filter.value) {
					if (filter.type === 'number' || filter.type === 'money') {
						let comp = comparison(`${elem}`, filter.operator.fn(filter.value));
						comparisons.push(comp);
					}

					if (filter.type === 'datetime' || filter.type === 'date') {
						let comp = comparison(
							`${elem}`,
							filter.operator.fn(this.$moment(filter.value).toISOString())
						);
						comparisons.push(comp);
					}

					if (filter.type === 'tags' && filter.value && !filter.customType) {
						let comp = comparison(`${elem}`, filter.operator.fn(...filter.value));
						comparisons.push(comp);
					}
				}
			}

			let query = and(...comparisons);
			query = query.replace('("', '(');
			query = query.replace('")', ')');
			this.$emit('queryAdvancedFilter', query);
			this.$emit('queryAdvancedFilterWithFilters', {
				query: query,
				filters: {
					simple: this.compositeFilter,
					complex: this.complexCompositeFilter,
				},
			});

			// clear literal string values
			Object.entries(this.compositeFilter).forEach((entry) => {
				if (isArray(entry[1]) && entry[1]?.includes('literal:')) {
					this.compositeFilter[entry[0]] = entry[1].split(':')[1];
				}
			});
		},
		clear() {
			this.compositeFilter = {};
			this.complexCompositeFilter = {};
			this.renderingKey = uuidv4();
			let temp = this.boolFilterIndeterminate;
			for (let el of Object.keys(temp)) {
				temp[el] = true;
			}
			this.$emit('clearAdvancedFilter');
			this.boolFilterIndeterminate = Object.assign({}, temp);
		},
		close() {
			this.$emit('closeAdvancedFilter');
		},
		getCustomReferencePromise(repoName) {
			return this.globalFetchWithParams({
				repositoryName: repoName,
				fetchMode: this.getFetchMode,
				fetchId: this.getFetchModeId,
				shortDynamic: true,
			});
		},
		getCustomReferenceName(repo) {
			if (repo.label) {
				return this.$t(`app.dynamic.fields.${repo.label}`);
			} else {
				return this.$t(`app.dynamic.fields.${startCase(repo.name)}`);
			}
		},
		boolFilterIndeterminateUpdateHandler(filter, event) {
			let temp = this.boolFilterIndeterminate;
			if (event) {
				this.compositeFilter[filter.useValueKeyOnQuery ? filter.valueKey : filter.value] = null;

				temp[filter.value] = true;
			} else {
				temp[filter.value] = false;
			}

			this.boolFilterIndeterminate = Object.assign({}, temp);
		},
		getFieldName(field) {
			return this.$t(`app.dynamic.fields.${field.text}`);
		},
		handleEntityReferenceFieldLookup(event, fieldValue) {
			let temp = this.referenceReloadTrigger;
			temp[fieldValue] = !temp[fieldValue];
			this.referenceReloadTrigger = Object.assign({}, temp);
		},
		lookupStoreReferenceData(event) {
			if (event) this.$store.dispatch('catalog/refreshRef', event);
		},
	},
};
</script>

<style scoped>
.c-box.v-input--selection-controls {
	margin-top: 0px !important;
}
</style>
