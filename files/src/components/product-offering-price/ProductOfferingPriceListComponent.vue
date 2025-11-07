<template>
	<div>
		<entity-list
			v-if="productOffering && productOffering.id"
			:key="renderingKey"
			ref="list"
			permission-type="ProdOfferingPriceChargeKey"
			:card-wrapper="showAsTable"
			entity-type="temporal"
			delegate-creation
			delegate-modification
			:render-as-expandable-list="!showAsTable"
			render-as-expandable-list-show-toggle
			:pre-filter-query="computedPreFilter"
			allow-add-sub-entity-to-active-parent
			emit-entity-collection
			:custom-data-table-item-filter-function="filterHistoricalPriceKeys"
			show-expand
			@initModifyEntityDelegate="initEditingOfPriceKey"
			@entityListRefreshed="handlePriceKeyRefresh"
		>
			<template v-slot:customCreationHeader>
				<entity-creation-button
					:label="computedPriceKeyNewActionLabel"
					permission-type="ProdOfferingPriceChargeKey"
					@create="initCreatePriceKey"
				/>
			</template>

			<template v-slot:tableHeaderActionsPrepend>
				<tooltip-button-wrapper :message="$t('app.label.SHOW_HISTORICAL_PRICES')">
					<entity-data-table-search-chip
						:icon="globalIcons.label.history"
						:active="showHistoricalPrices"
						@click="showHistoricalPrices = !showHistoricalPrices"
					/>
				</tooltip-button-wrapper>
			</template>

			<template v-slot:customPanelHeaderTitle="{ entity }">
				<div>
					<div>
						<product-offering-price-key-current-price-item
							:price-key-id="entity.id"
							:price-items="entity['prodOfferingPriceChargeItem']"
							:currency-id="entity.currencyId"
							class="text-h5"
						/>

						<span class="blue-grey--text">{{ $t('app.label.CURRENT') }}</span>
					</div>

					<div class="py-2 body-1">
						<entity-value-render
							:entity="entity"
							:definition="{
								value: 'prodOfferingPriceSpecId',
								type: 'reference',
								referenceRepositoryName: 'repoProdOfferingPriceSpecification',
								referenceType: 'ProdOfferingPriceSpecification',
							}"
						/>
					</div>

					<versioning-change-request-chips
						:entity="entity"
						:change-request-id="entity.changeRequestId"
						display-change-request
						content-class="d-flex flex-row align-center justify-start flex-wrap py-3"
						style="margin-left: -5px"
					/>
				</div>
			</template>

			<template v-slot:customPanelContent="{ entity }">
				<product-offering-price-key-items-list-component
					:price-key="entity"
					:price-items="entity['prodOfferingPriceChargeItem']"
					:is-one-time-product-offering="computedTemplateOneTimeCharge"
					@refreshPriceItems="refresh"
				/>
				<product-offering-price-key-allowances-list-component :price-key="entity" />
			</template>

			<template v-slot:customTableCol="{ customHeader, entity }">
				<template v-if="customHeader.value === 'prodOfferingPriceChargeItem[0].amount'">
					<product-offering-price-key-current-price-item
						v-if="entity"
						:price-key-id="entity.id"
						:currency-id="entity.currencyId"
						:price-items="entity['prodOfferingPriceChargeItem']"
					>
						<template v-slot:priceItem="{ priceItem, amount, currencyName }">
							<v-chip
								v-if="priceItem"
								color="primary"
								label
								@click.stop="initPriceVersioningSelector(entity)"
							>
								<entity-money-field :value="amount" :currency="currencyName" />
							</v-chip>
							<span v-else>{{ $t('app.label.NO_CURRENT_PRICE_ITEM') }}</span>
						</template>
					</product-offering-price-key-current-price-item>
				</template>
			</template>

			<template v-slot:entityManagementActionsAppend="{ entity }">
				<v-btn icon small class="ml-1" @click.stop="initPriceVersioningSelector(entity)">
					<v-icon size="20">{{ globalIcons.actions.timeline }}</v-icon>
				</v-btn>
			</template>
		</entity-list>

		<div v-if="productOffering">
			<entity-dialog
				v-model="priceKeyDialog"
				width="50vw"
				:title="computedPriceKeyTitle"
				@close="priceKeyManagementDiscarded"
			>
				<template v-slot:default="{ requestClosureConfirmation }">
					<price-key-management-form-component
						v-if="selectedChangeRequest && priceKeyDialog"
						:action-override="tempPriceKeyAction"
						:product-offering="productOffering"
						:price-key="tempPriceKey"
						:product-with-sale-type="computedTemplateProductWithSaleType"
						:default-values="tempPK"
						@priceKeySaved="priceKeySaved"
						@priceKeyManagementDiscarded="priceKeyManagementDiscarded"
						@update="requestClosureConfirmation(true)"
					/>
				</template>
			</entity-dialog>

			<v-dialog
				v-model="priceVersioningDialog"
				max-width="500"
				@click:outside="discardVersionDialog"
			>
				<v-card>
					<v-card-title class="py-4">{{ $t('app.label.SELECT_SCENARIO') }}</v-card-title>
					<v-card-text>
						<v-card
							class="mb-3"
							dark
							color="indigo"
							:disabled="computeButtonDisabled(tempPriceKeyForVersioning, null, true)"
							@click="initVersionPriceKey"
						>
							<v-card-title>
								{{ `${$t('app.label.NEW_VERSION_VERSION_OF')} ${$t('app.pricing.PRICE_KEY')}` }}
							</v-card-title>
							<v-card-subtitle> {{ $t('app.hint.PRICE_KEY_NEW_SCENARIO_HINT') }} </v-card-subtitle>
						</v-card>
						<v-card dark color="teal darken-2" @click="initPriceItemListDialog">
							<v-card-title>
								{{
									`${$t('app.pricing.PRICE_ITEM_MANAGEMENT')} ${$t('app.label.AND')} ${$t(
										'app.label.HISTORY'
									)}`
								}}
							</v-card-title>
							<v-card-subtitle>
								{{ $t('app.hint.PRICE_ITEM_NEW_SCENARIO_HINT') }}
							</v-card-subtitle>
						</v-card>
					</v-card-text>
				</v-card>
			</v-dialog>

			<entity-dialog
				v-if="tempPriceKeyForVersioning"
				v-model="priceItemListDialog"
				:title="`${$t('app.pricing.PRICE_ITEM_VERSION')}s`"
				:width="1000"
				@close="priceItemListDialog = false"
			>
				<template v-slot:default="{ requestClosureConfirmation }">
					<product-offering-price-key-items-list-component
						render-as-table
						:price-key="tempPriceKeyForVersioning"
						:price-items="tempPriceKeyForVersioning['prodOfferingPriceChargeItem']"
						:is-one-time-product-offering="computedTemplateOneTimeCharge"
						@refreshPriceItems="refresh"
						@update="requestClosureConfirmation(true)"
					/>
				</template>
			</entity-dialog>
		</div>

		<entity-dialog
			v-model="wizardDialog"
			:title="`${$t('app.label.NEW_ACTION')} ${$t('app.pricing.PRICE_KEY')}`"
			:width="1000"
			content-class="pa-0"
			@close="discardWizard"
		>
			<template v-slot:default="{ requestClosureConfirmation }">
				<price-management-wizard-component
					v-if="productOffering && template && !destroyWizard"
					:wizard-dialog="wizardDialog"
					:product-offering="productOffering"
					:product-offering-template="template"
					:input-price-key="tempPriceKey"
					:input-old-price-key="tempOldPriceKey"
					:input-price-item="tempPriceItem"
					:action="wizardAction"
					:business-action="businessAction"
					@discardWizard="discardWizard"
					@priceUpdated="refresh"
					@update="requestClosureConfirmation(true)"
				/>
			</template>
		</entity-dialog>

		<user-interface-debug>
			<div>
				{{
					`Selection fetch mode: ${selectionFetchMode}, selection fetch id: ${selectionFetchModeId}`
				}}
			</div>
			<div v-if="!selectionFetchMode">
				{{ $t('app.notification.SELECTION_ACCORDING_GLOBAL_FETCH_MODE') }}
			</div>
		</user-interface-debug>

		<v-alert
			v-if="getDefaultConfigurationValueByName('hideInformationNotes') !== 'Enabled'"
			border="left"
			colored-border
			type="info"
			elevation="1"
			class="my-4 py-4 body-2"
		>
			{{ $t('app.notification.TABLE_SHOWS_PRICES_FOR_ACTUAL_DATE') }}
		</v-alert>
	</div>
