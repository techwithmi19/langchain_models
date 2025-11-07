<template>
	<div v-frag>
		<div v-if="!renderAsTable" class="d-flex flex-row align-center">
			<span class="pr-3 overline">
				{{ $t('app.label.PRICE_HISTORY') }}
			</span>
			<v-divider />
		</div>
		<div v-if="!renderAsTable" class="d-flex">
			<v-slide-group :show-arrows="true" class="py-4 mx-auto">
				<v-slide-item v-for="priceItem in computedPriceItems" :key="priceItem.id" class="my-3">
					<v-card
						class="mr-3 ml-1 price-inline-card-style"
						min-width="250"
						color="blue lighten-5"
						elevation="0"
						@click="initEditingOfPriceItem(priceItem)"
					>
						<v-card-title class="d-flex flex-column align-stretch">
							<div class="d-flex align-center justify-space-between">
								<template v-if="computedCurrentPriceItemId === priceItem.id">
									<v-chip small color="primary">
										{{ $t('app.label.CURRENT') }}
									</v-chip>
								</template>
								<v-spacer />
								<entity-money-field :value="priceItem['amount']" :currency="currency" />
							</div>
							<div v-if="computedPriceKeyWithInstallments" class="d-flex flex-column align-end">
								<entity-money-field :value="priceItem['downPaymentAmount']" :currency="currency" />
								<div style="font-size: 12px; line-height: 10px" class="blue-grey--text">
									{{ $t('app.label.DOWN_PAYMENT') }}
								</div>
							</div>
						</v-card-title>
						<v-divider></v-divider>
						<div class="px-3">
							<div class="d-flex flex-row justify-space-between">
								<div>{{ $t('app.label.APPLIED_FROM') }}</div>
								<entity-value-render
									:entity="priceItem"
									:definition="{ value: 'appliedFrom', type: 'date' }"
								/>
							</div>
							<div class="d-flex flex-row justify-space-between">
								<div>{{ $t('app.label.APPLIED_TO') }}</div>
								<entity-value-render
									:entity="priceItem"
									:definition="{ value: 'appliedTo', type: 'date' }"
								/>
							</div>
						</div>
						<div class="d-flex flex-row justify-end align-center">
							<entity-management-actions
								:entity="priceItem"
								permission-type="ProdOfferingPriceChargeItem"
								no-edit
								@deleteManagedEntity="initRemovalOfPriceItem"
							/>
						</div>
					</v-card>
				</v-slide-item>
				<v-slide-item>
					<v-card class="mr-3 ml-1 d-flex flex-row justify-center elevation-0" min-width="200">
						<div class="d-flex flex-row justify-center align-center">
							<entity-secure-button
								action="create"
								permission-type="ProdOfferingPriceChargeItem"
								:disabled="!!computedVersioningDisabled"
								:disabled-message="computedVersioningDisabled"
							>
								<template v-slot:button="{ disabled, loading, allowed }">
									<v-btn
										icon
										width="80"
										height="80"
										color="primary"
										:loading="loading"
										:disabled="disabled || !allowed"
										@click="initVersioningOfPriceItem"
									>
										<v-icon size="70"> {{ globalIcons.actions.addCircle }} </v-icon>
									</v-btn>
								</template>
							</entity-secure-button>
						</div>
					</v-card>
				</v-slide-item>
			</v-slide-group>
		</div>
		<div v-else>
			<entity-data-table
				:entity-headers-name="computedPriceItemsHeader"
				:entities="priceItems"
				entity-type="temporal"
				class="mt-4"
				sorted-by="appliedFrom"
				sorted-desc
				temporal-entity-allow-delete-only-first-version
				@initEditingOfEntity="initEditingOfPriceItem"
				@initRemovalOfEntity="initRemovalOfPriceItem"
				@refreshDataTableData="refreshPriceItems"
			>
				<template v-slot:tableHeader>
					<div class="d-flex flex-row align-center">
						<entity-secure-button
							action="create"
							permission-type="ProdOfferingPriceChargeItem"
							:label="`${$t('app.label.NEW_ACTION')} ${$t('app.pricing.PRICE_ITEM_VERSION')}`"
							color="primary"
							position="right"
							:disabled="!!computedVersioningDisabled"
							:disabled-message="computedVersioningDisabled"
							@click="initVersioningOfPriceItem"
						/>
					</div>
				</template>
			</entity-data-table>
		</div>

		<entity-dialog
			v-if="priceItemDialog"
			v-model="priceItemDialog"
			width="50vw"
			:title="`${$t('app.label.NEW_ACTION')} ${$t('app.pricing.PRICE_ITEM_VERSION')}`"
			@close="discardPriceItemDialog"
		>
			<v-alert
				v-if="tempPriceItemToClose"
				type="info"
				border="left"
				colored-border
				class="mt-3 elevation-1"
			>
				{{ $t('app.pricing.PRICE_ITEM_CLOSURE_HINT') }}
				<div>
					{{ `${$t('app.label.APPLIED_FROM')}: ${tempPriceItemToClose['appliedFrom']}` }}
				</div>
				<div>
					{{
						`${$t('app.label.APPLIED_TO')}: ${
							tempPriceItemToClose['appliedTo'] ? tempPriceItemToClose['appliedTo'] : '--'
						}`
					}}
				</div>
			</v-alert>
			<entity-form
				:details-fields-name="computedPriceItemsForm"
				:action-override="priceItemDialogAction"
				:input-entity="tempPriceItem"
				:default-values="tempPriceItemDefaults"
				:default-values-locked="false"
				@entityCreationDelegate="handleEntityCreationDelegate"
				@entitySavingDelegateDelta="handleEntitySavingDelegate"
				@actionDiscardCreateEditEntity="discardPriceItemDialog"
			/>
		</entity-dialog>

		<entity-delete
			v-if="priceItemRemovalDialog"
			:entity-short-name="tempPriceItem.type"
			:entity-delete-dialog="priceItemRemovalDialog"
			:entity="tempPriceItem"
			:entity-repository-name="computedRepositoryName"
			:card-wrapper="false"
			:show-title="false"
			@entityDeleted="handleEntityDeleted"
			@disapprove-deletion="discardPriceItemDialog"
		/>
	</div>
