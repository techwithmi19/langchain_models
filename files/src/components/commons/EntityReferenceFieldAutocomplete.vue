<template>
	<div v-if="cardRender">
		<slot name="cardRender" :items="computedItems">
			<div class="py-3">
				<div class="pb-3 d-flex flex-row align-center justify-space-between">
					<div class="mr-3">{{ label }}</div>
					<!--					<div class="flex-grow-1">-->
					<!--						<v-text-field-->
					<!--							v-model="searchInput"-->
					<!--							filled-->
					<!--							rounded-->
					<!--							dense-->
					<!--							hide-details-->
					<!--							single-line-->
					<!--							clearable-->
					<!--							:disabled="disabled"-->
					<!--							:append-icon="globalIcons.actions.search"-->
					<!--							:label="$t('app.label.SEARCH')"-->
					<!--							:placeholder="$t('app.label.SEARCH')"-->
					<!--							@input="$emit('updateSearch', $event)"-->
					<!--						/>-->
					<!--					</div>-->
				</div>
				<v-row>
					<v-col v-for="item of items" :key="item.id" cols="4">
						<!--						:dark="value && item.id === value.id"-->
						<v-card
							elevation="1"
							class="pa-3"
							:class="value && item.id === value.id ? 'autocomplete-active-card' : ''"
							:disabled="disabled"
							@click="
								() => {
									handleInput(item);
									$emit('blur');
								}
							"
						>
							<slot name="cardRenderBody" :item="item">
								<div class="d-flex flex-row align-center py-2">
									<entity-status-icon
										v-if="item.changeRequestId"
										:change-request-id="item.changeRequestId"
										class="mr-1"
									/>
									<div v-if="menuItemsTextNoTruncate">{{ item['name'] }}</div>
									<entity-truncated-field
										v-else
										ref="textField"
										:field-text="item['name']"
										class="font-weight-medium"
									/>
								</div>
								<div class="py-2">
									<slot name="cardRenderBodyDetails" :item="item"></slot>
								</div>
								<v-divider />
								<div class="py-1">
									<div class="font-weight-medium">{{ $t('app.entity.CHANGE_REQUEST') }}</div>
									<div v-if="!getChangeRequestById(item.changeRequestId).isMock">
										{{ getChangeRequestById(item.changeRequestId).name }}
									</div>
									<versioning-locked-by-change-request-chips
										class="mr-2"
										:entity="item"
										:change-request-id="getSelectedChangeRequestId"
										show-unlock
										x-small
									/>
								</div>
							</slot>
						</v-card>
					</v-col>
				</v-row>
				<div class="py-2"></div>
			</div>
		</slot>
	</div>
	<v-autocomplete
		v-else
		ref="refField"
		:key="uniqueKey"
		v-model="dataValue"
		:name="computedAutocompleteId"
		:items="computedItems"
		:item-value="itemValue"
		:item-text="itemText"
		:label="label"
		:placeholder="placeholder"
		:readonly="readonly"
		:disabled="disabled"
		:return-object="returnObject"
		:dense="dense"
		:multiple="multiple"
		:clearable="!readonly && !disabled && clearable"
		:cache-items="cacheItems"
		:no-data-text="$t('app.label.NO_DATA_TEXT_SELECT')"
		class="flex-grow-1 autocomplete"
		:error-messages="errorMessages"
		:small-chips="smallChips"
		:deletable-chips="deletableChips"
		:loading="loading"
		:outlined="outlined"
		:background-color="backgroundColor"
		:single-line="singleLine"
		:hide-details="hideDetails"
		:filled="filled"
		:rounded="rounded"
		v-bind="$attrs"
		:no-filter="noFilter"
		hide-no-data
		:menu-props="{
			disabled: enableSearchPopUp,
		}"
		@update:search-input="handleUpdateSearch"
		@change="handleChange"
		@input="handleInput"
		@focus="handleFocus"
		@blur="handleBlur"
		@click:clear="handleClear"
	>
		<!--		append-icon="mdi-chevron-down"-->
		<!--			:prepend-inner-icon="globalIcons.action.magnify"-->
		<template v-slot:append>
			<v-icon v-if="enableSearchPopUp" size="20" @click.stop="showSearchPopUp">
				{{ globalIcons.actions.searchPopUp }}
			</v-icon>
			<v-icon v-else>{{ globalIcons.actions.search }}</v-icon>
		</template>

		<template v-if="multiple" v-slot:selection="{ item }">
			<span :style="wrapMultipleInput ? '' : 'width: 100%'">
				<v-chip
					label
					small
					class="ma-1"
					:class="wrapMultipleInput ? 'autocomplete-chip-wrapped' : 'autocomplete-chip'"
					@click:close="deselectItem(item)"
				>
					<span>
						<v-icon size="16" class="mr-2">{{ globalIcons.actions.confirm }}</v-icon>
					</span>
					<span>
						{{ item.name }}
					</span>
					<span v-if="!item.notRemovable">
						<v-icon size="16" class="ml-2" @click.stop="deselectItem(item)">
							{{ globalIcons.actions.close }}
						</v-icon>
					</span>
					<!--				<entity-truncated-field-->
					<!--					:field-text="item.name"-->
					<!--					:max-length-override="chipFieldTruncateMaxSymbols"-->
					<!--				/>-->
				</v-chip>
			</span>
		</template>

		<template v-slot:append-outer>
			<div class="d-flex flex-row align-center">
				<template
					v-if="
						forceShowRefreshButton ||
						(!readonly && !disabled && !hideRefresh && formAction !== 'view')
					"
				>
					<v-btn icon small @click="lookup">
						<v-icon size="20">{{ globalIcons.actions.refresh }}</v-icon>
					</v-btn>
				</template>
				<!--					<div v-if="referenceCreationDetails ? referenceCreationDetails.enabled : false">-->
				<!--						<v-btn icon small color="primary" @click="createReferenceEntity">-->
				<!--							<v-icon size="20">{{ globalIcons.actions.add }}</v-icon>-->
				<!--						</v-btn>-->
				<!--					</div>-->
				<template v-if="forceShowLink || (!hideLink && !outlined && formAction === 'view')">
					<entity-router-link
						v-if="computedValueObject"
						:entity="computedValueObject"
						icon
						icon-size="20"
						no-text
						icon-color="primary"
					/>
				</template>

				<slot name="appendOuter"></slot>

				<template v-if="enableSearchPopUp">
					<entity-dialog
						v-model="searchDialog"
						:title="
							$t('app.label.SELECT', {
								subject: label,
							})
						"
						@close="closeSearchPop"
					>
						<template>
							<entity-data-table
								:entities="computedItems"
								entity-headers-name="headersReferenceSearch"
								show-select
								:single-select="!multiple"
								:selected-items="selectedItems"
								:search="searchInput"
								:auto-inject-actions="false"
								:server-items-length="lazyMaxItems"
								@entityDataTableRowSelected="handleUpdateSelected"
								@searchInput="handleUpdateSearchPopSearch"
								@entityDataTableOptionsChange="$emit('loadPage', $event)"
							/>
						</template>
					</entity-dialog>
				</template>
			</div>
		</template>

		<template v-slot:prepend-item>
			<div v-if="referenceCreationDetails ? referenceCreationDetails.enabled : false">
				<v-list-item class="white create-new-list-item" @click="createReferenceEntity">
					<v-list-item-content>
						<div class="d-flex flex-row align-center">
							<div>
								<v-icon color="primary" size="18">{{ globalIcons.actions.add }}</v-icon>
							</div>
							<div class="primary--text body-2 font-weight-bold ml-2">
								{{ $t('app.label.CREATE_NEW') }}
							</div>
						</div>
					</v-list-item-content>
				</v-list-item>
			</div>
			<div v-if="multiple && selectAllAction">
				<v-list-item class="px-3" ripple @click="selectAll">
					<v-list-item-action class="mr-3">
						<v-icon :color="computedSelectionColor">{{ computedSelectIcon }}</v-icon>
					</v-list-item-action>
					<v-list-item-content>
						<v-list-item-title>{{ $t('app.label.SELECT_ALL') }}</v-list-item-title>
					</v-list-item-content>
				</v-list-item>
				<v-divider class="mt-2"></v-divider>
			</div>
		</template>

		<template v-slot:item="{ item }">
			<div class="d-flex row--dense align-center body-2 flex-grow-1">
				<v-checkbox
					v-if="selectBox"
					color="primary"
					:input-value="isIncludedItem(item)"
					class="mt-n1"
					hide-details
				/>
				<v-list-item-content>
					<v-list-item-title class="d-flex flex-row align-center">
						<entity-status-icon
							v-if="item.changeRequestId && !hideChangeRequest"
							:change-request-id="item.changeRequestId"
						/>
						<div v-if="menuItemsTextNoTruncate">{{ item['name'] }}</div>
						<entity-truncated-field
							v-else
							ref="textField"
							:field-text="item[itemText]"
							:max-length-override="computedItemTextLength"
						/>
					</v-list-item-title>
					<v-list-item-subtitle v-if="!hideSubtitle" class="d-flex flex-row align-center">
						<slot v-if="customSubtitle" name="subtitle" :item="item"></slot>
						<template v-else-if="item.changeRequestId && !hideChangeRequest">
							<div v-if="!getChangeRequestById(item.changeRequestId).isMock">
								{{ getChangeRequestById(item.changeRequestId).name }}
							</div>
							<versioning-locked-by-change-request-chips
								class="mx-2"
								:entity="item"
								:change-request-id="getSelectedChangeRequestId"
								show-unlock
								x-small
							/>
						</template>
					</v-list-item-subtitle>
				</v-list-item-content>
			</div>
		</template>

		<template v-if="lazy && computedDisplayLoadMore" v-slot:append-item>
			<div v-observe-visibility="handleVisibilityChange">
				<v-list-item-content>
					<v-list-item-title class="d-flex flex-row justify-center">
						<span>{{ $t('app.label.LOAD_MORE') }}</span>
					</v-list-item-title>
				</v-list-item-content>
			</div>
		</template>
	</v-autocomplete>