</template>

<script>
import { mapGetters, mapState } from 'vuex';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import EntityCreationButton from '../commons/EntityCreationButton';
import EntityMoneyField from '@/components/commons/EntityMoneyField';
import EntityDialog from '@/components/commons/EntityDialog';
import PriceKeyManagementFormComponent from '@/components/product-offering-price/single-components/PriceKeyManagementFormComponent';
import PriceManagementWizardComponent from '@/components/product-offering-price/wizard-components/PriceManagementWizardComponent';
import { v4 as uuidv4 } from 'uuid';
import cloneDeep from 'lodash-es/cloneDeep';
import UserInterfaceDebug from '@/components/commons/utils/UserInterfaceDebug';
import EntityList from '@/components/commons/EntityList';
import ProductOfferingPriceKeyCurrentPriceItem from '@/components/product-offering-price/ProductOfferingPriceKeyCurrentPriceItem';
import ProductOfferingPriceKeyItemsListComponent from '@/components/product-offering-price/ProductOfferingPriceKeyItemsListComponent';
import EntityValueRender from '@/components/commons/EntityValueRender';
import VersioningChangeRequestChips from '@/components/commons/VersioningChangeRequestChips';
import ProductOfferingPriceKeyAllowancesListComponent from '@/components/product-offering-price/ProductOfferingPriceKeyAllowancesListComponent';
import TooltipButtonWrapper from '@/components/commons/utils/TooltipButtonWrapper';
import EntityDataTableSearchChip from '@/components/commons/EntityDataTableSearchChip';