</template>

<script>
import EntityMoneyField from '@/components/commons/EntityMoneyField';
import EntityManagementActions from '@/components/commons/EntityManagementActions';
import EntityValueRender from '@/components/commons/EntityValueRender';
import cloneDeep from 'lodash-es/cloneDeep';
import {
	getCurrentPriceItem,
	getLatestPriceItem,
} from '@/components/product-offering-price/ProductOfferingPriceUtils';
import EntityDataTable from '@/components/commons/EntityDataTable';
import EntitySecureButton from '@/components/commons/security/access-control/EntitySecureButton';
import EntityDialog from '@/components/commons/EntityDialog';
import { mapGetters } from 'vuex';
import EntityForm from '@/components/commons/EntityForm';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { TypeMetaFactory } from '@/utils/TypeMetaFactory';
import { EventBus } from '@/plugins/event-bus';
import EntityDelete from '@/components/commons/EntityDelete';
import { PRODUCT_TYPE } from '@/utils/mixins/enums/sale-type/productTypeEnum';
import { ManageableEntityChecker } from '@/utils/ManageableEntityChecker';

export default {
	name: 'ProductOfferingPriceKeyItemsListComponent',
	components: {
		EntityDelete,
		EntityForm,
		EntityDialog,
		EntitySecureButton,
		EntityDataTable,
		EntityValueRender,
		EntityManagementActions,
		EntityMoneyField,
	},
	props: {
		priceKey: {
			type: Object,
		},
		priceItems: {
			type: Array,
		},
		currency: {
			type: String,
		},
		renderAsTable: {
			type: Boolean,
			default: false,
		},
		isOneTimeProductOffering: {
			type: Boolean,
		},
	},
	data() {
		return {
			loadingData: false,
			priceItemDialog: false,
			priceItemRemovalDialog: false,
			priceItemDialogAction: 'create',
			tempPriceItem: null,
			tempPriceItemDefaults: null,
			tempPriceItemToClose: null,
		};
	},
	computed: {
		...mapGetters('catalog', {
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
		...mapGetters('versioning', {
			getSelectedChangeRequest: 'getSelectedChangeRequest',
			getChangeRequestById: 'getChangeRequestById',
		}),
		...mapGetters('config', {
			getDefaultConfigurationValueByName: 'getDefaultConfigurationValueByName',
		}),
		computedPriceItems() {
			return cloneDeep(this.priceItems).sort((a, b) =>
				this.$moment(a['appliedFrom']) < this.$moment(b['appliedFrom']) ? -1 : 1
			);
		},
		computedCurrentPriceItem() {
			return getCurrentPriceItem(this.priceItems, this.priceKey.id, this.$moment)?.[0];
		},
		computedLatestPriceItem() {
			return getLatestPriceItem(this.priceItems, this.priceKey.id, this.$moment);
		},
		computedCurrentPriceItemId() {
			return this.computedCurrentPriceItem?.id;
		},
		computedPriceKeyWithInstallments() {
			if (this.priceKey?.['tangibleProductSaleTypeId']) {
				return this.getStoreReferenceValue(
					'TangibleProductSaleType',
					this.priceKey['tangibleProductSaleTypeId']
				)?.['isWithInstallments'];
			} else {
				return false;
			}
		},
		computedPriceKeyOneTimeCharge() {
			return (
				(this.priceKey?.['tangibleProductSaleTypeId'] &&
					this.getStoreReferenceValue(
						'TangibleProductSaleType',
						this.priceKey?.['tangibleProductSaleTypeId']
					)?.['productType'] === PRODUCT_TYPE.ONE_TIME_CHARGE) ||
				false
			);
		},
		computedPriceItemsHeader() {
			return this.computedPriceKeyWithInstallments
				? 'headersProdOfferingPriceChargeItem'
				: 'headersProdOfferingPriceChargeItemWithoutInstallments';
		},
		computedPriceItemsForm() {
			return this.computedPriceKeyWithInstallments
				? 'formProdOfferingPriceChargeItem'
				: 'formProductOfferingPriceItemWithoutInstallments';
		},
		computedRepositoryName() {
			return TypeMetaFactory.getRepoName('ProdOfferingPriceChargeItem');
		},
		computedVersioningDisabled() {
			if (!this.getSelectedChangeRequest) {
				return this.$t('app.error.NO_SELECTED_CHANGE_REQUEST');
			}

			if (this.getSelectedChangeRequest.branch.isActive) {
				return this.$t('app.error.SELECTED_CHANGE_REQUEST_IS_ACTIVE');
			}

			if (this.computedPriceKeyOneTimeCharge || this.isOneTimeProductOffering) {
				return this.$t('app.error.PRICE_ITEM_SALE_TYPE_NOT_MANAGEABLE');
			}

			if (
				this.priceKey['availableTo'] &&
				this.getDefaultConfigurationValueByName('allowVersionClosedPrice') !== 'Enabled'
			) {
				return this.$t('app.error.CLOSED_PRICE_KEY_NOT_MANAGEABLE_DUE_CONFIGURATION');
			}

			let checkPriceKey = ManageableEntityChecker.checkEntityManageable(this.priceKey, 'edit');
			if (!checkPriceKey.isManageable) {
				return checkPriceKey.message;
			}

			return null;
		},
	},
	methods: {
		initEditingOfPriceItem(event) {
			let isManageable = ManageableEntityChecker.checkEntityManageable(event, 'edit')?.[
				'isManageable'
			];
			if (isManageable) {
				this.priceItemDialogAction = 'edit';
			} else {
				this.priceItemDialogAction = 'view';
			}
			this.tempPriceItem = event;
			this.priceItemDialog = true;
		},
		initRemovalOfPriceItem(event) {
			this.tempPriceItem = event;
			this.priceItemRemovalDialog = true;
		},
		initVersioningOfPriceItem() {
			this.priceItemDialogAction = 'create';
			this.tempPriceItemToClose = cloneDeep(this.computedLatestPriceItem);
			if (this.tempPriceItemToClose) {
				this.tempPriceItemDefaults = cloneDeep(this.tempPriceItemToClose);
				this.tempPriceItemDefaults.appliedFrom = this.tempPriceItemDefaults?.appliedTo;
				this.tempPriceItemDefaults.appliedTo = null;
				delete this.tempPriceItemDefaults['uniqueId'];
				delete this.tempPriceItemDefaults['id'];
				delete this.tempPriceItemDefaults['version'];
				delete this.tempPriceItemDefaults['changeRequestId'];
			}
			this.priceItemDialog = true;
		},
		discardPriceItemDialog() {
			this.priceItemDialog = false;
			this.priceItemRemovalDialog = false;
			this.tempPriceItem = null;
			this.tempPriceItemToClose = null;
			this.tempPriceItemDefaults = null;
		},
		refreshPriceItems() {
			this.$emit('refreshPriceItems');
		},
		handleEntityCreationDelegate(event) {
			this.loadingData = true;
			if (this.tempPriceItemToClose) {
				let oldPriceItemClosureDate = new Date(Date.parse(event['appliedFrom']) - 3600 * 24 * 1000);
				if (oldPriceItemClosureDate <= new Date(this.tempPriceItemToClose['appliedFrom'])) {
					EventBus.$emit('global-error', this.$t('app.error.PRICE_ITEM_APPLIED_FROM_IS_NOT_LATER'));
					return;
				}
				let entityToUpdate = { appliedTo: oldPriceItemClosureDate };
				RepositoryFactory.get(TypeMetaFactory.getRepoName('ProdOfferingPriceChargeItem'))
					.updateWithOpts({
						id: this.tempPriceItemToClose.id,
						payload: entityToUpdate,
					})
					.then((_) => {
						RepositoryFactory.get(TypeMetaFactory.getRepoName('ProdOfferingPriceChargeItem'))
							.createWithOpts({
								payload: {
									...event,
									priceKeyId: this.priceKey.id,
								},
							})
							.then((response) => {
								this.discardPriceItemDialog();
								this.refreshPriceItems();
							})
							.catch((error) => {
								EventBus.$emit('global-error', error);
							})
							.finally(() => {
								this.loadingData = false;
							});
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			} else {
				RepositoryFactory.get(TypeMetaFactory.getRepoName('ProdOfferingPriceChargeItem'))
					.createWithOpts({
						payload: {
							...event,
							priceKeyId: this.priceKey.id,
						},
					})
					.then((response) => {
						this.discardPriceItemDialog();
						this.refreshPriceItems();
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					})
					.finally(() => {
						this.loadingData = false;
					});
			}
		},
		handleEntitySavingDelegate(event) {
			this.loadingData = true;
			RepositoryFactory.get(TypeMetaFactory.getRepoName('ProdOfferingPriceChargeItem'))
				.updateWithOpts({
					id: this.tempPriceItem.id,
					payload: event.patch,
				})
				.then((response) => {
					this.discardPriceItemDialog();
					this.refreshPriceItems();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				})
				.finally(() => {
					this.loadingData = false;
				});
		},
		handleEntityDeleted() {
			this.discardPriceItemDialog();
			this.refreshPriceItems();
		},
	},
};
</script>

<style scoped></style>
