<template>
	<div v-if="quoteInternal">
		<v-card class="d-flex flex-row align-center justify-space-between mb-2 pa-3" elevation="1">
			<div class="text-h6">{{ quoteInternal.name }}</div>
			<div>
				<v-btn color="primary" class="mr-2" @click="$emit('refresh', quoteInternal.id)">
					{{ $t('app.label.REFRESH') }}
				</v-btn>
				<v-btn color="primary" class="mr-2" @click="$emit('reset')">
					{{ $t('app.quote.RESET') }}
				</v-btn>
				<v-btn color="primary" class="mr-2" @click="$emit('cancel')">
					{{ $t('app.quote.CANCEL_QUOTE') }}
				</v-btn>
				<v-btn color="primary" @click="$emit('close')">{{ $t('app.quote.CLOSE_QUOTE') }}</v-btn>
			</div>
		</v-card>
		<v-expansion-panels v-model="panels" multiple>
			<v-expansion-panel>
				<v-expansion-panel-header>
					{{ $t('app.quote.QUOTE_SUMMARY') }}
				</v-expansion-panel-header>
				<v-expansion-panel-content>
					<v-row>
						<template v-if="quoteInternal">
							<v-col>
								<entity-flat-list-header
									:entity="quoteInternal"
									headers-name="headersQuote"
									single-column
								/>
							</v-col>
							<v-col>
								<template v-if="quoteInternal['quoteTotalPrice']">
									<div
										v-for="[idx, price] of quoteInternal['quoteTotalPrice'].entries()"
										:key="idx"
									>
										<v-card
											class="d-flex flex-row align-start justify-space-between mb-1 pa-1 body-2"
											elevation="0"
										>
											<div class="pigeon--text body-2">
												{{
													`${price['priceType']} (${
														price['priceCurrency'] ? price['priceCurrency'] : 'N/A'
													}) ${
														price['recurringChargePeriod'] ? price['recurringChargePeriod'] : ''
													}`
												}}
											</div>
											<div class="text-right body-1">
												<div v-if="price['price']['valueIncludingTaxRounded']">
													{{ `incl Tax ${price['price']['valueIncludingTaxRounded']}` }}
												</div>
												<div v-if="price['price']['valueExcludingTaxRounded']">
													{{ `excl Tax ${price['price']['valueExcludingTaxRounded']}` }}
												</div>
											</div>
										</v-card>
									</div>
								</template>
							</v-col>
						</template>
						<template v-else>
							<v-col class="text-center">
								{{ $t('app.label.NO_DATA') }}
							</v-col>
						</template>
					</v-row>
				</v-expansion-panel-content>
			</v-expansion-panel>

			<v-expansion-panel>
				<v-expansion-panel-header>
					<div class="d-flex align-center">
						<div class="mr-2">
							{{ $t('app.quote.ALERT_ITEMS') }}
						</div>
						<div v-if="quote['alertItems']" class="font-weight-bold d-flex align-center">
							<span class="mr-1">{{ `[${quote['alertItems'].length}]` }}</span>
							<v-icon color="red" size="16">{{ globalIcons.label.alert }}</v-icon>
						</div>
					</div>
				</v-expansion-panel-header>
				<v-expansion-panel-content>
					<template v-if="quote['alertItems'] && quote['alertItems'].length > 0">
						<v-alert
							v-for="alertItem of quote['alertItems']"
							:key="alertItem.id"
							border="left"
							colored-border
							type="error"
							elevation="1"
							class="body-2"
						>
							<div>{{ alertItem.message.code }}</div>
							<div>{{ alertItem.message.defaultMessage }}</div>
							<div>
								{{
									`${$t('app.label.LEVEL')}: ${alertItem['alertLevel']}. ${$t('app.label.RULE')}: ${
										alertItem['ruleId']
									}`
								}}
							</div>
						</v-alert>
					</template>
					<template v-else>
						<div class="text-center body-2 pigeon--text">{{ $t('app.quote.NO_ALERT_ITEMS') }}</div>
					</template>
				</v-expansion-panel-content>
			</v-expansion-panel>

			<v-expansion-panel>
				<v-expansion-panel-header>
					{{ $t('app.quote.QUOTE_ITEMS') }}
				</v-expansion-panel-header>
				<v-expansion-panel-content>
					<entity-tree-data-table
						:entities="quoteItemsTree"
						headers-name="treeQuoteItem"
						:inject-versioning="false"
						:inject-actions="false"
						@refreshTreeTableData="init"
					>
						<template v-slot:headerActions>
							<v-btn color="primary" @click="addQuoteItemDialog = true">
								{{ $t('app.quote.ADD_QUOTE_ITEM') }}
							</v-btn>
						</template>

						<template v-slot:item.name="{ entity }">
							<entity-value-render
								:entity="entity"
								fetch-reference
								:definition="{
									value: 'name',
									type: 'reference',
									referenceRepositoryName: 'repoProductOffering',
									link: true,
								}"
							/>
						</template>
						<template v-slot:item.amount="{ entity }">
							<div
								v-if="entity.id === entity['rootQuoteItemId']"
								class="d-flex flex-row align-center"
							>
								<v-text-field
									v-model="entity.amount"
									filled
									rounded
									dense
									hide-details
									single-line
									type="number"
									style="min-width: 70px !important"
								/>
								<v-btn
									class="ml-1"
									icon
									:loading="loading"
									@click="handleSetAmount(entity, entity.amount)"
								>
									<v-icon>{{ globalIcons.actions.confirm }}</v-icon>
								</v-btn>
							</div>
						</template>
						<template v-slot:item.prices.RC="{ entity, header }">
							<quote-item-price-renderer
								:entity="entity"
								:price-header="header"
								enable-price-override
								@patchPrice="handlePatchPrice"
								@patchPriceAlteration="handlePatchPriceAlteration"
								@patch="handlePatch"
								@reset="$emit('reset')"
							/>
						</template>
						<template v-slot:item.prices.NRC="{ entity, header }">
							<quote-item-price-renderer
								:entity="entity"
								:price-header="header"
								enable-price-override
								@patchPrice="handlePatchPrice"
								@patchPriceAlteration="handlePatchPriceAlteration"
								@patch="handlePatch"
								@reset="$emit('reset')"
							/>
						</template>
						<template v-slot:item.prices.TotalRC="{ entity, header }">
							<quote-item-price-renderer :entity="entity" :price-header="header" />
						</template>
						<template v-slot:item.prices.TotalNRC="{ entity, header }">
							<quote-item-price-renderer :entity="entity" :price-header="header" />
						</template>

						<template v-slot:item.product.characteristic="{ entity }">
							<quote-item-characteristics-render :entity="entity" />
						</template>

						<template v-slot:item.alerts="{ entity }">
							<quote-item-alert-renderer :entity="entity" :alerts="computedAlertItems" />
						</template>

						<template v-slot:item.actions="{ entity }">
							<div class="d-flex flex-row align-center justify-end">
								<v-btn icon @click="handleInitConfigQuoteItem(entity)">
									<v-icon size="18">{{ globalIcons.actions.edit }}</v-icon>
								</v-btn>
								<v-btn class="ml-2" icon @click="handleRemoveQuoteItemImmediate(entity.id)">
									<v-icon size="18">{{ globalIcons.actions.delete }}</v-icon>
								</v-btn>
							</div>
						</template>
					</entity-tree-data-table>
				</v-expansion-panel-content>
			</v-expansion-panel>

			<v-expansion-panel>
				<v-expansion-panel-header>
					{{ $t('app.quote.QUOTE_JSON') }}
				</v-expansion-panel-header>
				<v-expansion-panel-content>
					<configuration-json-editor
						v-model="quoteInternal"
						show-controls
						:save-button-name="$t('app.label.PATCH')"
						:loading="loading"
						@json-save="$emit('patch', $event)"
					>
					</configuration-json-editor>
				</v-expansion-panel-content>
			</v-expansion-panel>
		</v-expansion-panels>

		<entity-dialog
			v-model="addQuoteItemDialog"
			width="400"
			:title="$t('app.quote.ADD_QUOTE_ITEM')"
			@close="addQuoteItemDialog = false"
		>
			<template v-if="addQuoteItemDialog">
				<entity-form-reference-field
					v-model="topQuoteItemId"
					:form-field="{
						type: 'reference',
						referenceRepositoryName: 'repoProductOfferingTLO',
					}"
					:label="$t('app.label.PRODUCT_OFFERING')"
					filled
					rounded
				/>
				<entity-form-reference-field
					v-model="topQuoteItemMarketId"
					:form-field="{
						type: 'reference',
						referenceRepositoryName: 'repoMarket',
					}"
					:label="$t('app.entity.MARKET')"
					filled
					rounded
				/>
				<div class="py-1">
					<v-btn color="primary" class="mr-2" @click="handleAddTopQuoteItem">
						{{ $t('app.label.ADD') }}
					</v-btn>
					<secondary-button @click="handleCancelAddTopQuoteItem">
						{{ $t('app.label.CANCEL_ACTION') }}
					</secondary-button>
				</div>
			</template>
		</entity-dialog>

		<entity-dialog
			v-model="configQuoteItemDialog"
			:title="$t('app.quote.QUOTE_ITEM_CONFIG')"
			:width="900"
			@close="discardConfigQuoteItem"
		>
			<template v-if="configQuoteItemDialog">
				<div v-if="editingQuoteItem" class="px-1">
					<v-row class="body-1 black--text font-weight-bold mt-2">
						<v-col>{{ $t('app.entity.CHARACTERISTICS') }}</v-col>
						<v-col>{{ $t('app.entity.RELATIONS') }}</v-col>
					</v-row>
					<v-row>
						<v-col>
							<quote-item-config-characteristics
								:entity="editingQuoteItem"
								@patchCharacteristicValue="handlePatchCharacteristicValue"
								@patchAttributeValue="handlePatchAttributeValue"
							/>
						</v-col>
						<v-col>
							<quote-item-config-child-relations
								:product-offering-id="editingQuoteItem['productOffering']['id']"
								:quote-item="editingQuoteItem"
								:quote="quoteInternal"
								@addQuoteItem="handleAddChildQuoteItem"
								@removeQuoteItem="handleRemoveQuoteItem"
							/>
						</v-col>
					</v-row>
					<v-row class="d-flex flex-row align-center py-2">
						<v-col>
							<v-btn color="primary" class="mr-2" @click="handleApplyConfigQuoteItem">
								{{ $t('app.label.APPLY') }}
							</v-btn>
							<secondary-button @click="discardConfigQuoteItem">
								{{ $t('app.label.CANCEL_ACTION') }}
							</secondary-button>
						</v-col>
					</v-row>
				</div>
			</template>
		</entity-dialog>
	</div>
