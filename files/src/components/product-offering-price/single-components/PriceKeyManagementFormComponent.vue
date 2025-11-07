<template>
	<entity-form
		ref="form"
		details-fields-name="formProdOfferingPriceChargeKey"
		:action-override="actionOverride"
		:input-entity="priceKey"
		:default-values="defaultValues"
		:default-values-locked="false"
		:dynamic-hide-and-nullify-config="formHideConfig"
		:dynamic-disable-and-nullify-config="formDisableConfig"
		permission-type="ProdOfferingPriceChargeKey"
		@entityCreationDelegate="entityCreationDelegate"
		@entitySavingDelegate="entitySavingDelegate"
		@actionDiscardCreateEditEntity="actionDiscardCreateEditEntity"
		@entityUpdatedForWizard="priceChargeKeyUpdated"
	>
		<!--                <template v-slot:custom.prodOfferingId="{ entity }">-->
		<!--                    <v-select-->
		<!--                        v-model="entity['prodOfferingId']"-->
		<!--                        :items="[productOffering]"-->
		<!--                        label="Product Offering"-->
		<!--                        item-value="id"-->
		<!--                        item-text="name"-->
		<!--                        disabled-->
		<!--                    />-->
		<!--                </template>-->

		<template
			v-slot:custom.prodOfferingPricePolicyConditionIds="{
				entity,
				label,
				errors,
				disabled,
				readonly,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				setter,
				formField,
				fieldBlur,
			}"
		>
			<v-autocomplete
				v-model="entity['prodOfferingPricePolicyConditionIds']"
				:label="label"
				:items="pricePolicyConditions"
				item-value="id"
				item-text="name"
				multiple
				:disabled="disabled"
				:readonly="readonly"
				:error-messages="errors"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@input="setter(formField, $event)"
				@blur="fieldBlur"
			/>
		</template>

		<template
			v-slot:custom.alternatePriceKeyId="{
				entity,
				label,
				errors,
				disabled,
				readonly,
				dense,
				outlined,
				filled,
				rounded,
				backgroundColor,
				setter,
				formField,
				fieldBlur,
			}"
		>
			<entity-reference-field-autocomplete
				v-model="entity['alternatePriceKeyId']"
				:label="label"
				:items="alternatePriceKeys"
				item-value="id"
				item-text="name"
				:disabled="disabled"
				:readonly="readonly"
				:error-messages="errors"
				:dense="dense"
				:outlined="outlined"
				:filled="filled"
				:rounded="rounded"
				:background-color="backgroundColor"
				@handleEntityReferenceFieldLookup="fetchAlternatePriceKeys"
				@input="setter(formField, $event)"
				@blur="fieldBlur"
			/>
		</template>

		<template
			v-slot:custom.tangibleProductSaleTypeId="{
				label,
				errors,
				disabled,
				readonly,
				fieldBlur,
				simpleSetter,
				simpleGetter,
			}"
		>
			<price-key-tangible-product-sale-type-component
				:value="simpleGetter('tangibleProductSaleTypeId')"
				:template-id="computedTemplateId"
				:label="label"
				:error-messages="errors"
				:disabled="disabled"
				:readonly="readonly"
				@input="simpleSetter('tangibleProductSaleTypeId', $event)"
				@blur="fieldBlur($event)"
			/>
		</template>
	</entity-form>
</template>

<script>
import EntityForm from '../../commons/EntityForm';
import EntityReferenceFieldAutocomplete from '../../commons/EntityReferenceFieldAutocomplete';
import PriceKeyTangibleProductSaleTypeComponent from '@/components/product-offering-price/PriceKeyTangibleProductSaleTypeComponent';
import { EventBus } from '@/plugins/event-bus';
import { RepositoryFactory } from '@/utils/repository/RepositoryFactory';
import { mapGetters, mapState } from 'vuex';
import { globalFetchMixin } from '@/utils/repository/GlobalFetchFactory';