</template>

<script>
import EntityStatusIcon from './EntityStatusIcon';
import EntityTruncatedField from './EntityTruncatedField';
import { mapGetters } from 'vuex';
import EntityRouterLink from '@/components/commons/EntityRouterLink';
import VersioningLockedByChangeRequestChips from '@/components/commons/VersioningLockedByChangeRequestChips';
import { EventBus } from '@/plugins/event-bus';
import round from 'lodash-es/round';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityDataTable from '@/components/commons/EntityDataTable';
import isArray from 'lodash-es/isArray';

export default {
	name: 'EntityReferenceFieldAutocomplete',
	components: {
		EntityDataTable,
		EntityDialog,
		VersioningLockedByChangeRequestChips,
		EntityRouterLink,
		EntityTruncatedField,
		EntityStatusIcon,
	},
	props: {
		items: {
			type: Array,
			required: true,
		},
		// eslint-disable-next-line vue/require-prop-types
		value: {},
		itemValue: {
			type: String,
			default: 'id',
		},
		itemText: {
			type: String,
			default: 'name',
		},
		label: {
			type: String,
			required: true,
		},
		placeholder: {
			type: String,
		},
		readonly: {
			type: Boolean,
		},
		disabled: {
			type: Boolean,
		},
		returnObject: {
			type: Boolean,
		},
		// eslint-disable-next-line vue/require-prop-types
		uniqueKey: {},
		dense: {
			type: Boolean,
		},
		multiple: {
			type: Boolean,
		},
		clearable: {
			type: Boolean,
			default: true,
		},
		hideLink: {
			type: Boolean,
		},
		hideRefresh: {
			type: Boolean,
		},
		errorMessages: {
			type: Array,
		},
		selectAllAction: {
			type: Boolean,
		},
		smallChips: {
			type: Boolean,
		},
		deletableChips: {
			type: Boolean,
		},
		selectBox: {
			type: Boolean,
		},
		referenceCreationDetails: {
			type: Object,
		},
		cacheItems: {
			type: Boolean,
		},
		refreshBackString: {
			type: String,
		},
		loading: {
			type: Boolean,
		},
		disableLocked: {
			type: Boolean,
		},
		outlined: {
			type: Boolean,
		},
		filled: {
			type: Boolean,
		},
		rounded: {
			type: Boolean,
		},
		backgroundColor: {
			type: String,
		},
		hideSubtitle: {
			type: Boolean,
			default: false,
		},
		customSubtitle: {
			type: Boolean,
			default: false,
		},
		hideChangeRequest: {
			type: Boolean,
			default: false,
		},
		singleLine: {
			type: Boolean,
			default: false,
		},
		hideDetails: {
			type: [Boolean, String],
			default: false,
		},
		itemFilter: {
			type: Function,
			default: (item) => {
				return true;
			},
		},
		itemDisabler: {
			type: Function,
			default: (item) => {
				return false;
			},
		},
		chipFieldTruncateMaxSymbols: {
			type: Number,
			default: 15,
		},
		fieldLengthOverride: {
			type: Number,
		},
		formAction: {
			type: String,
		},
		forceShowLink: {
			type: Boolean,
		},
		forceShowRefreshButton: {
			type: Boolean,
		},
		tid: {
			type: String,
		},
		lazy: {
			type: Boolean,
			default: false,
		},
		lazyLimit: {
			type: Number,
		},
		lazyOffset: {
			type: Number,
		},
		lazyMaxItems: {
			type: Number,
		},
		noFilter: {
			type: Boolean,
			default: false,
		},
		wrapMultipleInput: {
			type: Boolean,
			default: false,
		},
		cardRender: {
			type: Boolean,
		},
		enableSearchPopUp: {
			type: Boolean,
			default: false,
		},
		enableSearchPopUpInternalSearch: {
			type: Boolean,
			default: false,
		},
		menuItemsTextNoTruncate: {
			type: Boolean,
			default: false,
		},
	},
	data() {
		return {
			dataValue: this.value,
			searchInput: '',
			searchDialog: false,
			selectedItems: [],
		};
	},
	computed: {
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
			getSelectedChangeRequestId: 'getSelectedChangeRequestId',
		}),
		computedSelectIcon() {
			if (!this.dataValue || this.dataValue.length === 0) return 'mdi-checkbox-blank-outline';
			if (this.dataValue && this.dataValue.length === this.items.length)
				return 'mdi-checkbox-marked';
			return 'mdi-minus-box';
		},
		computedSelectionColor() {
			if (!this.dataValue || this.dataValue.length === 0) return '';
			if (this.dataValue && this.dataValue.length === this.items.length) return 'primary';
			return '';
		},
		computedAutocompleteId() {
			return `autocompleteArea_${this.label}`;
		},
		computedValueObject() {
			return this.returnObject
				? this.dataValue
				: this.items?.find((el) => el[this.itemValue] === this.dataValue);
		},
		computedItems() {
			// if (this.enableSearchPopUp) {
			// 	return [];
			// }

			if (!this.disableLocked) {
				return this.items;
			}
			return this.items
				.map((item) => {
					item.disabled =
						!!item['lockedByChangeRequestId'] &&
						item['lockedByChangeRequestId'] !== this.getSelectedChangeRequestId;
					// || this.itemDisabler(item);
					return item;
				})
				.filter((el) => this.itemFilter(el));
		},
		computedItemTextLength() {
			let bp = this.$vuetify.breakpoint.width;
			if (this.fieldLengthOverride) {
				return this.fieldLengthOverride;
			}
			return round(
				(document.getElementsByName(this.computedAutocompleteId)[0]?.clientWidth - 20) / 5
			);
		},
		computedDisplayLoadMore() {
			return this.lazyMaxItems > this.lazyLimit * (this.lazyOffset + 1);
		},
	},
	watch: {
		value: {
			handler: function (newValue) {
				this.dataValue = newValue;
			},
			deep: true,
		},
	},
	mounted() {
		// Todo: Do we still need this event? EList is not generating it anymore
		EventBus.$on('reference-updated', (payload) => {
			if (this.referenceCreationDetails && payload?.field === this.referenceCreationDetails.field) {
				this.lookup();
				if (payload?.tid === this.tid) {
					this.dataValue = payload?.entity?.id;
					this.$emit('input', payload?.entity?.id);
					this.$emit('blur', payload?.entity?.id);
				}
			}
		});
	},
	beforeDestroy() {
		EventBus.$off('reference-updated', () => {});
	},
	methods: {
		lookup() {
			this.$emit('handleEntityReferenceFieldLookup', this.refreshBackString);
		},
		isIncludedItem(item) {
			if (!this.dataValue) {
				return false;
			}
			if (this.multiple) {
				if (this.returnObject) {
					return this.dataValue.some(
						(localItem) => localItem[this.itemValue] === item[this.itemValue]
					);
				} else {
					return this.dataValue.some((id) => id === item[this.itemValue]);
				}
			} else {
				if (this.returnObject) {
					return item[this.itemValue] === this.dataValue[this.itemValue];
				} else {
					return item[this.itemValue] === this.dataValue;
				}
			}
		},

		selectAll() {
			if (this.dataValue && this.dataValue.length === this.items.length) {
				this.dataValue = [];
			} else {
				this.dataValue = this.items.map((value) => value[this.itemValue]);
			}
			this.handleInput(this.dataValue);
			this.$emit('select-all');
		},
		createReferenceEntity() {
			this.$emit('create-reference-entity', this.referenceCreationDetails);
			this.$emit('createReferenceEntity', this.referenceCreationDetails);
		},

		deselectItem(item) {
			this.dataValue = this.dataValue.filter((el) =>
				this.returnObject ? el?.id !== item.id : el !== item.id
			);
			this.handleChange(this.dataValue);
			this.handleInput(this.dataValue);
		},
		handleVisibilityChange(event) {
			if (event) {
				this.$emit('loadMore');
			}
		},
		handleFocus(event) {
			this.$emit('focus', event);
		},
		handleBlur(event) {
			this.$emit('blur', event);
		},
		handleUpdateSearch(event) {
			this.$emit('updateSearch', event);
		},
		handleInput(value) {
			this.$emit('input', value);
		},
		handleChange(value) {
			this.$emit('handleEntityReferenceFieldChange', value);
		},
		showSearchPopUp() {
			if (this.dataValue) {
				if (this.multiple) {
					this.selectedItems = isArray(this.dataValue)
						? this.dataValue.map((el) => {
								return {
									id: el,
								};
						  })
						: [{ id: this.dataValue }];
				} else {
					this.selectedItems = isArray(this.dataValue) ? this.dataValue : [this.dataValue];
				}
			} else {
				this.selectedItems = [];
			}
			this.searchDialog = true;
		},
		closeSearchPop() {
			this.searchDialog = false;
		},
		handleUpdateSearchPopSearch(event) {
			if (this.enableSearchPopUpInternalSearch) {
				this.searchInput = event;
			} else {
				this.$emit('updateSearch', event);
			}
		},
		handleUpdateSelected(event) {
			if (this.returnObject) {
				if (this.multiple) {
					this.handleInput(event);
				} else {
					this.handleInput(event[0]);
				}
			} else {
				if (this.multiple) {
					this.handleInput(event?.map((el) => el.id));
				} else {
					this.handleInput(event?.map((el) => el.id)?.[0]);
				}
			}
		},
		handleClear() {
			this.selectedItems = [];
		},
	},
};
</script>

<style scoped>
.autocomplete-chip {
	background-color: transparent !important;
	color: black !important;
	padding-left: 5px !important;
	margin-left: 0 !important;
}

.create-new-list-item:hover {
	background-color: transparent !important;
}

.create-new-list-item:hover::before {
	background-color: transparent !important;
}

.autocomplete-chip-wrapped {
	background-color: rgba(213, 220, 227, 0.4) !important;
	color: black !important;
	padding-left: 5px !important;
	margin-left: 0 !important;
}

.autocomplete-active-card {
	border: 2px solid #20a0ff !important;
	border-radius: 6px !important;
}
</style>
