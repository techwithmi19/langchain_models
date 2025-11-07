<template>
	<div v-if="customRender">
		<slot name="customRender" :items="filteredItems"></slot>
	</div>
	<!--    :key="renderingKey"-->
	<entity-form-store-reference-field
		v-else-if="computedStored"
		:value="value"
		:form-field="formField"
		:form-action="formAction"
		:filled="filled"
		:rounded="rounded"
		:outlined="outlined"
		:readonly="readonly"
		:disabled="disabled"
		:hide-details="hideDetails"
		:background-color="backgroundColor"
		:label="label"
		:dense="dense"
		:tid="tid"
		:enable-reference-creation="enableReferenceCreation"
		:errors="errors"
		:field-length-override="fieldLengthOverride"
		:multiple="multiple"
		:enable-search-pop-up="enableSearchPopUp"
		@input="$emit('input', $event)"
		@inputEnriched="$emit('inputEnriched', $event)"
		@focus="$emit('focus', $event)"
		@blur="$emit('blur', $event)"
		@reference-updated="$emit('reference-updated', $event)"
		@create-reference-entity="$emit('create-reference-entity', $event)"
	/>
	<!--    :key="renderingKey"-->
	<entity-reference-field-autocomplete
		v-else
		:value="value"
		:items="filteredItems"
		:label="label"
		:readonly="readonly"
		:disabled="computedDisabled"
		:return-object="formField.returnObject"
		:dense="dense"
		:multiple="formField.array || formField.multiple || multiple"
		:cache-items="formField.array || formField.multiple"
		:error-messages="errors"
		:form-field-details="formField"
		:reference-creation-details="computedReferenceCreation"
		:disable-locked="formField['disabledLocked']"
		:hide-subtitle="formField.hideSubtitle"
		:hide-change-request="formField.hideChangeRequest"
		:background-color="backgroundColor"
		:outlined="outlined"
		:filled="filled"
		:rounded="rounded"
		:clearable="!formField.notClearable"
		:field-length-override="fieldLengthOverride"
		:form-action="formAction"
		:tid="tid"
		:lazy="lazy"
		:lazy-limit="limit"
		:lazy-offset="offset"
		:lazy-max-items="totalItemsCount"
		:hide-details="hideDetails"
		:single-line="singleLine"
		:wrap-multiple-input="wrapMultipleInput"
		:card-render="cardRender"
		:enable-search-pop-up="enableSearchPopUp"
		:enable-search-pop-up-internal-search="false"
		@handleEntityReferenceFieldLookup="handleEntityReferenceFieldRefresh"
		@create-reference-entity="triggerCreateReferenceEntity"
		@input="handleInput"
		@focus="handleFocus"
		@blur="handleBlur"
		@loadMore="handleLoadMore"
		@loadPage="handleLoadOffset"
		@updateSearch="handleUpdateSearch"
	>
		<template v-slot:cardRender="{ items }">
			<slot name="cardRender" :items="items"></slot>
		</template>

		<template v-slot:cardRenderBody="{ item }">
			<slot name="cardRenderBody" :item="item"></slot>
		</template>

		<template v-slot:cardRenderBodyDetails="{ item }">
			<slot name="cardRenderBodyDetails" :item="item"></slot>
		</template>

		<template v-slot:appendOuter>
			<span v-if="loading" class="textLoading">
				<v-progress-circular indeterminate color="primary" size="20" />
			</span>
			<slot name="appendOuter"></slot>

			<entity-dialog
				v-if="formField.referenceCreation && referenceCreationDialog"
				v-model="referenceCreationDialog"
				action="create"
				:entity-type="formField.referenceCreation.referenceType"
				@close="referenceCreationDialog = false"
			>
				<entity-form
					:details-fields-name="formField.referenceCreation.form"
					:entity-repository-name="formField.referenceCreation.repository"
					:default-values="
						formField.referenceCreation.defaultValues
							? formField.referenceCreation.defaultValues
							: null
					"
					action-override="create"
					:permission-type="formField.referenceCreation.referenceType"
					@entityCreated="handleReferenceCreated"
					@actionDiscardCreateEditEntity="referenceCreationDialog = false"
				/>
			</entity-dialog>
		</template>
	</entity-reference-field-autocomplete>
</template>