</template>

<script>
import EntityTreeDataTable from '@/components/commons/EntityTreeDataTable';
import ArrayToTree from 'array-to-tree';
import ConfigurationJsonEditor from '@/components/commons/ConfigurationJsonEditor';
import cloneDeep from 'lodash-es/cloneDeep';
import EntityFlatListHeader from '@/components/commons/EntityFlatListHeader';
import EntityValueRender from '@/components/commons/EntityValueRender';
import EntityDialog from '@/components/commons/EntityDialog';
import EntityFormReferenceField from '@/components/commons/EntityFormReferenceField';
import SecondaryButton from '@/components/commons/utils/SecondaryButton';
import QuoteItemConfigCharacteristics from '@/components/settings/environment/quote/QuoteItemConfigCharacteristics';
import QuoteItemConfigChildRelations from '@/components/settings/environment/quote/QuoteItemConfigChildRelations';
import { v4 as uuidv4 } from 'uuid';
import QuoteItemPriceRenderer from '@/components/settings/environment/quote/QuoteItemPriceRenderer';
import QuoteItemCharacteristicsRender from '@/components/settings/environment/quote/QuoteItemCharacteristicsRender';
import QuoteItemAlertRenderer from '@/components/settings/environment/quote/QuoteItemAlertRenderer';
import { mapGetters } from 'vuex';

