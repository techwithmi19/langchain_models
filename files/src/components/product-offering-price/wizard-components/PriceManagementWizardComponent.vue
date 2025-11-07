<template>
	<!--		Todo: Some redundant margin-->
	<v-stepper v-model="wizard" class="elevation-0" non-linear style="border-radius: 0 !important">
		<v-divider />
		<v-stepper-header class="elevation-0">
			<v-stepper-step :step="1" editable :rules="[priceKeyValidationRule]">
				<span class="body-1">
					{{ $t('app.pricing.PRICE_KEY') }}
				</span>
				<span v-if="priceKeyInvalidMessage" class="body-2">{{ priceKeyInvalidMessage }}</span>
			</v-stepper-step>
			<v-divider />
			<v-stepper-step :step="2" editable :rules="[priceItemValidationRule]">
				<span class="body-1">
					{{ $t('app.pricing.PRICE_ITEM') }}
				</span>
				<span v-if="priceItemInvalidMessage" class="body-2">{{ priceItemInvalidMessage }}</span>
			</v-stepper-step>
		</v-stepper-header>
		<v-divider />
		<v-stepper-items>
			<v-stepper-content :step="1">
				<price-key-management-form-wizard-component
					action-override="create"
					:product-offering="productOffering"
					:product-with-sale-type="computedProductWithSaleType"
					:default-values="tempPriceKey"
					:business-action="businessAction"
					:draft-values="formPriceKeyValues"
					@nextStep="wizard++"
					@priceKeyUpdated="priceKeyUpdated"
				/>
			</v-stepper-content>
			<v-stepper-content :step="2">
				<price-item-management-form-wizard-component
					action-override="create"
					:product-offering="productOffering"
					:default-values="tempPriceItem"
					:is-installments="installmentSelected"
					:business-action="businessAction"
					:price-charge-key="priceKey"
					:draft-values="formPriceItemValues"
					@previousStep="wizard--"
					@priceItemUpdated="priceItemUpdated"
					@createPrice="createPrice"
				/>
			</v-stepper-content>
		</v-stepper-items>
	</v-stepper>
</template>

<script>
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { EventBus } from '@/plugins/event-bus';
import Formatters from '@/utils/Formatters';
import PriceKeyManagementFormWizardComponent from '@/components/product-offering-price/wizard-components/PriceKeyManagementFormWizardComponent';
import PriceItemManagementFormWizardComponent from '@/components/product-offering-price/wizard-components/PriceItemManagementFormWizardComponent';
import { mapGetters } from 'vuex';