export default {
	name: 'PriceKeyManagementFormComponent',
	components: {
		EntityForm,
		EntityReferenceFieldAutocomplete,
		PriceKeyTangibleProductSaleTypeComponent,
	},
	mixins: [globalFetchMixin],
	props: {
		productOffering: {
			type: Object,
		},
		priceKey: {
			type: Object,
		},
		actionOverride: {
			type: String,
		},
		productWithSaleType: {
			type: Boolean,
		},
		defaultValues: {
			type: Object,
		},
	},
	data() {
		return {
			pricePolicyConditions: [],
			alternatePriceKeys: [],
			pricePolicyVariables: [],
			selectionFetchMode: null,
			selectionFetchModeId: null,
			subscription: null,
		};
	},
	computed: {
		...mapState('catalog', ['fetchMode', 'fetchModeId', 'references']),
		...mapState('versioning', ['selectedChangeRequest']),
		...mapGetters('versioning', {
			getChangeRequestById: 'getChangeRequestById',
		}),
		...mapGetters('catalog', {
			getStoreReferenceValues: 'getStoreReferenceValues',
		}),
		computedFormNameAction() {
			if (this.actionOverride === 'create') {
				return 'New';
			}
			if (this.actionOverride === 'edit') {
				return 'Edit';
			}
			return null;
		},
		formHideConfig() {
			return {
				installmentDetailsId: () => this.productWithSaleType,
				tangibleProductSaleTypeId: () => this.productWithSaleType,
			};
		},
		formDisableConfig() {
			// Todo: move to backend. Cannot be performed with form config expressions
			let _this = this;
			return {
				adpId: (entity) => {
					if (entity.prodOfferingPriceSpecId) {
						let spec = this.computedPriceSpecifications.find((el1) => {
							return el1.id === entity.prodOfferingPriceSpecId;
						});
						return spec.priceType === _this.enums.PRICE_SPECIFICATION_TYPE.RECURRENT;
					}
					return true;
				},
			};
		},
		computedTemplateId() {
			return this.productOffering?.templateId;
		},
		computedPriceSpecifications() {
			return this.getStoreReferenceValues('ProdOfferingPriceSpecification'); //, this.selectedChangeRequest);
		},
	},
	watch: {
		productOffering: {
			handler(value) {
				if (value) {
					this.fetchPricePolicyConditions();
					this.fetchAlternatePriceKeys();
					this.setMandatorySaleType(this.productWithSaleType);
				}
			},
			deep: true,
		},
		actionOverride() {
			this.setMandatorySaleType(this.productWithSaleType);
		},
		priceKey: {
			handler() {
				this.setMandatorySaleType(this.productWithSaleType);
			},
			deep: true,
		},
		productWithSaleType(value) {
			this.setMandatorySaleType(value);
		},
	},
	created() {
		this.subscription = this.$store.subscribe((mutation, state) => {
			if (mutation.type === 'catalog/setFetchMode') {
				this.fetchPricePolicyConditions();
				this.fetchAlternatePriceKeys();
			}
		});
	},
	beforeDestroy() {
		this.subscription();
	},
	mounted() {
		this.fetchPricePolicyConditions();
		this.fetchAlternatePriceKeys();
		this.setMandatorySaleType(this.productWithSaleType);
	},
	methods: {
		setMandatorySaleType(mandatory) {
			let formRef = this.$refs.form;
			if (!formRef) {
				return;
			}
			if (!mandatory) {
				formRef.editFieldConfiguration('tangibleProductSaleTypeId', 'vee', null, false);
			} else {
				if (
					this.actionOverride === 'edit' &&
					this.getChangeRequestById(this.priceKey.changeRequestId).branch.isActive &&
					!this.priceKey.tangibleProductSaleTypeId
				) {
					formRef.editFieldConfiguration('tangibleProductSaleTypeId', 'vee', null, false);
				} else {
					formRef.editFieldConfiguration('tangibleProductSaleTypeId', 'vee', 'required', false);
				}
			}
		},
		entityCreationDelegate(entity) {
			entity['prodOfferingId'] = this.productOffering.id;
			delete entity['prodOfferingPriceChargeItem'];
			RepositoryFactory.get('repoProdOfferingPriceChargeKey')
				.create(entity)
				.then((response) => {
					this.$emit('priceKeyCreated', response.data);
					if (entity['isAlternate']) this.fetchAlternatePriceKeys();
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		entitySavingDelegate(entity) {
			delete entity['prodOfferingPriceChargeItem'];
			RepositoryFactory.get('repoProdOfferingPriceChargeKey')
				.update(entity.id, entity)
				.then((response) => {
					this.$emit('priceKeySaved', response.data);
				})
				.catch((error) => {
					EventBus.$emit('global-error', error);
				});
		},
		actionDiscardCreateEditEntity() {
			this.$emit('priceKeyManagementDiscarded');
		},

		fetchPricePolicyConditions() {
			if (this.productOffering && this.selectedChangeRequest) {
				RepositoryFactory.get('repoProductOfferingTemplate')
					.getPOPPolicyConditions(
						this.productOffering['templateId'],
						'mergedChangeRequest',
						this.selectedChangeRequest.id
					)
					.then((response) => {
						this.pricePolicyConditions = response.data;
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			}
		},
		fetchAlternatePriceKeys() {
			if (this.productOffering) {
				let lFetchMode = this.selectionFetchMode ? this.selectionFetchMode : this.fetchMode;
				let lFetchModeId = this.selectionFetchMode ? this.selectionFetchModeId : this.fetchModeId;
				this.globalFetch(
					'repoProductOfferingSubPriceKey',
					lFetchMode,
					lFetchModeId,
					this.productOffering['id']
				)
					.then((response) => {
						this.alternatePriceKeys = response.data.filter((el) => {
							return el['isAlternate'];
						});
					})
					.catch((error) => {
						EventBus.$emit('global-error', error);
					});
			}
		},
		lookupSaleTypes() {
			this.$store.dispatch('catalog/refreshReferenceByType', 'TangibleProductSaleType');
		},
		priceChargeKeyUpdated() {
			this.$emit('update');
		},
	},
};
</script>

<style scoped></style>