export default {
	name: 'QuoteRenderer',
	components: {
		QuoteItemAlertRenderer,
		QuoteItemCharacteristicsRender,
		QuoteItemPriceRenderer,
		QuoteItemConfigChildRelations,
		QuoteItemConfigCharacteristics,
		SecondaryButton,
		EntityFormReferenceField,
		EntityDialog,
		EntityValueRender,
		EntityFlatListHeader,
		ConfigurationJsonEditor,
		EntityTreeDataTable,
	},
	props: {
		quoteId: {
			type: String,
		},
		quote: {
			type: Object,
		},
		loading: {
			type: Boolean,
		},
	},
	data() {
		return {
			panels: [0, 2],
			quoteInternal: null,
			quoteItemsTree: [],
			addQuoteItemDialog: false,
			topQuoteItemId: null,
			topQuoteItemMarketId: null,
			showQuoteSummary: true,
			showQuoteItems: true,
			showAlertItems: false,
			showQuoteJSON: false,
			editingQuoteItem: null,
			configQuoteItemDialog: false,
		};
	},
	computed: {
		...mapGetters('quoteTesting', {
			getQuote: 'getQuote',
		}),
		computedAlertItems() {
			return this.quoteInternal?.['alertItems'] ?? [];
		},
	},
	mounted() {
		this.init();
	},
	methods: {
		init() {
			this.quoteInternal = null;
			this.quoteItemsTree = [];

			this.quoteInternal = cloneDeep(this.quote);

			let tempTree = ArrayToTree(
				this.initPreStructureQuoteItems(this.quoteInternal?.['quoteItem']),
				{
					parentProperty: 'parentQuoteItemId',
				}
			);

			this.quoteItemsTree = tempTree;
		},
		initPreStructureQuoteItems(quoteItems) {
			let result =
				quoteItems?.map((el) => {
					let prices = {};
					for (let price of el?.['quoteItemPrice']) {
						let tempPriceType = price['priceType'].replace(' ', '');
						if (!prices[tempPriceType]) {
							prices[tempPriceType] = [];
						}

						prices[tempPriceType].push({
							...price,
							priceType: tempPriceType,
						});
					}

					return {
						key: el.id,
						data: {
							name: el?.['productOffering']?.['id'],
							prices: prices,
							...el,
						},
						parentQuoteItemId: el?.['parentQuoteItemId'],
						id: el.id,
					};
				}) ?? [];

			return result;
		},
		handlePatchPrice(event) {
			this.overridePrice({
				quoteItemId: event.quoteItemId,
				priceType: event.priceType,
				isOverridden: event.payload.overridden,
				overriddenValue: event.payload.overriddenValue,
			});
		},
		handlePatchPriceAlteration(event) {
			this.patchPriceAlteration({
				quoteItemId: event.quoteItemId,
				priceType: event.priceType,
				priceAlterationId: event.priceAlterationId,
				applied: !!event?.payload?.applied,
				action: event?.payload?.action,
			});
		},
		handlePatchCharacteristicValue(event) {
			this.setCharacteristicValue({
				quoteItemId: event.quoteItemId,
				characteristicId: event.characteristicId,
				rawValue: event.payload['rawValue'][0],
			});
		},
		handlePatchAttributeValue(event) {
			this.setQuoteItemAttributeValue({
				quoteItemId: event.quoteItemId,
				attributeKey: event.attributeKey,
				rawValue: event.payload,
			});
		},
		handleSetAmount(item, amount) {
			if (item.id === item['rootQuoteItemId']) {
				this.setQuoteItemAttributeValue({
					quoteItemId: item.id,
					attributeKey: 'amount',
					rawValue: amount,
				});
				this.handlePatch();
			} else {
			}
		},
		handleAddTopQuoteItem() {
			if (this.topQuoteItemId !== null && this.topQuoteItemMarketId !== null) {
				this.addQuoteItem({
					offeringId: this.topQuoteItemId,
					parentQuoteItemId: null,
					marketId: this.topQuoteItemMarketId,
					distributionChannelId: null,
				});
				this.handlePatch();
				this.handleCancelAddTopQuoteItem();
			}
		},
		handleCancelAddTopQuoteItem() {
			this.addQuoteItemDialog = false;
			this.topQuoteItemId = null;
			this.topQuoteItemMarketId = null;
		},
		handleInitConfigQuoteItem(event) {
			this.editingQuoteItem = cloneDeep(event);
			this.configQuoteItemDialog = true;
		},
		handleApplyConfigQuoteItem() {
			this.handlePatch();
			this.discardConfigQuoteItem();
		},
		discardConfigQuoteItem() {
			this.editingQuoteItem = null;
			this.configQuoteItemDialog = false;
		},
		handleAddChildQuoteItem(event) {
			this.addQuoteItem({
				offeringId: event.id,
				parentQuoteItemId: this.editingQuoteItem.id,
				marketId: this.editingQuoteItem.marketId,
				distributionChannelId: this.editingQuoteItem.distributionChannelId,
			});
		},
		handleRemoveQuoteItemImmediate(event) {
			this.handleRemoveQuoteItem(event);
			this.handlePatch();
		},
		handleRemoveQuoteItem(event) {
			let itemsToRemove = this.filterQuoteItemListById(event);
			for (let itemId of itemsToRemove) {
				this.removeItemById({ quoteItemId: itemId });
			}
		},
		handlePatch() {
			this.$emit('patch', this.quoteInternal);
		},
		/**
		 *  Quote Mutation Operations
		 * */
		addQuoteItem({ offeringId, parentQuoteItemId, marketId, distributionChannelId }) {
			if (!this.quoteInternal?.['quoteItem']) {
				this.quoteInternal['quoteItem'] = [];
			}
			this.quoteInternal['quoteItem'].push({
				id: uuidv4(),
				action: 'ADD',
				state: 'OPEN',
				productOffering: {
					id: offeringId,
				},
				marketId: marketId,
				distributionChannelId: distributionChannelId
					? distributionChannelId
					: this.quoteInternal?.distributionChannelId,
				parentQuoteItemId: parentQuoteItemId ? parentQuoteItemId : null,
			});
		},
		removeItemById({ quoteItemId }) {
			let tempQuoteItemList = this.quoteInternal?.['quoteItem']?.filter(
				(el) => el.id !== quoteItemId
			);
			this.quoteInternal['quoteItem'] = tempQuoteItemList;
		},
		removeQuoteItemByOfferingId({ offeringId, parentQuoteItemId }) {
			if (parentQuoteItemId) {
				this.quoteInternal['quoteItem'] = this.quoteInternal?.['quoteItem']?.filter(
					(el) => el.productOffering.id !== offeringId && el.parentId !== parentQuoteItemId
				);
			} else {
				this.quoteInternal['quoteItem'] = this.quoteInternal?.['quoteItem']?.filter(
					(el) => el.productOffering.id !== offeringId
				);
			}
		},
		overridePrice({ quoteItemId, priceType, isOverridden, overriddenValue }) {
			let tempPrice = this.quoteInternal?.['quoteItem']
				.find((el) => el.id === quoteItemId)
				?.['quoteItemPrice']?.find((el1) => el1.priceType === priceType);
			if (tempPrice) {
				tempPrice['price'] = {
					...tempPrice['price'],
					overridden: isOverridden,
					overriddenValue: overriddenValue,
				};

				this.$emit('patch', this.quoteInternal);
			} else {
				this.$log.error('Cannot find price to patch', priceType);
			}
		},
		patchPriceAlteration({ quoteItemId, priceType, priceAlterationId, applied, action }) {
			let tempPrice = this.quoteInternal?.['quoteItem']
				.find((el) => el.id === quoteItemId)
				?.['quoteItemPrice']?.find((el1) => el1.priceType === priceType);
			if (tempPrice) {
				let tempPriceAlteration = tempPrice?.['priceAlteration']?.find(
					(el) => el.id === priceAlterationId
				);

				if (tempPriceAlteration) {
					tempPriceAlteration['applied'] = applied;
					tempPriceAlteration['action'] = action;
				} else {
					this.$log.error('Cannot find price alteration to patch', priceType, priceAlterationId);
				}
			} else {
				this.$log.error('Cannot find price to patch', priceType);
			}
		},
		setCharacteristicValue({ quoteItemId, characteristicId, rawValue }) {
			let tempProduct = this.quoteInternal?.['quoteItem'].find((el) => el.id === quoteItemId)?.[
				'product'
			];
			let tempChar = this.quoteInternal?.['quoteItem']
				.find((el) => el.id === quoteItemId)
				?.['product']?.['characteristic']?.find((el1) => el1.id === characteristicId);

			if (tempChar) {
				tempChar['rawValue'] = [rawValue];
			} else {
				let newChar = {
					id: characteristicId,
					rawValue: [rawValue],
				};
				if (tempProduct['characteristic']) {
					tempProduct['characteristic'].push(newChar);
				} else {
					tempProduct['characteristic'] = [];
					tempProduct['characteristic'].push(newChar);
				}
			}
		},
		setQuoteItemAttributeValue({ quoteItemId, attributeKey, rawValue }) {
			let tempProduct = this.quoteInternal?.['quoteItem'].find((el) => el.id === quoteItemId);

			tempProduct[attributeKey] = rawValue;
		},
		filterQuoteItemListById(quoteItemId) {
			function filterChildren(items, quoteItemId, result) {
				result.push(
					...items.filter((el) => {
						if (el.parentQuoteItemId === quoteItemId) {
							filterChildren(items, el.id, result);
							return true;
						} else {
							return false;
						}
					})
				);
			}

			let result = [];
			filterChildren(this.quoteInternal?.['quoteItem'] ?? [], quoteItemId, result);
			result = result.map((el) => el.id);
			result.push(quoteItemId);
			return result;
		},
	},
};
</script>

<style scoped></style>