export default {
	name: 'PriceManagementWizardComponent',
	components: {
		PriceItemManagementFormWizardComponent,
		PriceKeyManagementFormWizardComponent,
	},
	props: {
		productOffering: {
			type: Object,
		},
		productOfferingTemplate: {
			type: Object,
		},
		action: {
			type: String,
			default: 'create',
		},
		inputPriceKey: {
			type: Object,
		},
		inputPriceItem: {
			type: Object,
		},
		inputOldPriceKey: {
			type: Object,
		},
		businessAction: {
			type: String,
		},
		draftData: {
			type: [Object, Array],
		},
	},
	data() {
		return {
			wizard: 1,
			tempPriceKey: {},
			priceKey: null,
			tempPriceItem: {},
			priceItem: null,
			priceKeyInvalid: false,
			priceKeyInvalidMessage: null,
			priceItemInvalid: false,
			priceItemInvalidMessage: null,
			installmentSelected: false,
			formPriceKeyValues: null,
			formPriceItemValues: null,
			draftCollection: {},
			isJustCreated: true,
		};
	},
	computed: {
		...mapGetters('catalog', {
			getStoreReferenceValue: 'getStoreReferenceValue',
		}),
		computedProductWithSaleType() {
			return !!this.productOfferingTemplate['isProductWithSaleType'];
		},
	},
	watch: {
		inputPriceKey: {
			handler(newValue) {
				if (newValue) {
					this.tempPriceKey = Object.assign({}, newValue);
				}
			},
			deep: true,
			immediate: true,
		},
		inputPriceItem: {
			handler(newValue) {
				if (newValue) {
					this.tempPriceItem = Object.assign({}, newValue);
				}
			},
			deep: true,
			immediate: true,
		},
		wizard: {
			handler(newValue) {
				if (newValue === 2 && this.isJustCreated) {
					this.isJustCreated = false;
				}
			},
		},
	},
	created() {
		if (this.draftData) {
			this.initDraftData();
		}
	},
	methods: {
		priceKeyUpdated(event) {
			this.priceKey = event.entity;
			this.priceKeyInvalid = !(event.validation.valid && event.validation.validated);
			if (event?.entity) {
				if (event.entity.availableFrom) {
					const newAppliedFrom = this.$moment(event.entity['availableFrom']).format(
						Formatters.DATE_FORMAT
					);
					this.tempPriceItem = Object.assign(
						{},
						{
							...this.tempPriceItem,
							appliedFrom: newAppliedFrom,
						}
					);
				}
				this.installmentSelected = !!this.getStoreReferenceValue(
					'TangibleProductSaleType',
					event.entity.tangibleProductSaleTypeId
				)?.isWithInstallments;
			}
			this.draftCollection['0'] = this.priceKey;
			this.updateDraft();
			this.$emit('update');
		},
		priceKeyValidationRule() {
			if (this.priceKeyInvalid) {
				this.priceKeyInvalidMessage = this.$t('app.error.PRICE_KEY_CONFIGURATION_IS_INCOMPLETE');
				return false;
			}
			if (!this.priceKey && !this.isJustCreated) {
				this.priceKeyInvalidMessage = this.$t('app.error.PRICE_KEY_CONFIGURATION_IS_INCOMPLETE');
				return false;
			}
			this.priceKeyInvalidMessage = null;
			return true;
		},
		priceItemUpdated(event) {
			this.priceItem = event.entity;
			this.priceItemInvalid = !(event.validation.valid && event.validation.validated);
			this.draftCollection['1'] = this.priceItem;
			this.updateDraft();
			this.$emit('update');
		},
		priceItemValidationRule() {
			if (this.priceItemInvalid) {
				this.priceItemInvalidMessage = this.$t('app.error.PRICE_ITEM_CONFIGURATION_IS_INCOMPLETE');
				return false;
			}
			this.priceItemInvalidMessage = null;
			return true;
		},
		createNewPrice() {
			RepositoryFactory.get('repoProdOfferingPriceChargeKey')
				.create(this.priceKey)
				.then((priceKeyResponse) => {
					this.priceItem['priceKeyId'] = priceKeyResponse.data.id;
					RepositoryFactory.get('repoProdOfferingPriceChargeItem')
						.create(this.priceItem)
						.then((priceItemResponse) => {
							this.$emit('priceCreated', {
								priceKey: priceKeyResponse.data,
								priceItem: priceItemResponse.data,
							});
							this.discardWizard();
							this.$emit('priceUpdated');
						})
						.catch((error) => {
							EventBus.$emit('global-error', error);
						});
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		createPrice() {
			this.$nextTick((_) => {
				// Todo: Price Item is valid if nothing is filled in in the form, next tick may help
				if (this.priceItemInvalid !== true && this.priceKeyInvalid !== true) {
					if (!this.priceKey) {
						EventBus.$emit('global-error', 'Price configuration is incomplete');
						return;
					}
					this.priceKey['prodOfferingId'] = this.productOffering.id;
					if (!this.inputOldPriceKey) {
						this.createNewPrice();
					} else {
						// Close old price key
						let tempOldAvailableToDate = new Date(
							Date.parse(this.priceKey['availableFrom']) - 1000
						);
						RepositoryFactory.get('repoProdOfferingPriceChargeKey')
							.update(this.inputOldPriceKey.id, {
								availableTo: tempOldAvailableToDate,
							})
							.then((_) => {
								this.createNewPrice();
							})
							.catch((error) => {
								EventBus.$emit('global-error', error);
							});
					}
				} else {
					EventBus.$emit('global-error', 'Price configuration is incomplete');
				}
			});
		},
		discardWizard() {
			this.tempPriceItem = {};
			this.tempPriceKey = {};
			this.priceKey = null;
			this.priceItem = null;
			this.wizard = 1;
			this.$emit('discardWizard');
		},
		updateDraft() {
			this.$emit('draftUpdated', this.draftCollection);
		},
		initDraftData() {
			if (this.draftData) {
				if (this.draftData['0']) {
					this.formPriceKeyValues = this.draftData['0'];
				}
				if (this.draftData['1']) {
					this.formPriceItemValues = this.draftData['1'];
				}
			}
		},
	},
};
</script>

<style scoped></style>