<script>
import EntityReferenceFieldAutocomplete from '@/components/commons/EntityReferenceFieldAutocomplete';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { mapGetters } from 'vuex';
import { DynamicRootEntityRepository } from '@/utils/repository/catalog/common/dynamicRootEntityRepository';
import { DynamicNestedEntityRepository } from '@/utils/repository/catalog/common/dynamicNestedEntityRepository';
import { FormConfigurationFilterParser } from '@/utils/FormConfigurationFilterParser';
import { v4 as uuidv4 } from 'uuid';
import cloneDeep from 'lodash-es/cloneDeep';
import { EventBus } from '@/plugins/event-bus';
import EntityDialog from '@/components/commons/EntityDialog';
import isObject from 'lodash-es/isObject';
import { DynamicNonVersionRootEntityRepository } from '@/utils/repository/catalog/common/dynamicNonVersionRootEntityRepository';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import EntityFormStoreReferenceField from '@/components/commons/EntityFormStoreReferenceField';

export default {
	name: 'EntityFormReferenceField',
	components: {
		EntityFormStoreReferenceField,
		EntityForm: () => import('@/components/commons/EntityForm'),
		EntityDialog,
		EntityReferenceFieldAutocomplete,
	},
	props: {
		// eslint-disable-next-line vue/require-prop-types
		value: {},
		label: {
			type: String,
		},
		formField: {
			type: Object,
		},
		readonly: {
			type: Boolean,
			default: false,
		},
		disabled: {
			type: Boolean,
			default: false,
		},
		dense: {
			type: Boolean,
			default: false,
		},
		filled: {
			type: Boolean,
			default: false,
		},
		outlined: {
			type: Boolean,
			default: false,
		},
		rounded: {
			type: Boolean,
			default: false,
		},
		backgroundColor: {
			type: String,
		},
		fieldLengthOverride: {
			type: Number,
		},
		enableReferenceCreation: {
			type: Boolean,
			default: true,
		},
		errors: {
			type: Array,
		},
		formAction: {
			type: String,
			default: 'edit',
		},
		parentId: {
			type: String,
		},
		tid: {
			type: String,
		},
		lazy: {
			type: Boolean,
			default: true,
		},
		multiple: {
			type: Boolean,
		},
		hideDetails: {
			type: Boolean,
		},
		referenceQueryFilter: {
			type: String,
		},
		singleLine: {
			type: Boolean,
		},
		wrapMultipleInput: {
			type: Boolean,
			default: false,
		},
		overrideFetchMode: {
			type: String,
		},
		overrideFetchModeId: {
			type: String,
		},
		customRender: {
			type: Boolean,
		},
		cardRender: {
			type: Boolean,
		},
		enableSearchPopUp: {
			type: Boolean,
		},
	},
	data() {
		return {
			internalItems: [],
			loading: false,
			renderingKey: 0,
			limit: 10,
			offset: 0,
			totalItemsCount: 0,
			fullTotalItemsCount: 0,
			search: null,
			referenceCreationDialog: false,
			isValueTriedToFind: false,
		};
	},
	computed: {
		computedItems() {
			return this.internalItems;
		},
		filteredItems() {
			/*			if (this.internalItems?.length !== this.fullTotalItemsCount && this.fullTotalItemsCount !== 0)
				return this.internalItems;
			if (this.search && this.search !== '') {
				let result = [];
				result = this.internalItems.filter((el) => {
					return el?.name?.includes(this.search);
				});
				return result;
			} else {
				return this.internalItems;
			}*/
			if (this.formField?.restrictedItemList?.length) {
				return this.internalItems?.filter(
					(item) => !this.formField?.restrictedItemList?.includes(item?.id)
				);
			}
			return this.internalItems;
		},
		computedReferenceCreation() {
			return this.enableReferenceCreation && this.formField.referenceCreation
				? this.formField.referenceCreation
				: null;
		},
		computedStored() {
			return !!TypeMetaFactory?.getMeta(this.formField.referenceType)?.stored;
		},
		computedDisabled() {
			return (
				this.disabled || this.readonly || (this.formField.subResourceParentKey && !this.parentId)
			);
		},
		...mapGetters('versioning', {
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
	},
	watch: {
		formField: {
			handler(newValue, oldValue) {
				this.init();
			},
			deep: true,
		},
		value: {
			handler(newValue, oldValue) {
				if (!this.filteredItems.find((el) => el?.id === newValue?.id)) {
					this.init();
				}
			},
		},
		//TODO temporary solution, works for non parent only, error in search input event (calls on start)
		parentId: {
			handler(newValue, oldValue) {
				this.init();
			},
		},
	},
	methods: {
		init() {
			if (this.formAction === 'view' || this.disabled || this.readonly) {
				if (this.value) {
					this.lookupReferenceItem();
				}
			} else {
				this.lookupReferenceList();
			}
		},
		lookupReferenceItem(upsert) {
			if (this.computedStored) {
				return;
			}

			if (
				this.value !== null &&
				this.value !== undefined &&
				(!Array.isArray(this.value) || (Array.isArray(this.value) && this.value.length !== 0))
			) {
				let repo = RepositoryFactory.get(this.formField.referenceRepositoryName);

				if (this.formField.multiple || this.formField.array) {
					if (this.value.length > 0) {
						let promises = [];
						for (let val of this.value) {
							let existingItems = this.internalItems?.filter((el) => el.id === val);
							if (existingItems?.length) {
								continue;
							}

							this.loading = true;
							let promise;
							if (
								DynamicRootEntityRepository.prototype.isPrototypeOf(repo) ||
								DynamicNestedEntityRepository.prototype.isPrototypeOf(repo) ||
								DynamicNonVersionRootEntityRepository.prototype.isPrototypeOf(repo)
							) {
								promise = repo.getWithOpts({
									id: val.id ? val.id : val,
									changeRequestId:
										this.formAction === 'edit' || this.formAction === 'create'
											? this.getSelectedChangeRequestId
											: null,
								});
							} else {
								promise = repo.get(val);
							}
							promises.push(promise);
						}

						Promise.all(promises)
							.then((response) => {
								for (let resp of response) {
									if (resp.data && resp.data.length > 0) {
										this.internalItems.push(resp.data[0]);
									}
								}
							})
							.catch((error) => {
								EventBus.$emit('global-error', error);
							})
							.finally(() => {
								this.loading = false;
							});
					} else {
						this.loading = false;
					}
				} else {
					let existingItems;
					if (isObject(this.value)) {
						existingItems = this.internalItems?.filter((el) => el.id === this.value.id);
					} else {
						existingItems = this.internalItems?.filter((el) => el.id === this.value);
					}
					if (existingItems?.length) {
						return;
					}

					this.loading = true;
					let promise;
					if (
						DynamicRootEntityRepository.prototype.isPrototypeOf(repo) ||
						DynamicNestedEntityRepository.prototype.isPrototypeOf(repo) ||
						DynamicNonVersionRootEntityRepository.prototype.isPrototypeOf(repo)
					) {
						if (this.value && this.value['name']) {
							promise = repo.list({
								limit: this.limit,
								offset: this.limit * this.offset,
								search: this.value['name'],
							});
						} else {
							promise = repo.list({
								limit: this.limit,
								offset: this.limit * this.offset,
							});
						}
					} else {
						promise = repo.get(this.value, null, this.parentId);
					}
					promise
						.then((response) => {
							if (response.data && response.data.length > 0) {
								if (upsert) {
									this.internalItems.push(response.data[0]);
								} else {
									this.internalItems = cloneDeep([response.data[0]]);
								}
							} else {
								// Todo: handle empty get response
							}
						})
						.catch((error) => {
							EventBus.$emit('global-error', error);
						})
						.finally((_) => {
							this.emitInputEnriched(this.value);
							this.loading = false;
						});
				}
			}
		},
		lookupReferenceList(upsert, search) {
			if (this.computedStored) {
				return;
			}

			if (this.formField.subResourceParentKey && !this.parentId) {
				return;
			}

			this.loading = true;
			let repo = RepositoryFactory.get(this.formField.referenceRepositoryName);
			let promise;

			if (
				DynamicRootEntityRepository.prototype.isPrototypeOf(repo) ||
				DynamicNestedEntityRepository.prototype.isPrototypeOf(repo) ||
				DynamicNonVersionRootEntityRepository.prototype.isPrototypeOf(repo)
			) {
				let lookupConfig = {
					short: !this.formField?.returnObject,
				};

				lookupConfig = {
					...lookupConfig,
					limit: this.limit,
					offset: this.limit * this.offset,
				};

				if (
					(search !== null && search !== undefined && search !== '') ||
					this.formField.filterExpression
				) {
					lookupConfig = {
						...lookupConfig,
						search: search,
					};
				}

				let tempFilter = cloneDeep(lookupConfig.filter);
				if (this.referenceQueryFilter) {
					tempFilter = `${this.referenceQueryFilter}${tempFilter ? ';' : ''}${
						tempFilter ? tempFilter : ''
					}`;
				}
				lookupConfig = {
					...lookupConfig,
					filter: tempFilter,
				};

				if (
					this.formField.value === 'billingAddressLine4' ||
					this.formField.value === 'ratingAddressLine4'
				) {
					lookupConfig.limit = 50;
				}

				promise = repo.list(lookupConfig);
			} else {
				if (this.overrideFetchMode === 'master') {
					promise = repo.getMaster(this.parentId);
				} else if (
					(this.overrideFetchMode === 'mergedBranch' || this.overrideFetchMode === 'branch') &&
					this.overrideFetchModeId
				) {
					promise = repo.getMergedByBranchId(this.overrideFetchModeId, this.parentId);
				} else if (
					(this.overrideFetchMode === 'mergedChangeRequest' || this.overrideFetchMode === 'cr') &&
					this.overrideFetchModeId
				) {
					promise = repo.getMergedByCRId(this.getSelectedChangeRequestId, this.parentId);
				} else {
					promise = repo.getMergedByCRId(this.getSelectedChangeRequestId, this.parentId);
				}
			}
			promise
				.then((response) => {
					this.totalItemsCount = Number.parseInt(response.headers['x-total-count']);
					if (search === null || search === undefined || search === '')
						this.fullTotalItemsCount = this.totalItemsCount;
					if (upsert) {
						this.internalItems.push(...response.data);
					} else {
						this.internalItems = cloneDeep(response.data);
					}
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally((_) => {
					this.loading = false;
					if (this.value) {
						this.lookupReferenceItem(true);
					}
				});
		},
		constructFilterString(formField, search, filterExpression) {
			let searchFilter;
			if (search !== null && search !== undefined && search !== '') {
				let localSearch = search.replaceAll(' ', '*');
				localSearch = localSearch.replaceAll('"', '\\"');
				localSearch = encodeURIComponent(localSearch);
				//TODO: replace other special chars
				if (!formField || !formField['filterOnlyByName']) {
					searchFilter = `(name=="*${localSearch}*",displayName=="*${localSearch}*",displayName1=="*${localSearch}*",displayName2=="*${localSearch}*")`;
				} else {
					searchFilter = `(name=="*${localSearch}*")`;
				}
			}
			if (filterExpression) {
				searchFilter = searchFilter
					? searchFilter + ';(' + filterExpression + ')'
					: filterExpression;
			}
			return searchFilter;
		},
		triggerCreateReferenceEntity(event) {
			this.referenceCreationDialog = true;
			this.$emit('create-reference-entity', event);
		},
		handleLoadMore() {
			this.offset = this.offset + 1;
			this.lookupReferenceList(true, this.search);
		},
		handleLoadOffset(event) {
			if (event?.page && event?.itemsPerPage) {
				this.offset = event.page - 1;
				this.limit = event.itemsPerPage;
				this.lookupReferenceList(false, null);
			}
		},
		handleEntityReferenceFieldRefresh() {
			this.offset = 0;
			this.lookupReferenceList(false, null);
		},
		handleReferenceCreated(event) {
			this.internalItems.push(event);
			if (event.id) {
				this.$emit('input', event.id);
				this.$emit('blur');
			}
			this.referenceCreationDialog = false;
			this.$emit('reference-updated', {
				entity: event,
				referenceType: this.formField.referenceCreation.referenceType,
				field: this.formField.value,
			});
		},
		handleFocus(event) {
			this.$emit('focus', event);
			this.search = null;
			if (this.value) {
				this.lookupReferenceList(false, null);
			} else {
				this.lookupReferenceList(false, null);
			}
		},
		handleBlur(event) {
			this.$emit('blur', event);
		},
		handleUpdateSearch(event) {
			this.search = event;
			this.offset = 0;
			if (
				this.internalItems.length !== this.fullTotalItemsCount ||
				this.fullTotalItemsCount === 0
			) {
				if (this.value) {
					this.lookupReferenceList(true, event);
				} else {
					this.lookupReferenceList(false, event);
				}
			}
		},
		handleInput(event) {
			this.$emit('input', event);
			this.emitInputEnriched(event);
		},
		emitInputEnriched(event) {
			let enrichedEvent;
			if (event) {
				if (isObject(event)) {
					enrichedEvent = event;
				} else {
					enrichedEvent = this.internalItems?.find((el) => el.id === event);
				}
			}
			this.$emit('inputEnriched', enrichedEvent);
		},
	},
};
</script>

<style scoped>
span.textLoading {
	position: absolute;
	top: 56px;
}
</style>