export default {
	name: 'ProductOfferingPriceListComponent',
	components: {
		EntityDataTableSearchChip,
		TooltipButtonWrapper,
		ProductOfferingPriceKeyAllowancesListComponent,
		VersioningChangeRequestChips,
		EntityValueRender,
		ProductOfferingPriceKeyItemsListComponent,
		ProductOfferingPriceKeyCurrentPriceItem,
		EntityMoneyField,
		EntityList,
		UserInterfaceDebug,
		PriceManagementWizardComponent,
		PriceKeyManagementFormComponent,
		EntityDialog,
		EntityCreationButton,
	},
	props: {
		productOffering: {
			type: Object,
			required: true,
		},
		productOfferingTemplate: {
			type: Object,
		},
	},
	data() {
		return {
			pricePolicyConditions: [],
			expandFields: [
				{
					value: 'id',
					text: 'Id',
				},
				{
					value: 'name',
					text: 'Name',
				},
			],
			priceKeyDialog: false,
			priceKeyNewVersionDialog: false,
			tempPriceItem: null,
			tempPriceKey: null,
			tempOldPriceKey: null,
			tempPriceKeyAction: 'create',
			selectionFetchMode: null,
			selectionFetchModeId: null,
			subscription: null,
			// eslint-disable-next-line @intlify/vue-i18n/no-raw-text
			template: null,
			priceVersioningDialog: false,
			priceItemListDialog: false,
			tempPriceKeyForVersioning: null,
			tempPK: null,
			wizardDialog: false,
			wizardAction: 'create',
			destroyWizard: true,
			businessAction: 'create',
			showAsTable: false,
			showHistoricalPrices: false,
			renderingKey: 'def__0000',
		};
	},
	computed: {
		...mapState('catalog', ['fetchMode', 'fetchModeId']),
		...mapState('versioning', ['selectedChangeRequest']),
		...mapGetters('versioning', ['getChangeRequestById']),
		...mapGetters('config', {
			getDefaultConfigurationValueByName: 'getDefaultConfigurationValueByName',
		}),
		computedPreFilter() {
			return `prodOfferingId==${this.productOffering.id}`;
		},
		computedTemplateProductWithSaleType() {
			return !!this.template?.isProductWithSaleType;
		},
		computedTemplateOneTimeCharge() {
			return !!this.template?.['isOneTimeOffering'];
		},
		computedPriceKeyNewActionLabel() {
			return `${this.$t('app.label.NEW_ACTION')} ${this.$t('app.pricing.PRICE_KEY')}`;
		},
		computedPriceKeyTitle() {
			return this.tempPriceKeyAction === 'create'
				? this.computedPriceKeyNewActionLabel
				: `${this.$t('app.label.EDIT_ACTION')} ${this.$t('app.pricing.PRICE_KEY')}`;
		},
	},
	watch: {
		productOffering: {
			handler() {
				this.renderingKey = uuidv4();
				this.fetchPricePolicyConditions();
				this.fetchTemplate();
			},
			deep: true,
		},
	},
	mounted() {
		if (this.productOffering) {
			this.fetchPricePolicyConditions();
			this.fetchTemplate();
		}
	},
	methods: {
		refresh() {
			this.$refs?.list?.fetch();
		},
		fetchPricePolicyConditions() {
			if (this.productOffering) {
				let lFetchMode = this.selectionFetchMode ? this.selectionFetchMode : this.fetchMode;
				let lFetchModeId = this.selectionFetchMode ? this.selectionFetchModeId : this.fetchModeId;

				RepositoryFactory.get('repoProductOfferingTemplate')
					.getPOPPolicyConditions(this.productOffering['templateId'], lFetchMode, lFetchModeId)
					.then((response) => {
						this.pricePolicyConditions = response.data;
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			}
		},
		getPriceConditionById(id) {
			if (this.pricePolicyConditions && this.pricePolicyConditions.length > 0) {
				let result = this.pricePolicyConditions.find((el) => el.id === id);
				return result ? result : id;
			} else {
				return id;
			}
		},
		// PRICE KEY
		initCreatePriceKey() {
			this.tempPriceKeyAction = 'create';
			this.businessAction = 'create';
			this.wizardAction = 'create';
			this.tempOldPriceKey = null;
			this.tempPriceKey = Object.assign({}, null);
			this.wizardDialog = true;
			this.destroyWizard = false;
		},
		initVersionPriceKey() {
			this.wizardAction = 'edit';
			this.businessAction = 'version';
			this.tempOldPriceKey = Object.assign({}, this.tempPriceKeyForVersioning);
			let tempPriceKeyForNew = Object.assign({}, this.tempPriceKeyForVersioning);
			delete tempPriceKeyForNew['id'];
			delete tempPriceKeyForNew['uniqueId'];
			delete tempPriceKeyForNew['version'];
			delete tempPriceKeyForNew['type'];
			delete tempPriceKeyForNew['availableFrom'];
			delete tempPriceKeyForNew['availableTo'];
			delete tempPriceKeyForNew['prodOfferingPriceChargeItem'];
			this.tempPriceKey = Object.assign({}, tempPriceKeyForNew);
			this.wizardDialog = true;
			this.destroyWizard = false;
		},
		discardWizard() {
			this.tempPriceKey = null;
			this.tempPriceItem = null;
			this.tempOldPriceKey = null;
			this.wizardAction = 'create';
			this.wizardDialog = false;
			this.destroyWizard = true;
		},
		discardVersionDialog() {
			this.tempPriceKeyForVersioning = null;
		},
		initEditingOfPriceKey(value) {
			this.tempPriceKey = Object.assign({}, value);
			this.tempPriceKeyAction = 'edit';
			this.priceKeyDialog = true;
		},
		priceKeySaved() {
			this.priceKeyDialog = false;
			this.priceKeyNewVersionDialog = false;
			this.priceVersioningDialog = false;
			this.tempPriceKey = cloneDeep(null);
			this.refresh();
		},
		priceKeyManagementDiscarded() {
			this.priceKeyDialog = false;
			this.priceKeyNewVersionDialog = false;
			this.tempPriceKey = Object.assign({}, null);
		},
		fetchTemplate() {
			if (this.productOffering) {
				let templateId = this.productOffering.templateId;
				RepositoryFactory.get('repoProductOfferingTemplate')
					.get(templateId)
					.then((response) => {
						this.template = response.data[0];
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			}
		},
		initPriceVersioningSelector(item) {
			this.tempPriceKeyForVersioning = item;
			this.priceVersioningDialog = true;
		},
		initPriceItemListDialog() {
			this.priceItemListDialog = true;
		},
		computedParentEntityChangeRequest(parentEntity, parentEntityChangeRequestId) {
			if (parentEntity) return this.getChangeRequestById(parentEntity.changeRequestId);
			if (parentEntityChangeRequestId)
				return this.getChangeRequestById(parentEntityChangeRequestId);

			return null;
		},
		computeButtonDisabled(
			parentEntity,
			parentEntityChangeRequestId,
			allowAddSubEntityToActiveParent
		) {
			const actionsNoDisable = false;

			if (actionsNoDisable) return false;
			if (!this.selectedChangeRequest) return true;
			if (
				this.tempPriceKeyForVersioning &&
				this.tempPriceKeyForVersioning['availableTo'] &&
				this.getDefaultConfigurationValueByName('allowVersionClosedPrice') !== 'Enabled'
			) {
				return true;
			}

			if (parentEntity || parentEntityChangeRequestId)
				if (allowAddSubEntityToActiveParent) {
					if (
						this.computedParentEntityChangeRequest(parentEntity, parentEntityChangeRequestId).branch
							.isActive
					) {
						return false;
					} else
						return (
							this.selectedChangeRequest.id !==
							this.computedParentEntityChangeRequest(parentEntity, parentEntityChangeRequestId).id
						);
				} else if (parentEntity && parentEntity.version && parentEntity.version !== 1) {
					//this is a temporal entity and it was activated in previous CR
					return true;
				} else if (
					this.computedParentEntityChangeRequest(parentEntity, parentEntityChangeRequestId).branch
						.isActive
				) {
					return true;
				} else {
					return (
						this.selectedChangeRequest.id !==
						this.computedParentEntityChangeRequest(parentEntity, parentEntityChangeRequestId).id
					);
				}
			return this.selectedChangeRequest == null || this.selectedChangeRequest.branch.isActive;
		},
		filterHistoricalPriceKeys(el) {
			if (this.showHistoricalPrices) {
				return true;
			}
			return !el['availableTo'] || this.$moment().unix() <= this.$moment(el['availableTo']).unix();
		},
		handlePriceKeyRefresh(event) {
			if (event && this.tempPriceKeyForVersioning && this.tempPriceKeyForVersioning.id) {
				this.tempPriceKeyForVersioning = event.find((el) => {
					return (el.id = this.tempPriceKeyForVersioning.id);
				});
			}
		},
	},
};
</script>

<style scoped></style>
